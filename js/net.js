(function (root) {
  const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const ICE_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:global.stun.twilio.com:3478' }
    ]
  };
  const MQTT_BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt'
  ];

  function generateRoomCode(len = 6) {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
    }
    return out;
  }

  function parseRoomInput(raw) {
    const str = (raw || '').trim();
    if (!str) return '';
    try {
      if (str.includes('http://') || str.includes('https://') || str.includes('?')) {
        const url = new URL(str.startsWith('http') ? str : 'https://x.com/' + str.replace(/^\/*/, ''));
        const oda = url.searchParams.get('oda') || url.searchParams.get('room');
        if (oda) return oda.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
      }
    } catch (_) {}
    return str.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
  }

  function connectMqttWithFallback(onConnected, onMessage, onError) {
    if (typeof window === 'undefined' || typeof window.mqtt === 'undefined') {
      onError && onError(new Error('MQTT kütüphanesi yüklenemedi'));
      return { close() {}, publish() {}, subscribe() {} };
    }

    let idx = 0;
    let client = null;
    let closed = false;
    let connected = false;
    let retryTimer = null;

    function tryNext() {
      if (closed) return;
      if (idx >= MQTT_BROKERS.length) {
        onError && onError(new Error('Bulut röle sunucusuna bağlanılamadı'));
        return;
      }
      const url = MQTT_BROKERS[idx++];
      const cid = 'km_' + Math.random().toString(36).slice(2, 11);
      try {
        client = window.mqtt.connect(url, {
          clientId: cid,
          clean: true,
          connectTimeout: 6000,
          reconnectPeriod: 4000,
          keepalive: 25
        });
      } catch (err) {
        tryNext();
        return;
      }

      retryTimer = setTimeout(() => {
        if (!connected && !closed) {
          try { client.end(true); } catch (_) {}
          tryNext();
        }
      }, 6500);

      client.on('connect', () => {
        if (closed) return;
        connected = true;
        clearTimeout(retryTimer);
        onConnected(client);
      });

      client.on('message', (topic, buf) => {
        if (closed) return;
        try {
          const parsed = JSON.parse(buf.toString());
          onMessage(topic, parsed);
        } catch (_) {}
      });

      client.on('error', () => {
        if (!connected && !closed) {
          clearTimeout(retryTimer);
          try { client.end(true); } catch (_) {}
          tryNext();
        }
      });
    }

    tryNext();

    return {
      publish(topic, data) {
        if (!client || !connected || closed) return;
        try {
          client.publish(topic, JSON.stringify(data), { qos: 1, retain: false });
        } catch (_) {}
      },
      subscribe(topic, cb) {
        if (!client || !connected || closed) return;
        try {
          client.subscribe(topic, { qos: 1 }, () => {
            if (!closed && cb) cb();
          });
        } catch (_) {
          if (cb) cb();
        }
      },
      close() {
        closed = true;
        clearTimeout(retryTimer);
        if (client) {
          try { client.end(true); } catch (_) {}
        }
      }
    };
  }

  class NetworkSession {
    constructor(callbacks) {
      this.cb = callbacks || {};
      this.role = null; // 'host' | 'guest'
      this.mode = 'auto';
      this.roomCode = null;
      this.selfId = null;

      this.peer = null;
      this.hostPeerConns = new Map(); // clientId -> DataConnection
      this.clientRoute = new Map();   // clientId -> 'webrtc' | 'wss' | 'local'
      this.guestConn = null;

      this.mqtt = null;
      this.bc = null;
      this.pingTimer = null;
      this.closed = false;
      this.activeTransport = null;
    }

    _status(state, label) {
      this.cb.onStatus && this.cb.onStatus(state, label);
    }

    startHost({ roomCode, mode = 'auto', selfId }) {
      this.role = 'host';
      this.mode = mode;
      this.roomCode = roomCode;
      this.selfId = selfId;
      this.closed = false;

      this._status('connecting', 'Masa açılıyor...');

      if (mode === 'local') {
        this._initLocalHost();
        return;
      }

      let peerReady = false;
      let wssReady = false;

      const updateReadyLabel = () => {
        if (peerReady && wssReady) {
          this._status('online', 'Oda Açık (P2P + Bulut)');
        } else if (peerReady) {
          this._status('online', 'Oda Açık (WebRTC P2P)');
        } else if (wssReady) {
          this._status('online', 'Oda Açık (Bulut Röle)');
        }
      };

      if (mode === 'auto' || mode === 'webrtc') {
        this._initPeerHost(
          () => {
            peerReady = true;
            updateReadyLabel();
          },
          (err) => {
            if (mode === 'webrtc') {
              this._status('error', 'WebRTC başlatılamadı');
              this.cb.onError && this.cb.onError(err);
            }
          }
        );
      }

      if (mode === 'auto' || mode === 'wss') {
        this._initMqttHost(
          () => {
            wssReady = true;
            updateReadyLabel();
          },
          (err) => {
            if (mode === 'wss' || (!peerReady && mode === 'auto')) {
              if (!peerReady) {
                this._status('error', 'Bağlantı kurulamadı');
                this.cb.onError && this.cb.onError(err);
              }
            }
          }
        );
      }
    }

    _initLocalHost() {
      if (typeof BroadcastChannel === 'undefined') {
        this._status('error', 'BroadcastChannel desteklenmiyor');
        return;
      }
      this.bc = new BroadcastChannel(`km_room_${this.roomCode}`);
      this.bc.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg || msg.to !== 'host') return;
        this.clientRoute.set(msg.from, 'local');
        this.cb.onMessage && this.cb.onMessage(msg.from, msg.payload);
      };
      this.activeTransport = 'local';
      this._status('online', 'Yerel Test Masası Açık');
    }

    _initPeerHost(onOpen, onFail) {
      if (typeof window === 'undefined' || typeof window.Peer === 'undefined') {
        onFail && onFail(new Error('PeerJS yüklenemedi'));
        return;
      }
      const peerId = `km-v2-${this.roomCode}`;
      const peer = new window.Peer(peerId, { debug: 0, config: ICE_CONFIG });
      this.peer = peer;

      peer.on('open', () => {
        if (this.closed) return;
        onOpen && onOpen();
      });

      peer.on('connection', (conn) => {
        if (this.closed) return;
        let boundClientId = null;
        conn.on('data', (raw) => {
          if (this.closed || !raw || raw.sys === 'ping') return;
          if (raw.from) {
            boundClientId = raw.from;
            this.hostPeerConns.set(boundClientId, conn);
            this.clientRoute.set(boundClientId, 'webrtc');
            this.cb.onMessage && this.cb.onMessage(boundClientId, raw.payload);
          }
        });
        conn.on('close', () => {
          if (boundClientId && this.hostPeerConns.get(boundClientId) === conn) {
            this.hostPeerConns.delete(boundClientId);
            this.cb.onPeerDisconnect && this.cb.onPeerDisconnect(boundClientId);
          }
        });
      });

      peer.on('error', (err) => {
        if (this.closed) return;
        if (err && err.type === 'unavailable-id') {
          onFail && onFail(new Error('Bu oda kodu şu an kullanımda, yeni kod deneniyor...'));
        } else {
          onFail && onFail(err);
        }
      });
    }

    _initMqttHost(onOpen, onFail) {
      const prefix = `km/v2/${this.roomCode}`;
      this.mqtt = connectMqttWithFallback(
        () => {
          if (this.closed) return;
          this.mqtt.subscribe(`${prefix}/c2h`);
          onOpen && onOpen();
        },
        (topic, data) => {
          if (this.closed || !data || !data.from) return;
          if (topic === `${prefix}/c2h`) {
            if (!this.hostPeerConns.has(data.from)) {
              this.clientRoute.set(data.from, 'wss');
            }
            this.cb.onMessage && this.cb.onMessage(data.from, data.payload);
          }
        },
        onFail
      );
    }

    sendToClient(clientId, payload) {
      if (this.closed || this.role !== 'host') return;
      const route = this.clientRoute.get(clientId);
      if (route === 'local' && this.bc) {
        this.bc.postMessage({ to: clientId, from: 'host', payload });
        return;
      }
      if (route === 'webrtc') {
        const conn = this.hostPeerConns.get(clientId);
        if (conn && conn.open) {
          conn.send({ from: 'host', payload });
          return;
        }
      }
      if (this.mqtt) {
        this.mqtt.publish(`km/v2/${this.roomCode}/h2c/${clientId}`, { from: 'host', payload });
      }
    }

    connectToHost({ roomCode, mode = 'auto', selfId, initialPayload }) {
      this.role = 'guest';
      this.mode = mode;
      this.roomCode = roomCode;
      this.selfId = selfId;
      this.closed = false;

      this._status('connecting', 'Masaya bağlanılıyor...');

      if (mode === 'local') {
        if (typeof BroadcastChannel === 'undefined') {
          this._status('error', 'BroadcastChannel desteklenmiyor');
          return;
        }
        this.bc = new BroadcastChannel(`km_room_${roomCode}`);
        this.activeTransport = 'local';
        this.bc.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg) return;
          if (msg.to === this.selfId || msg.to === '*') {
            this._status('online', 'Yerel Bağlı');
            this.cb.onMessage && this.cb.onMessage('host', msg.payload);
          }
        };
        this.sendToHost(initialPayload);
        return;
      }

      let connectedTransport = null;
      let fallbackTimer = null;

      const startWss = () => {
        if (this.closed || connectedTransport) return;
        const prefix = `km/v2/${roomCode}`;
        this.mqtt = connectMqttWithFallback(
          () => {
            if (this.closed || connectedTransport) return;
            this.mqtt.subscribe([`${prefix}/h2c/${selfId}`, `${prefix}/h2c/all`], () => {
              if (this.closed || connectedTransport) return;
              connectedTransport = 'wss';
              this.activeTransport = 'wss';
              this._status('online', 'Bulut Röle Bağlı');
              this.mqtt.publish(`${prefix}/c2h`, { from: selfId, payload: initialPayload });
            });
          },
          (_topic, data) => {
            if (this.closed || !data) return;
            this.cb.onMessage && this.cb.onMessage('host', data.payload);
          },
          (err) => {
            if (!connectedTransport && !this.closed) {
              this._status('error', 'Odaya bağlanılamadı');
              this.cb.onError && this.cb.onError(err);
            }
          }
        );
      };

      if (mode === 'wss') {
        startWss();
        return;
      }

      // Try WebRTC first (or alone in 'webrtc' mode)
      if (typeof window !== 'undefined' && typeof window.Peer !== 'undefined') {
        const peer = new window.Peer(undefined, { debug: 0, config: ICE_CONFIG });
        this.peer = peer;

        if (mode === 'auto') {
          fallbackTimer = setTimeout(() => {
            if (!connectedTransport && !this.closed) {
              this._status('connecting', 'Bulut röleye geçiliyor...');
              startWss();
            }
          }, 4000);
        }

        peer.on('open', () => {
          if (this.closed || connectedTransport) return;
          const conn = peer.connect(`km-v2-${roomCode}`, { reliable: true });
          this.guestConn = conn;

          conn.on('open', () => {
            if (this.closed) return;
            if (connectedTransport === 'wss') {
              try { conn.close(); } catch (_) {}
              return;
            }
            clearTimeout(fallbackTimer);
            connectedTransport = 'webrtc';
            this.activeTransport = 'webrtc';
            this._status('online', 'WebRTC P2P Bağlı');
            conn.send({ from: selfId, payload: initialPayload });
            this.pingTimer = setInterval(() => {
              if (conn.open) conn.send({ sys: 'ping' });
            }, 15000);
          });

          conn.on('data', (raw) => {
            if (this.closed || !raw || raw.sys === 'ping') return;
            this.cb.onMessage && this.cb.onMessage('host', raw.payload);
          });

          conn.on('close', () => {
            if (!this.closed && connectedTransport === 'webrtc') {
              this._status('error', 'Masa bağlantısı koptu');
              this.cb.onHostDisconnect && this.cb.onHostDisconnect();
            }
          });
        });

        peer.on('error', () => {
          if (this.closed) return;
          clearTimeout(fallbackTimer);
          if (mode === 'auto') {
            startWss();
          } else {
            this._status('error', 'WebRTC odası bulunamadı');
            this.cb.onError && this.cb.onError(new Error('Oda bulunamadı'));
          }
        });
      } else {
        if (mode === 'auto') startWss();
        else this._status('error', 'PeerJS yüklenemedi');
      }
    }

    sendToHost(payload) {
      if (this.closed || this.role !== 'guest') return;
      if (this.activeTransport === 'local' && this.bc) {
        this.bc.postMessage({ to: 'host', from: this.selfId, payload });
        return;
      }
      if (this.activeTransport === 'webrtc' && this.guestConn && this.guestConn.open) {
        this.guestConn.send({ from: this.selfId, payload });
        return;
      }
      if (this.activeTransport === 'wss' && this.mqtt) {
        this.mqtt.publish(`km/v2/${this.roomCode}/c2h`, { from: this.selfId, payload });
      }
    }

    close() {
      this.closed = true;
      clearInterval(this.pingTimer);
      for (const conn of this.hostPeerConns.values()) {
        try { conn.close(); } catch (_) {}
      }
      this.hostPeerConns.clear();
      if (this.guestConn) {
        try { this.guestConn.close(); } catch (_) {}
      }
      if (this.peer) {
        try { this.peer.destroy(); } catch (_) {}
      }
      if (this.mqtt) {
        this.mqtt.close();
      }
      if (this.bc) {
        try { this.bc.close(); } catch (_) {}
      }
    }
  }

  const Net = {
    generateRoomCode,
    parseRoomInput,
    NetworkSession
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Net;
  } else {
    root.KM = root.KM || {};
    root.KM.Net = Net;
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);
