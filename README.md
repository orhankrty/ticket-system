# Kampüs Talep Merkezi · Ön Yüz

Kurgusal "Karadeniz Kampüsü" için rol tabanlı talep yönetim sisteminin **ön yüz (front-end)** çalışması.

> Bu site bir öğrenci projesidir; gerçek bir kuruma ait değildir. Kurum adı, amblem ve tüm kişiler kurgusaldır.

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

## Teslim sürümü: `site/`

OYG207 yönergesine göre teslim edilen üç sayfalık site `site/` klasöründedir ve tek başına çalışır:
`site/index.html` dosyasını çift tıklayarak açmak yeterlidir.

- `index.html`: tanıtım, oturum açma formu, üç adım
- `talep-kategorileri.html`: kategori tablosu ve sıkça sorulan sorular (akordeon)
- `misafir-talep.html`: başvuru formu
- `style.css`, `script.js`: üç sayfanın ortak stil ve betik dosyası
- `assets/`: amblem, beş özgün görsel ve Inter yazı tipi

Aşağıdaki bölümler, repoda duran tam sistemi (kök klasör) anlatır.

## Çalıştırma

Derleme adımı yoktur. `index.html` dosyasını tarayıcıda açmak yeterlidir.
Yerel sunucuyla açmak isterseniz:

```
python -m http.server 8000
```

ardından `http://localhost:8000` adresine gidin (VS Code “Live Server” de olur).

### Örnek hesaplar

Ana Sayfadaki oturum açma formu **kullanıcı adı + şifre** ister ve yalnız ön yüzde doğrulama yapar: harf, rakam, nokta,
tire veya alt çizgiden oluşan en az 3 karakterli her kullanıcı adı ve en az 6 karakterli bir şifre kabul edilir. Şifre
alanına yapıştırma engellenmez, göz simgesiyle şifre gösterilebilir; bulmaca veya ezber testi yoktur.

| Kullanıcı adı | Açılan ekran |
|---|---|
| `selin.arslan` veya `yonetici` | Yönetici Paneli (`yonetim/panel.html`) |
| `elif.kaya` veya başka bir kullanıcı adı | Başvuran · Genel Bakış (`panel/genel-bakis.html`) |

Hesap gerektirmeyen yol: **Misafir olarak talep oluştur** (`misafir-talep.html`).

## Sayfalar

**Herkese açık**
`index.html` giriş · `kayit.html` kayıt · `sifremi-unuttum.html` şifre sıfırlama · `misafir-talep.html` ve `misafir-talep-gonderildi.html` misafir talebi ·
`oturum-sona-erdi.html` oturum süresi doldu · `erisilebilirlik.html` erişilebilirlik beyanı ·
`wcag.html` WCAG 2.2 uyum raporu · `durumlar.html` arayüz durumları (yükleniyor, boş, hata, dosya, bildirim) ·
`404.html` sayfa bulunamadı (sunucu tanımsız adreste bu sayfayı gösterecek şekilde ayarlanabilir)

**Başvuran (`panel/`)**
Genel Bakış · Yeni Talep (öğrenci / personel kategori listesi, kategoriye göre form, önizleme) · Taleplerim ·
Talep detayları (her durum için bir örnek: Bekliyor, İnceleniyor, Düzeltme İsteniyor, Yönlendirildi, Onaylandı,
Tamamlandı, Reddedildi, İptal Edildi; yazdırılabilir görünüm) · Talep düzenleme ve düzeltme · Bildirimler · Yardım & SSS · Profil

**Yönetici (`yonetim/`)**
Yönetici Paneli · Tüm Talepler · Sistem Talepleri (misafir talepleri dahil) · Talep detayı ve işlemleri
(durum güncelleme, yönlendirme, düzeltme isteme, silme) · Üyeler · Kategoriler (ekleme, düzenleme, form şeması,
devre dışı bırakma) · Bildirimler · Profil

## Açılış ekranı (preloader)

Oturumun ilk sayfasında 2,7 saniyelik kurumsal açılış ekranı gösterilir: amblem çevresinde dolan halka, kurum adı ve
“Sistem hazırlanıyor” göstergesi (2,4 sn görünür + 0,3 sn solma). Aynı oturumda tekrar gösterilmez
(`sessionStorage`). Herhangi bir tuş veya tıklama ekranı hemen kapatır; “Hareketi azalt” tercihinde ve JavaScript
kapalıyken hiç gösterilmez. Ekran yalnızca görseldir (`aria-hidden`), klavye odağını engellemez.
Gösterim için herhangi bir sayfanın sonuna `?acilis` eklenebilir (ör. `index.html?acilis`).

## Erişilebilirlik özellikleri

- Her sayfada “İçeriğe atla” bağlantısı, landmark bölgeleri ve benzersiz sayfa başlığı
- Tam klavye desteği; görünür ve örtülmeyen odak göstergesi
- Hata özeti + alan düzeyinde hata mesajları (`aria-invalid`, `aria-describedby`)
- Durum rozetlerinde renge ek olarak simge ve metin
- Erişilebilirlik ayarları: açık / koyu / yüksek kontrast tema, yazı boyutu, satır aralığı, okunabilir yazı tipi,
  hareketi azalt, kalın odak, bağlantıların altını çiz, tek tuş kısayolunu kapat
- Kısayollar: `Alt + 1` içeriğe atla, `/` aramaya odaklan, `Esc` pencereyi kapat

Doğrulama: html-validate (74 sayfa, hata yok), axe-core (WCAG 2.2 AA + en iyi uygulamalar; 74 sayfa × açık / koyu /
yüksek kontrast tema = 222 tarama, ihlal yok), klavye ile gezinme ve 1440 / 1280 / 1024 / 768 / 390 px genişliklerde
taşma kontrolü.

## Klasör yapısı

```
index.html, *.html    Herkese açık sayfalar
panel/                Başvuran (öğrenci, akademik ve idari personel) sayfaları
yonetim/              Yönetici sayfaları
css/                  tokens · base · layout · components · pages
js/                   prefs.js (tercihleri ilk boyamadan önce uygular) · main.js (arayüz davranışları)
assets/               kurgusal amblem (SVG), ikon sprite'ı, Inter yazı tipi (OFL)
```
