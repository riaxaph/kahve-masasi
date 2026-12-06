# Kahve Masası — Online Arkadaş Oyunları

GitHub Pages üzerinde hiçbir sunucu kurulumu gerektirmeden çalışan, arkadaşlarınla tek davet linki üzerinden oynayabileceğin 5 klasik oyun:

1. **Okey (Klasik Düz Okey)** — 106 taş, gösterge, sahte okey, 2 satırlı ahşap ıstaka, seri/per otomatik dizme, çifte bitme ve okey atma desteği.
2. **Pişti** — 2–4 kişi (Tekli veya 2v2 Eşli seçenekli), 10/20 puan pişti, ♦10 (3p), ♣2 (2p), A ve J puanlama, 51/101/151 hedef puan.
3. **Batak** — **İhaleli Batak** ve **Koz Maça** modları; renk uyma, yükseltme ve koz çıkarma kuralları eksiksiz uygulanır.
4. **Blöf (Yalancı)** — 2–6 kişi, kapalı kart atıp değer söyleme, pas geçme ve "BLÖF!" diyerek yakalama.
5. **Papaz Kaçtı** — 2–6 kişi, ♠K (Kara Papaz) elde kalma, kartları karıştırma ve rakipten kapalı kart çekme.

## GitHub'a Yükleyip Online Oynama (1 Dakikada Kurulum)

1. GitHub'da yeni bir repository oluştur (ör. `kahve-masasi`).
2. Bu klasördeki tüm dosyaları (`index.html`, `styles.css`, `.nojekyll`, `js/` klasörü) repoya yükle (`Upload files` veya `git push`).
3. Reponda **Settings → Pages** bölümüne gir.
4. **Source** kısmından `Deploy from a branch` seç, branch olarak `main` (ve klasör olarak `/ (root)`) seçip **Save** butonuna bas.
5. 1–2 dakika içinde `https://<kullanici-adin>.github.io/<repo-adin>/` adresin aktif olur!
6. Linki aç, **Masa Oluştur** de ve çıkan **Davet Linkini** arkadaşlarına gönder.

## Bağlantı Modları Nasıl Çalışır?

Site tamamen statiktir ve iki sunucusuz bağlantı katmanını birlikte kullanır:
- **Otomatik (Önerilen):** Önce doğrudan tarayıcılar arası **WebRTC (PeerJS)** bağlantısı dener; mobil operatör CGNAT veya güvenlik duvarı nedeniyle P2P bağlanamazsa otomatik olarak **Bulut Röle (WSS / MQTT)** üzerinden bağlanır.
- **Tek Cihaz / Çoklu Sekme (Yerel Test):** Aynı tarayıcıda iki sekme açarak internetsiz test etmek için `BroadcastChannel` kullanır.
- **Akıllı Botlar:** Masadaki boş koltukları tek tıkla botlarla doldurup 1–3 arkadaşla bile 4 kişilik Okey veya Batak oynayabilirsiniz.
