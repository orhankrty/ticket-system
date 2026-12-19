# SAMÜ Talep Yönetim Sistemi · Ön Yüz

Samsun Üniversitesi için rol tabanlı talep yönetim sisteminin **ön yüz (front-end)** çalışması.
Web Erişilebilirliği dersi projesidir.

- Yalnızca **HTML5, CSS3 ve sade JavaScript** kullanılır. Çerçeve, derleme aracı, API veya veritabanı yoktur.
- Sayfalar örnek (kurgusal) içerikle hazırlanmış statik sayfalardır. Formlar veri göndermez;
  doğrulamadan sonra sonuç ekranına yönlendirir.
- JavaScript yalnızca arayüz davranışları içindir: menü çekmecesi, pencereler, akordeon, sekmeler,
  form doğrulama, liste filtreleme, bildirim mesajları ve erişilebilirlik ayarları.
- Erişilebilirlik hedefi: **WCAG 2.2 Düzey AA** (W3C, https://www.w3.org/WAI/standards-guidelines/wcag/).
  Ölçüt ölçüt durum `wcag.html` sayfasında, beyan `erisilebilirlik.html` sayfasındadır.
- Sistem kuralları (roller, durum geçişleri, yetkiler) referans sistemle birebir aynıdır.
- Tasarım kaynağı: Figma (sayfa 25–32).

## Çalıştırma

Derleme adımı yoktur. `index.html` dosyasını tarayıcıda açmak yeterlidir.
Yerel sunucuyla açmak isterseniz:

```
python -m http.server 8000
```

ardından `http://localhost:8000` adresine gidin (VS Code “Live Server” de olur).

### Örnek hesaplar

Giriş formu gerçek doğrulama yapmaz. Biçimi doğru her `@samsun.edu.tr` veya `@ogr.samsun.edu.tr` adresi ve en az 6 karakterli
bir şifre kabul edilir.

| E-posta | Açılan ekran |
|---|---|
| `selin.arslan@samsun.edu.tr` veya `yonetici@samsun.edu.tr` | Yönetici Paneli (`yonetim/panel.html`) |
| `elif.kaya@samsun.edu.tr` veya başka bir adres | Başvuran · Genel Bakış (`panel/genel-bakis.html`) |

Hesap gerektirmeyen yol: **Misafir olarak talep oluştur** (`misafir-talep.html`).

## Sayfalar

**Herkese açık**
`index.html` giriş · `kayit.html` kayıt · `misafir-talep.html` ve `misafir-talep-gonderildi.html` misafir talebi ·
`oturum-sona-erdi.html` oturum süresi doldu · `erisilebilirlik.html` erişilebilirlik beyanı ·
`wcag.html` WCAG 2.2 uyum raporu · `durumlar.html` arayüz durumları (yükleniyor, boş, hata, dosya, bildirim)

**Başvuran (`panel/`)**
Genel Bakış · Yeni Talep (öğrenci / personel kategori listesi, kategoriye göre form, önizleme) · Taleplerim ·
Talep detayları (her durum için bir örnek: Bekliyor, İnceleniyor, Düzeltme İsteniyor, Yönlendirildi, Onaylandı,
Tamamlandı, Reddedildi, İptal Edildi) · Talep düzenleme ve düzeltme · Bildirimler · Yardım & SSS · Profil

**Yönetici (`yonetim/`)**
Yönetici Paneli · Tüm Talepler · Sistem Talepleri (misafir talepleri dahil) · Talep detayı ve işlemleri
(durum güncelleme, yönlendirme, düzeltme isteme, silme) · Üyeler · Kategoriler (ekleme, düzenleme, form şeması,
devre dışı bırakma) · Bildirimler · Profil

## Erişilebilirlik özellikleri

- Her sayfada “İçeriğe atla” bağlantısı, landmark bölgeleri ve benzersiz sayfa başlığı
- Tam klavye desteği; görünür ve örtülmeyen odak göstergesi
- Hata özeti + alan düzeyinde hata mesajları (`aria-invalid`, `aria-describedby`)
- Durum rozetlerinde renge ek olarak simge ve metin
- Erişilebilirlik ayarları: açık / koyu / yüksek kontrast tema, yazı boyutu, satır aralığı, okunabilir yazı tipi,
  hareketi azalt, kalın odak, bağlantıların altını çiz, tek tuş kısayolunu kapat
- Kısayollar: `Alt + 1` içeriğe atla, `/` aramaya odaklan, `Esc` pencereyi kapat

Doğrulama: html-validate (hata yok), axe-core (WCAG 2.2 AA + en iyi uygulamalar, açık / koyu / yüksek kontrast
temada ihlal yok), klavye ile gezinme ve 390 px mobil genişlik kontrolü.

## Klasör yapısı

```
index.html, *.html    Herkese açık sayfalar
panel/                Başvuran (öğrenci, akademik ve idari personel) sayfaları
yonetim/              Yönetici sayfaları
css/                  tokens · base · layout · components · pages
js/                   prefs.js (tercihleri ilk boyamadan önce uygular) · main.js (arayüz davranışları)
assets/               logo, ikon sprite'ı, Inter yazı tipi (OFL)
```
