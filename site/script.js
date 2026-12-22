/*
 * script.js · Kampüs Talep Merkezi
 * Üç sayfanın ortak betiği. Kütüphane kullanılmaz, sunucuya veri gönderilmez.
 *
 *   1. Yardımcılar                       7. Talep verileri
 *   2. Erişilebilirlik tercihleri        8. Talep listeleri
 *   3. Menü                              9. Talep penceresi
 *   4. Akordeon ve pencereler           10. Form doğrulama
 *   5. Şifreyi göster / gizle           11. Formların yaptığı işler
 *   6. Oturum ve sayfa kilidi           12. Form kolaylıkları: taslak, sayaç, dosya
 */
"use strict";

/* ==========================================================================
   1. Yardımcılar
   ========================================================================== */
const bul = (secici, kapsam = document) => kapsam.querySelector(secici);
const hepsi = (secici, kapsam = document) => [...kapsam.querySelectorAll(secici)];

const SIMGELER = {
  hata: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M15 9l-6 6M9 9l6 6"/>',
  onay: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M8 12l3 3 5-6"/>',
  bilgi: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M12 16v-4M12 8h.01"/>',
  arti: '<path d="M12 5V19M5 12H19"/>',
  saat: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M12 7v5l3 2"/>',
  buyutec: '<path d="M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"/><path d="M21 21l-4.3-4.3"/>',
  ok: '<path d="M5 12h14M12 19l7-7-7-7"/>',
  kilit: '<path d="M5 11h14v10H5z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  uyari: '<path d="M12 3 2 20h20L12 3Z"/><path d="M12 10v4M12 17h.01"/>',
  kalem: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/>',
  tik: '<path d="M20 6 9 17l-5-5"/>',
  kapat: '<path d="M18 6 6 18M6 6l12 12"/>',
  goz: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>',
  gozKapali: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-1.67 2.68M6.61 6.61A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61M2 2l20 20"/>',
  dosya: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6"/>'
};

/* Simgeler süsleme amaçlıdır; ekran okuyucudan gizlenir (WCAG 1.1.1) */
function simge(ad, sinif = "") {
  return `<svg class="icon ${sinif}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SIMGELER[ad]}</svg>`;
}

/* Ekran okuyucuya kısa duyuru: görünmeyen canlı bölge (WCAG 4.1.3).
   Pencere açıkken arkadaki sayfa okunmadığı için her pencerenin kendi bölgesi vardır. */
function canliBolgeleriKur() {
  [document.body, ...hepsi("dialog")].forEach((kapsam) => {
    const bolge = document.createElement("div");
    bolge.className = "sr-only";
    bolge.setAttribute("role", "status");
    bolge.setAttribute("data-canli", "");
    kapsam.append(bolge);
  });
}

function duyur(ileti) {
  const bolge = bul(":scope > [data-canli]", bul("dialog[open]") || document.body);
  bolge.textContent = "";
  setTimeout(() => { bolge.textContent = ileti; }, 60);
}

/* Kullanıcının yazdığı metin HTML olarak çalışmasın */
function guvenli(metin) {
  const kutu = document.createElement("div");
  kutu.textContent = metin;
  return kutu.innerHTML.replace(/"/g, "&quot;");
}

/* Görünür sonuç iletisi; istenirse yanında "Geri Al" düğmesi çıkar (WCAG 3.3.4) */
function iletiGoster(kutu, baslik, { metin = "", geriAl = null, tur = "success" } = {}) {
  kutu.innerHTML =
    `<div class="alert alert-${tur}" tabindex="-1">${simge(tur === "info" ? "bilgi" : "onay")}<div class="alert-body">` +
    `<strong class="alert-title">${guvenli(baslik)}</strong>${metin ? `<p>${guvenli(metin)}</p>` : ""}</div></div>`;
  if (!geriAl) return;
  const dugme = document.createElement("button");
  dugme.type = "button";
  dugme.className = "btn btn-neutral btn-sm";
  dugme.textContent = "Geri Al";
  dugme.addEventListener("click", geriAl);
  bul(".alert", kutu).append(dugme);
}

/* Tarayıcı deposu; depolama kapalıysa site varsayılanlarla çalışır */
function depodanOku(anahtar) {
  try {
    return JSON.parse(localStorage.getItem(anahtar));
  } catch (hata) {
    return null;
  }
}

function depoyaYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch (hata) { /* Değişiklik yalnız bu sayfada geçerli kalır */ }
}

/* ==========================================================================
   2. Erişilebilirlik tercihleri
   Tercihler yalnız bu tarayıcıda (localStorage) saklanır ve <html> öğesine
   data-* özniteliği olarak yazılır; görünümü style.css değiştirir.
   ========================================================================== */
const TERCIH_ANAHTARI = "ktm.a11y";
const VARSAYILAN = {
  theme: "", textSize: "100", spacing: "normal", motion: "normal",
  focus: "normal", links: "normal", font: "normal"
};
const OZNITELIK = {
  theme: "data-theme", textSize: "data-text-size", spacing: "data-spacing", motion: "data-motion",
  focus: "data-focus", links: "data-links", font: "data-font"
};

function tercihleriUygula(tercihler) {
  Object.keys(OZNITELIK).forEach((ad) => {
    const deger = tercihler[ad];
    if (deger && deger !== VARSAYILAN[ad]) document.documentElement.setAttribute(OZNITELIK[ad], deger);
    else document.documentElement.removeAttribute(OZNITELIK[ad]);
  });
}

/* Betik <head> içinde çalıştığı için tema, sayfa çizilmeden önce uygulanır */
let tercihler = depodanOku(TERCIH_ANAHTARI) || {};
tercihleriUygula(tercihler);
document.documentElement.classList.add("js");

function tercihleriKur() {
  const temaDugmesi = bul("[data-theme-toggle]");
  const secenekler = hepsi("[data-pref]");
  const sistemKoyu = window.matchMedia("(prefers-color-scheme: dark)");
  const koyuMu = () => tercihler.theme === "dark" || (!tercihler.theme && sistemKoyu.matches);

  /* Pencere ve tema düğmesi her zaman geçerli tercihi göstersin */
  function eslestir() {
    secenekler.forEach((secenek) => {
      const ad = secenek.dataset.pref;
      secenek.checked = secenek.value === (tercihler[ad] || VARSAYILAN[ad]);
    });
    temaDugmesi.setAttribute("aria-pressed", String(koyuMu()));
  }

  function kaydet() {
    depoyaYaz(TERCIH_ANAHTARI, tercihler);
    tercihleriUygula(tercihler);
    eslestir();
  }

  secenekler.forEach((secenek) => {
    secenek.addEventListener("change", () => {
      const ad = secenek.dataset.pref;
      tercihler[ad] = secenek.checked ? secenek.value : VARSAYILAN[ad];
      kaydet();
      const etiket = secenek.closest("label").textContent.trim();
      duyur(etiket + (secenek.checked ? " uygulandı." : " kapatıldı."));
    });
  });

  bul("[data-pref-reset]").addEventListener("click", () => {
    tercihler = {};
    kaydet();
    duyur("Erişilebilirlik ayarları varsayılana döndü.");
  });

  temaDugmesi.addEventListener("click", () => {
    tercihler.theme = koyuMu() ? "light" : "dark";
    kaydet();
    duyur(koyuMu() ? "Koyu tema uygulandı." : "Açık tema uygulandı.");
  });

  sistemKoyu.addEventListener("change", eslestir);
  eslestir();
}

/* ==========================================================================
   3. Menü
   Geniş ekranda bağlantılar üst çubukta durur, dar ekranda "Menü" düğmesiyle
   açılır. Durum aria-expanded ile bildirilir; Esc kapatır ve odak düğmeye
   döner (WCAG 2.1.1, 2.4.3, 4.1.2).
   ========================================================================== */
function menuyuKur() {
  const dugme = bul("[data-nav-toggle]");
  const menu = bul("#site-menu");
  const acikMi = () => dugme.getAttribute("aria-expanded") === "true";

  function ayarla(acik) {
    dugme.setAttribute("aria-expanded", String(acik));
    bul("[data-nav-toggle-label]", dugme).textContent = acik ? "Kapat" : "Menü";
    menu.classList.toggle("is-open", acik);
  }

  dugme.addEventListener("click", () => ayarla(!acikMi()));

  document.addEventListener("keydown", (olay) => {
    /* Ayar penceresi açıkken Esc yalnız pencereyi kapatsın */
    if (olay.key === "Escape" && acikMi() && !bul("dialog[open]")) {
      ayarla(false);
      dugme.focus();
    }
  });
  document.addEventListener("click", (olay) => {
    if (acikMi() && !olay.target.closest(".site-header, dialog")) ayarla(false);
  });
  /* Odak menüden çıkınca menü kapanır */
  bul(".site-header").addEventListener("focusout", (olay) => {
    const yeni = olay.relatedTarget;
    if (acikMi() && yeni && !yeni.closest(".site-header, dialog")) ayarla(false);
  });
}

/* ==========================================================================
   4. Akordeon ve pencereler
   ========================================================================== */
/* Başlıklar gerçek <button> olduğu için Enter ve Boşluk kendiliğinden çalışır */
function akordeonuKur() {
  hepsi(".accordion-trigger").forEach((baslik) => {
    const panel = document.getElementById(baslik.getAttribute("aria-controls"));
    baslik.addEventListener("click", () => {
      const acik = baslik.getAttribute("aria-expanded") === "true";
      baslik.setAttribute("aria-expanded", String(!acik));
      panel.hidden = acik;
    });
  });
}

/* <dialog> odağı içeride tutar ve Esc ile kapanır; tarayıcı odağı açan düğmeye döndürür */
function pencereleriKur() {
  hepsi("[data-dialog-open]").forEach((dugme) => {
    const pencere = document.getElementById(dugme.dataset.dialogOpen);
    dugme.addEventListener("click", () => pencere.showModal());
  });
  hepsi("dialog").forEach((pencere) => {
    bul("[data-dialog-close]", pencere).addEventListener("click", () => pencere.close());
    pencere.addEventListener("click", (olay) => {
      if (olay.target === pencere) pencere.close(); /* arka plana tıklama */
    });
  });
}

/* ==========================================================================
   5. Şifreyi göster / gizle (yapıştırma engellenmez, WCAG 3.3.8)
   ========================================================================== */
function sifreyiKur() {
  hepsi("[data-password-toggle]").forEach((dugme) => {
    const alan = document.getElementById(dugme.getAttribute("aria-controls"));
    dugme.addEventListener("click", () => {
      const goster = alan.type === "password";
      alan.type = goster ? "text" : "password";
      dugme.setAttribute("aria-label", goster ? "Şifreyi gizle" : "Şifreyi göster");
      dugme.innerHTML = simge(goster ? "gozKapali" : "goz");
    });
  });
}

/* ==========================================================================
   6. Oturum ve sayfa kilidi
   Yalnız ön yüzde denetlenen giriştir; şifre saklanmaz. Gerçek bir sitede
   şifre betiğin içinde durmaz, giriş ve yetki sunucuda denetlenir.
   ========================================================================== */
const OTURUM_ANAHTARI = "ktm.oturum";
const MISAFIR = "misafir";
const HESAPLAR = {
  "elif.kaya": { sifre: "talep2026", ad: "Elif Kaya", gorev: "Bilgisayar Mühendisliği", telefon: "0555 000 00 03", eposta: "elif.kaya@kampus.edu.tr", sayfa: "index.html" },
  "yonetici": { sifre: "yonetim2026", ad: "Selin Arslan", gorev: "Öğrenci İşleri Daire Bşk.", telefon: "0555 000 00 05", eposta: "selin.arslan@kampus.edu.tr", sayfa: "admin.html" }
};

/* Açık oturumun kullanıcı adı: hesap adı, "misafir" ya da boş metin */
function oturum() {
  const kullanici = depodanOku(OTURUM_ANAHTARI);
  return kullanici === MISAFIR || Object.hasOwn(HESAPLAR, String(kullanici)) ? kullanici : "";
}

/* <html data-yetki="…"> yazan sayfa yalnız yetkili oturumla açılır. Betik <head>
   içinde çalıştığı için yetkisiz kişi sayfayı görmeden yönlendirilir. */
function kilidiDenetle() {
  const yetki = document.documentElement.dataset.yetki;
  const kullanici = oturum();
  let hedef = "";
  if (yetki && !kullanici) {
    hedef = "login.html";
    sonrakiSayfadaGoster("Devam etmek için oturum açın.", "info");
  } else if (yetki === "yonetici" && kullanici !== "yonetici") {
    hedef = "index.html";
    sonrakiSayfadaGoster("Talep Yönetimi sayfası yalnızca yönetici hesabıyla açılır.", "info");
  }
  if (!hedef) return true;
  document.documentElement.classList.add("is-locked");
  location.replace(hedef);
  return false;
}

/* Oturum açılınca ya da kapanınca sayfa yumuşak bir geçişle değişir;
   hareketi azaltan kullanıcıda geçiş beklenmez (WCAG 2.3.3) */
function sayfayaGec(adres) {
  const hareketsiz = document.documentElement.dataset.motion === "reduce" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("is-leaving");
  setTimeout(() => { location.href = adres; }, hareketsiz ? 0 : 220);
}

function oturumuKapat() {
  if (oturum() === MISAFIR) taslagiSil(); /* misafirin yarım formu sonraki kişiye kalmaz */
  depoyaYaz(OTURUM_ANAHTARI, "");
  sonrakiSayfadaGoster("Oturumunuz kapatıldı.", "success", true);
  sayfayaGec("login.html");
}

const anaSayfa = (kullanici) => (kullanici === "yonetici" ? "admin.html" : kullanici ? "index.html" : "login.html");

/* Bağlantının açacağı sayfa bu oturuma kapalıysa nedenini döndürür */
function kilitNedeni(adres, kullanici) {
  if (adres.startsWith("index.html") && !kullanici) return "oturum açınca kullanılabilir";
  if (adres.startsWith("admin.html") && kullanici !== "yonetici") return "yönetici hesabı gerekir";
  return "";
}

/* Kilitli bağlantı tıklanamaz ve odaklanamaz; durumu simgeyle ve ekran
   okuyucuya metinle bildirilir. Oturum açılınca kendiliğinden kullanılır olur. */
function baglantilariKilitle(kullanici) {
  bul(".brand").href = anaSayfa(kullanici);
  hepsi("a[href]:not(.brand)").forEach((baglanti) => {
    const neden = kilitNedeni(baglanti.getAttribute("href"), kullanici);
    if (!neden) return;
    baglanti.removeAttribute("href");
    baglanti.setAttribute("role", "link");
    baglanti.setAttribute("aria-disabled", "true");
    baglanti.insertAdjacentHTML("afterbegin", simge("kilit"));
    baglanti.insertAdjacentHTML("beforeend", `<span class="sr-only"> (kilitli: ${neden})</span>`);
  });
}

function oturumuKur() {
  const kullanici = oturum();
  const ad = kullanici === MISAFIR ? "Misafir" : kullanici && HESAPLAR[kullanici].ad;

  bul("[data-kullanici-kutusu]").hidden = !kullanici;
  bul("[data-kullanici]").textContent = ad;
  bul("[data-cikis]").addEventListener("click", oturumuKapat);

  const ileti = sayfaIletisiniAl();
  if (ileti) iletiGoster(bul("[data-sayfa-iletisi]"), ileti.baslik, { tur: ileti.tur });

  baglantilariKilitle(kullanici);

  /* Başka sekmede çıkış yapılırsa ya da "Geri" ile dönülürse kilit yeniden denetlenir */
  window.addEventListener("storage", (olay) => { if (olay.key === OTURUM_ANAHTARI) location.reload(); });
  window.addEventListener("pageshow", (olay) => { if (olay.persisted) location.reload(); });

  if (bul("[data-giris-alani]")) girisSayfasiniKur(kullanici, ad);
}

/* Giriş sayfası: açık oturum bilgisi, misafir girişi ve örnek hesaplar */
function girisSayfasiniKur(kullanici, ad) {
  bul("[data-giris-alani]").hidden = Boolean(kullanici);
  bul("[data-acik-oturum]").hidden = !kullanici;
  if (kullanici) {
    bul("[data-acik-oturum-metni]").textContent = `${ad} olarak oturum açtınız.`;
    bul("[data-sayfama-git]").href = anaSayfa(kullanici);
  }

  bul("[data-misafir]").addEventListener("click", () => {
    depoyaYaz(OTURUM_ANAHTARI, MISAFIR);
    sonrakiSayfadaGoster("Misafir olarak devam ediyorsunuz.", "success", true);
    sayfayaGec("index.html");
  });

  /* "Kullan" düğmesi formu doldurur; girişi yine kişi kendisi yapar */
  hepsi("[data-hesap-kullan]").forEach((dugme) => {
    dugme.hidden = Boolean(kullanici);
    dugme.addEventListener("click", () => {
      const form = bul('[data-form="giris"]');
      hatalariTemizle(form);
      bul("#kullanici-adi").value = dugme.dataset.hesapKullan;
      bul("#sifre").value = dugme.dataset.hesapSifre;
      duyur("Kullanıcı adı ve şifre dolduruldu.");
      bul('[type="submit"]', form).focus();
    });
  });

  bul("[data-sifirla]").addEventListener("click", () => {
    const onceki = talepler;
    const kutu = bul("[data-sayfa-iletisi]");
    talepleriKaydet(kopyala(ORNEK_TALEPLER));
    iletiGoster(kutu, "Örnek veriler sıfırlandı.", {
      metin: "Gönderilen talepler ve yapılan işlemler silindi.",
      geriAl: () => {
        talepleriKaydet(onceki);
        iletiGoster(kutu, "Sıfırlama geri alındı.");
        bul(".alert", kutu).focus();
      }
    });
    bul(".alert", kutu).focus();
  });
}

/* Girişten ve çıkıştan sonra açılan sayfada bir kez gösterilecek ileti */
function sonrakiSayfadaGoster(baslik, tur = "success", gecis = false) {
  depoyaYaz("ktm.ileti", { baslik, tur, gecis });
}

function sayfaIletisiniAl() {
  const ileti = depodanOku("ktm.ileti");
  if (ileti) depoyaYaz("ktm.ileti", "");
  return ileti;
}

const sayfaAcik = kilidiDenetle();
if (sayfaAcik && (depodanOku("ktm.ileti") || {}).gecis) document.documentElement.classList.add("is-entering");

/* ==========================================================================
   7. Talep verileri
   Talepler yalnız bu tarayıcıda (localStorage) tutulur. İlk açılışta
   aşağıdaki kurgusal örnekler gösterilir.
   ========================================================================== */
const TALEP_ANAHTARI = "ktm.talepler.2";

/* Her durumun simgesi, renk sınıfı ve o durumdan geçilebilecek durumlar */
const DURUMLAR = {
  "Bekliyor": { simge: "saat", sinif: "pending", sonraki: ["İnceleniyor", "Reddedildi", "İptal Edildi"] },
  "İnceleniyor": { simge: "buyutec", sinif: "progress", sonraki: ["Onaylandı", "Reddedildi", "Düzeltme İsteniyor", "İptal Edildi"] },
  "Yönlendirildi": { simge: "ok", sinif: "progress", sonraki: ["İnceleniyor", "Onaylandı", "Reddedildi", "Düzeltme İsteniyor", "İptal Edildi"] },
  "Düzeltme İsteniyor": { simge: "kalem", sinif: "revision", sonraki: ["İnceleniyor", "İptal Edildi"] },
  "Onaylandı": { simge: "tik", sinif: "success", sonraki: ["Tamamlandı"] },
  "Tamamlandı": { simge: "onay", sinif: "success", sonraki: [] },
  "Reddedildi": { simge: "kapat", sinif: "danger", sonraki: [] },
  "İptal Edildi": { simge: "kapat", sinif: "neutral", sonraki: [] }
};
const YONLENDIRILEBILIR = ["Bekliyor", "İnceleniyor", "Yönlendirildi"];
const NOT_ZORUNLU = ["Reddedildi", "Düzeltme İsteniyor"];

const adim = (durum, kim, tarih, not = "") => ({ durum, kim, tarih, not });

const ORNEK_TALEPLER = [
  {
    no: 4851, kullanici: "can.demir", ad: "Can Demir", gorev: "Elektrik-Elektronik Mühendisliği", telefon: "0555 000 00 01", eposta: "can.demir@kampus.edu.tr",
    kategori: "Resmi Belge Talebi", birim: "Öğrenci İşleri Daire Bşk.", konu: "Transkript (İngilizce)",
    bilgiler: { "Belge Türü": "Transkript", "Belge Dili": "İngilizce", "Adet": "2", "Gerekçe": "Yurt dışı yüksek lisans başvurusu yapacağım.", "Açıklama": "Onaylı İngilizce transkript istiyorum." },
    gecmis: [adim("Bekliyor", "Can Demir", "2026-12-17T09:20")]
  },
  {
    no: 4846, kullanici: "zeynep.aksoy", ad: "Zeynep Aksoy", gorev: "Makine Mühendisliği", telefon: "0555 000 00 02", eposta: "zeynep.aksoy@kampus.edu.tr",
    kategori: "Yatay Geçiş, Çift Anadal ve Muafiyet İşlemleri", birim: "Öğrenci İşleri Daire Bşk.", konu: "Ders muafiyeti başvurusu",
    bilgiler: { "Gerekçe": "Önceki okulumda aldığım derslerden muaf olmak istiyorum.", "Açıklama": "Matematik I ve Fizik I için başvuruyorum." },
    gecmis: [
      adim("Bekliyor", "Zeynep Aksoy", "2026-12-16T11:05"),
      adim("İnceleniyor", "Selin Arslan", "2026-12-17T10:00"),
      adim("Düzeltme İsteniyor", "Selin Arslan", "2026-12-17T10:12", "Onaylı ders içeriklerini de eklemeniz gerekiyor.")
    ]
  },
  {
    no: 4840, kullanici: "elif.kaya", ad: "Elif Kaya", gorev: "Bilgisayar Mühendisliği", telefon: "0555 000 00 03", eposta: "elif.kaya@kampus.edu.tr",
    kategori: "Yurt, Barınma ve Konaklama Hizmetleri", birim: "Sağlık, Kültür ve Spor Daire Bşk.", konu: "Yurt oda değişikliği",
    bilgiler: { "Gerekçe": "Odam derslik binasına çok uzak.", "Açıklama": "Boş yer varsa B bloktaki bir odaya geçmek istiyorum." },
    gecmis: [adim("Bekliyor", "Elif Kaya", "2026-12-16T08:40")]
  },
  {
    no: 4838, kullanici: "", ad: "Mert Yılmaz", gorev: "Temizlik Personeli", telefon: "0555 000 00 04", eposta: "mert.yilmaz@example.com",
    kategori: "Kayıp Eşya ve Asayiş", birim: "Güvenlik ve Koruma Md.", konu: "Kampüste kaybolan cüzdan", oncelik: "Acil",
    bilgiler: {
      "Kaybolan Eşya": "Kahverengi deri cüzdan", "Kaybedildiği Yer": "Mühendislik Fakültesi kantini", "Kaybedildiği Tarih": "14.12.2026", "Gerekçe": "Cüzdanımda kimlik ve banka kartlarım var.",
      "Açıklama": "Öğle saatlerinde kasa yakınındaki masada unuttum."
    },
    gecmis: [adim("Bekliyor", "Mert Yılmaz", "2026-12-15T07:55")]
  },
  {
    no: 4821, kullanici: "elif.kaya", ad: "Elif Kaya", gorev: "Bilgisayar Mühendisliği", telefon: "0555 000 00 03", eposta: "elif.kaya@kampus.edu.tr",
    kategori: "Resmi Belge Talebi", birim: "Öğrenci İşleri Daire Bşk.", konu: "Öğrenci belgesi (e-imzalı)",
    bilgiler: { "Gerekçe": "Burs başvurusu için gerekiyor.", "Açıklama": "E-imzalı öğrenci belgesi istiyorum." },
    gecmis: [
      adim("Bekliyor", "Elif Kaya", "2026-12-12T13:10"),
      adim("İnceleniyor", "Selin Arslan", "2026-12-12T14:00"),
      adim("Onaylandı", "Selin Arslan", "2026-12-12T14:20"),
      adim("Tamamlandı", "Selin Arslan", "2026-12-12T15:30", "Belgeniz hazır; Öğrenci İşleri’nden teslim alabilirsiniz.")
    ]
  },
  {
    no: 4801, kullanici: "elif.kaya", ad: "Elif Kaya", gorev: "Bilgisayar Mühendisliği", telefon: "0555 000 00 03", eposta: "elif.kaya@kampus.edu.tr",
    kategori: "Erasmus ve Uluslararası Değişim", birim: "Uluslararası İlişkiler Ofisi", konu: "Erasmus öğrenim anlaşması",
    bilgiler: { "Gerekçe": "2027 bahar dönemi hareketliliği için onay gerekiyor.", "Açıklama": "Ders listesine göre hazırladığım anlaşmanın imzalanmasını istiyorum." },
    gecmis: [
      adim("Bekliyor", "Elif Kaya", "2026-12-11T09:30"),
      adim("Yönlendirildi", "Selin Arslan", "2026-12-11T16:05", "Uluslararası İlişkiler Ofisi birimine yönlendirildi."),
      adim("Düzeltme İsteniyor", "Selin Arslan", "2026-12-14T10:40", "Açıklamaya karşı kurumun adını da eklemeniz gerekiyor.")
    ],
    alanlar: {
      kategori: "erasmus", konu: "Erasmus öğrenim anlaşması", gerekce: "2027 bahar dönemi hareketliliği için onay gerekiyor.",
      aciklama: "Ders listesine göre hazırladığım anlaşmanın imzalanmasını istiyorum."
    }
  },
  {
    no: 4790, kullanici: "elif.kaya", ad: "Elif Kaya", gorev: "Bilgisayar Mühendisliği", telefon: "0555 000 00 03", eposta: "elif.kaya@kampus.edu.tr",
    kategori: "Bilgi İşlem Desteği", birim: "Bilgi İşlem Daire Bşk.", konu: "Bilgi İşlem Desteği: Ağ / Wi-Fi",
    bilgiler: {
      "Cihaz MAC Adresi": "3C:22:FB:9A:10:7E", "Sorun Türü": "Ağ / Wi-Fi", "Sorunun Başladığı Tarih": "09.12.2026",
      "Bağlantı Tipi": "Kablosuz", "Sorun Açıklaması": "Kütüphanede ağa bağlanıyorum ama internet erişimi yok."
    },
    gecmis: [
      adim("Bekliyor", "Elif Kaya", "2026-12-10T14:05"),
      adim("İnceleniyor", "Hakan Öztürk", "2026-12-11T10:20", "Kablosuz ağ kayıtları inceleniyor.")
    ]
  },
  {
    no: 4688, kullanici: "can.demir", ad: "Can Demir", gorev: "Elektrik-Elektronik Mühendisliği", telefon: "0555 000 00 01", eposta: "can.demir@kampus.edu.tr",
    kategori: "Yatay Geçiş, Çift Anadal ve Muafiyet İşlemleri", birim: "Öğrenci İşleri Daire Bşk.", konu: "Çift anadal başvurusu",
    bilgiler: { "Gerekçe": "Bilgisayar Mühendisliği bölümünde çift anadal yapmak istiyorum.", "Açıklama": "Not ortalamam 3,12." },
    gecmis: [
      adim("Bekliyor", "Can Demir", "2026-11-25T16:02"),
      adim("İnceleniyor", "Selin Arslan", "2026-11-26T10:30"),
      adim("Reddedildi", "Selin Arslan", "2026-11-27T14:15", "Çift anadal için en az 3,25 ortalama gerekiyor.")
    ]
  }
];

const kopyala = (veri) => JSON.parse(JSON.stringify(veri));
let talepler = depodanOku(TALEP_ANAHTARI) || kopyala(ORNEK_TALEPLER);

/* Güncel durum, işlem geçmişindeki son adımdır */
const durumu = (talep) => talep.gecmis[talep.gecmis.length - 1].durum;
const talepBul = (no) => talepler.find((talep) => talep.no === Number(no));

function talepleriKaydet(yeniListe) {
  talepler = yeniListe;
  depoyaYaz(TALEP_ANAHTARI, talepler);
  listeleriCiz();
}

/* Bilgisayarın yerel saatiyle "2026-12-22T14:05" biçimi */
function simdi() {
  const an = new Date();
  return new Date(an - an.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function tarihYaz(tarih, saatli = false) {
  const [gun, saat] = tarih.split("T");
  const yazi = gun.split("-").reverse().join(".") + (saatli ? ` ${saat}` : "");
  return `<time datetime="${tarih}">${yazi}</time>`;
}

/* Durum; renk, simge ve metinle birlikte gösterilir (WCAG 1.4.1) */
function durumRozeti(durum) {
  return `<span class="status status-${DURUMLAR[durum].sinif}">${simge(DURUMLAR[durum].simge)}${durum}</span>`;
}

/* ==========================================================================
   8. Talep listeleri: "Taleplerim" ve "Gelen Talepler"
   ========================================================================== */
/* data-etiket: dar ekranda satır karta dönüşünce hücrenin yanında görünen başlık */
function talepSatiri(talep, { basvuranli, dugme }) {
  const acil = talep.oncelik === "Acil" ? ` <span class="badge badge-urgent">${simge("uyari")}Acil</span>` : "";
  const konu = `${guvenli(talep.konu)}${acil} <span class="cell-sub">#${talep.no} · ${guvenli(talep.kategori)}</span>`;
  const misafir = talep.kullanici ? "" : ' <span class="badge">Misafir</span>';
  const basvuran = `<th scope="row">${guvenli(talep.ad)}${misafir}<span class="cell-sub">${guvenli(talep.gorev)}</span></th>`;
  return `<tr>${basvuranli ? `${basvuran}<td class="cell-main" data-etiket="Konu"><div>${konu}</div></td>` : `<th scope="row">${konu}</th>`}
    <td data-etiket="Sorumlu birim">${guvenli(talep.birim)}</td>
    <td data-etiket="Durum">${durumRozeti(durumu(talep))}</td>
    <td data-etiket="Tarih">${tarihYaz(talep.gecmis[0].tarih)}</td>
    <td><button type="button" class="btn btn-secondary btn-sm" data-talep-ac="${talep.no}">${dugme}<span class="sr-only">: ${guvenli(talep.konu)}</span></button></td></tr>`;
}

/* Kart görünümünde (display: block) tablo anlamı kaybolmasın (WCAG 1.3.1) */
function tabloRolleriniYaz(govde) {
  const tablo = govde.closest("table");
  const roller = { thead: "rowgroup", tbody: "rowgroup", tr: "row", td: "cell", 'th[scope="col"]': "columnheader", 'th[scope="row"]': "rowheader" };
  tablo.setAttribute("role", "table");
  Object.entries(roller).forEach(([oge, rol]) => hepsi(oge, tablo).forEach((x) => x.setAttribute("role", rol)));
}

function taleplerimiCiz() {
  const govde = bul("[data-taleplerim]");
  if (!govde) return;
  const kullanici = oturum();
  const misafir = kullanici === MISAFIR;
  const liste = talepler.filter((talep) => (misafir ? talep.buTarayicidan && !talep.kullanici : talep.kullanici === kullanici));

  bul("[data-taleplerim-aciklama]").textContent = `${liste.length} talep · en yeni önce`;
  govde.innerHTML = liste.map((talep) => talepSatiri(talep, { basvuranli: false, dugme: "Ayrıntı" })).join("") ||
    '<tr><td colspan="5">Henüz talebiniz bulunmuyor.</td></tr>';
  tabloRolleriniYaz(govde);
}

/* Sayaçların kapsadığı durumlar; sayaca basınca liste bunlara göre süzülür */
const SAYAC_GRUPLARI = {
  bekleyen: ["Bekliyor"],
  islemde: ["İnceleniyor", "Yönlendirildi", "Düzeltme İsteniyor"],
  biten: ["Onaylandı", "Tamamlandı"],
  olumsuz: ["Reddedildi", "İptal Edildi"]
};
let seciliSayac = "";

function gelenTalepleriCiz() {
  const govde = bul("[data-gelen-talepler]");
  if (!govde) return;
  const filtre = bul("[data-filtre]").elements;
  const kucuk = (metin) => metin.toLocaleLowerCase("tr");
  const aranan = kucuk(filtre.ara.value.trim().replace(/^#/, ""));
  const enYeni = (a, b) => b.gecmis[0].tarih.localeCompare(a.gecmis[0].tarih) || b.no - a.no;
  const acilMi = (talep) => (talep.oncelik === "Acil" ? 1 : 0);
  const SIRALAMA = {
    yeni: enYeni,
    eski: (a, b) => enYeni(b, a),
    acil: (a, b) => acilMi(b) - acilMi(a) || enYeni(a, b)
  };

  const liste = talepler.filter((talep) =>
    kucuk(`${talep.ad} ${talep.konu} ${talep.no}`).includes(aranan) &&
    (!seciliSayac || SAYAC_GRUPLARI[seciliSayac].includes(durumu(talep))) &&
    (!filtre.durum.value || durumu(talep) === filtre.durum.value) &&
    (!filtre.basvuran.value || (filtre.basvuran.value === "misafir") === !talep.kullanici)
  ).sort(SIRALAMA[filtre.sira.value]);

  govde.innerHTML = liste.map((talep) => talepSatiri(talep, { basvuranli: true, dugme: "İncele" })).join("") ||
    '<tr><td colspan="6">Bu ölçütlere uyan talep bulunamadı. Filtreleri temizleyip yeniden deneyin.</td></tr>';
  tabloRolleriniYaz(govde);
  bul("[data-liste-sayisi]").textContent = `${liste.length} talep · ${filtre.sira.selectedOptions[0].text.toLocaleLowerCase("tr")}`;

  hepsi("[data-sayac-grubu]").forEach((dugme) => {
    const grup = dugme.dataset.sayacGrubu;
    dugme.setAttribute("aria-pressed", String(grup === seciliSayac));
    bul("[data-sayi]", dugme).textContent = talepler.filter((talep) => SAYAC_GRUPLARI[grup].includes(durumu(talep))).length;
  });
}

function listeleriCiz() {
  taleplerimiCiz();
  gelenTalepleriCiz();
}

function listeleriKur() {
  listeleriCiz();
  /* Site başka bir sekmede de açıksa liste orada da güncellenir */
  window.addEventListener("storage", (olay) => {
    if (olay.key !== TALEP_ANAHTARI) return;
    talepler = depodanOku(TALEP_ANAHTARI) || kopyala(ORNEK_TALEPLER);
    listeleriCiz();
  });

  const filtre = bul("[data-filtre]");
  if (!filtre) return;
  filtre.addEventListener("submit", (olay) => {
    olay.preventDefault();
    if (filtre.elements.durum.value) seciliSayac = ""; /* seçilen durum, sayacın yerine geçer */
    gelenTalepleriCiz();
  });
  filtre.addEventListener("reset", () => setTimeout(() => { /* alanlar boşaldıktan sonra */
    seciliSayac = "";
    gelenTalepleriCiz();
  }));
  hepsi("[data-sayac-grubu]").forEach((dugme) => {
    dugme.addEventListener("click", () => {
      seciliSayac = seciliSayac === dugme.dataset.sayacGrubu ? "" : dugme.dataset.sayacGrubu;
      filtre.elements.durum.value = "";
      gelenTalepleriCiz();
    });
  });
}

/* ==========================================================================
   9. Talep penceresi: ayrıntı, durum güncelleme ve yönlendirme
   ========================================================================== */
let acikTalepNo = null;

/* Talep penceresinde ve gönderim öncesi özette aynı bilgi listesi kullanılır */
function bilgiListesi(talep) {
  const bilgiler = {
    "Başvuran": talep.ad + (talep.kullanici ? "" : " (Misafir)"), "Bölüm/Görev": talep.gorev,
    "Telefon": talep.telefon, "E-posta": talep.eposta, "Yanıt tercihi": talep.yanit, "Öncelik": talep.oncelik || "Normal",
    "Kategori": talep.kategori, "Sorumlu birim": talep.birim, "Konu": talep.konu, ...talep.bilgiler
  };
  return Object.entries(bilgiler).filter(([, deger]) => deger)
    .map(([ad, deger]) => `<div><dt>${guvenli(ad)}</dt><dd>${guvenli(deger)}</dd></div>`).join("");
}

function talebiDoldur() {
  const talep = talepBul(acikTalepNo);
  const pencere = bul("#talep-penceresi");

  bul("#talep-penceresi-baslik").textContent = `#${talep.no} · ${talep.konu}`;
  bul("[data-talep-ayrinti]", pencere).innerHTML =
    `<p>${durumRozeti(durumu(talep))}</p>
    <h3>Talep bilgileri</h3><dl class="meta">${bilgiListesi(talep)}</dl>
    <h3>İşlem geçmişi</h3><ol class="timeline">${talep.gecmis.map((oge) =>
      `<li><div>${durumRozeti(oge.durum)}${oge.not ? `<p>${guvenli(oge.not)}</p>` : ""}
      <p class="help">${guvenli(oge.kim)} · ${tarihYaz(oge.tarih, true)}</p></div></li>`).join("")}</ol>`;

  /* Başvuran: bekleyen talebini geri çeker, düzeltme istenen talebini düzenler */
  const islemler = bul("[data-basvuran-islemleri]", pencere);
  if (islemler) {
    const cekilebilir = durumu(talep) === "Bekliyor";
    const duzenlenebilir = durumu(talep) === "Düzeltme İsteniyor" && Boolean(talep.alanlar);
    bul("[data-geri-cek]", islemler).hidden = !cekilebilir;
    bul("[data-duzenle]", islemler).hidden = !duzenlenebilir;
    islemler.hidden = !cekilebilir && !duzenlenebilir;
    return;
  }

  const durumFormu = bul('[data-form="durum"]', pencere);
  const yonlendirFormu = bul('[data-form="yonlendir"]', pencere);
  const sonraki = DURUMLAR[durumu(talep)].sonraki;

  [durumFormu, yonlendirFormu].forEach((form) => {
    form.reset();
    hatalariTemizle(form);
  });
  bul("#yeni-durum").innerHTML = '<option value="">Seçiniz</option>' + sonraki.map((durum) => `<option>${durum}</option>`).join("");
  hepsi("#yeni-birim option").forEach((secenek) => { secenek.hidden = secenek.disabled = secenek.value === talep.birim; });
  bul("#durum-notu").required = false;
  durumFormu.hidden = !sonraki.length;
  yonlendirFormu.hidden = !YONLENDIRILEBILIR.includes(durumu(talep));
  bul("[data-islem-kapali]", pencere).hidden = Boolean(sonraki.length);
}

function talepPenceresiniKur() {
  const pencere = bul("#talep-penceresi");
  if (!pencere) return;

  document.addEventListener("click", (olay) => {
    const dugme = olay.target.closest("[data-talep-ac]");
    if (!dugme) return;
    acikTalepNo = Number(dugme.dataset.talepAc);
    bul("[data-islem-sonucu]", pencere).innerHTML = "";
    talebiDoldur();
    pencere.showModal();
    pencere.scrollTop = 0;
    bul("#talep-penceresi-baslik").focus();
  });

  /* Liste yeniden çizilmiş olabilir: odak aynı talebin düğmesine, yoksa başlığa döner */
  pencere.addEventListener("close", () => {
    if (duzenlenenNo) return; /* odak, düzenleme formuna taşındı */
    (bul(`[data-talep-ac="${acikTalepNo}"]`) || bul("#gelen-baslik, #taleplerim-baslik")).focus();
  });

  const geriCek = bul("[data-geri-cek]", pencere);
  if (geriCek) {
    geriCek.addEventListener("click", () => {
      islemUygula("İptal Edildi", "Başvuran tarafından geri çekildi.", {
        kim: talepBul(acikTalepNo).ad, baslik: "Talebiniz geri çekildi.", metin: "Fikrinizi değiştirirseniz işlemi geri alabilirsiniz."
      });
    });
    bul("[data-duzenle]", pencere).addEventListener("click", () => {
      duzenlemeyiBaslat(acikTalepNo);
    });
  }

  const yeniDurum = bul("#yeni-durum");
  if (yeniDurum) {
    yeniDurum.addEventListener("change", () => {
      bul("#durum-notu").required = NOT_ZORUNLU.includes(yeniDurum.value);
    });
  }
}

/* Talebe yeni bir adım ekler ve "Geri Al" seçeneği sunar */
function islemUygula(durum, not, {
  degisiklik = {}, kim = HESAPLAR.yonetici.ad, baslik = `Talep durumu “${durum}” olarak güncellendi.`,
  metin = "Başvuran, yeni durumu “Taleplerim” listesinde görür."
} = {}) {
  const onceki = talepler;
  const kutu = bul("[data-islem-sonucu]");
  const goster = (ileti, secenek) => {
    talebiDoldur();
    iletiGoster(kutu, ileti, secenek);
    bul(".alert", kutu).focus();
  };

  talepleriKaydet(talepler.map((talep) => (talep.no !== acikTalepNo ? talep
    : { ...talep, ...degisiklik, gecmis: [...talep.gecmis, adim(durum, kim, simdi(), not)] })));
  goster(baslik, {
    metin,
    geriAl: () => {
      talepleriKaydet(onceki);
      goster("İşlem geri alındı.");
    }
  });
}

/* ==========================================================================
   10. Form doğrulama (WCAG 3.3.1, 3.3.3)
   Hata; metinle, alanın altında ve formun üstündeki özette gösterilir.
   ========================================================================== */
const EN_BUYUK_DOSYA = 10 * 1024 * 1024;
const DOSYA_TURLERI = ["jpg", "jpeg", "png", "pdf", "doc", "docx", "xls", "xlsx"];

/* Alanın görünen etiketi; onay kutusu ve seçenek grubunda <legend> */
function etiketMetni(alan) {
  const etiket = bul(`label[for="${alan.id}"]`) || bul("legend", alan.closest("fieldset"));
  return etiket.textContent.replace("*", "").replace("(isteğe bağlı)", "").trim();
}

/* Alanın hata iletisini döndürür; alan geçerliyse boş metin döner */
function hataBul(alan) {
  const deger = alan.value.trim();
  const etiket = etiketMetni(alan);

  if (alan.type === "radio") {
    const secili = bul(`input[name="${alan.name}"]:checked`, alan.form);
    return secili ? "" : `${etiket} için bir seçenek seçin.`;
  }
  if (alan.type === "checkbox") {
    return alan.required && !alan.checked ? "Devam etmek için onay kutusunu işaretleyin." : "";
  }
  if (alan.type === "file") {
    const dosya = alan.files[0];
    if (!dosya) return "";
    if (dosya.size > EN_BUYUK_DOSYA) return "Dosya 10 MB sınırını aşıyor. Daha küçük bir dosya seçin.";
    const uzanti = dosya.name.split(".").pop().toLowerCase();
    return DOSYA_TURLERI.includes(uzanti) ? "" : `Bu dosya türü desteklenmiyor. Şu türlerden birini seçin: ${DOSYA_TURLERI.join(", ")}.`;
  }

  if (!deger) {
    /* Tarayıcı, yarım bırakılan tarih ve saati boş değer olarak verir */
    if (alan.validity.badInput) return `${etiket} eksik yazıldı. Tamamlayın veya silin.`;
    if (!alan.required) return "";
    if (alan.tagName === "SELECT") return `${etiket} için listeden bir seçenek seçin.`;
    return `${etiket} alanını doldurun.`;
  }
  if ("username" in alan.dataset && !/^[a-z0-9._-]+$/i.test(deger)) {
    return "Kullanıcı adı yalnız harf, rakam, nokta, tire ve alt çizgi içerebilir; Türkçe karakter kullanılmaz (ör. elif.kaya).";
  }
  if (alan.type === "tel" && (!/^\+?[\d\s()-]+$/.test(deger) || deger.replace(/\D/g, "").length < 10)) {
    return `${etiket} en az 10 rakam içermeli (ör. 0555 000 00 00).`;
  }
  if (alan.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(deger)) {
    return `${etiket} “ad@alan.uzantı” biçiminde olmalı (ör. ad.soyad@kampus.edu.tr).`;
  }
  if (alan.type === "number" && (!Number.isInteger(Number(deger)) || Number(deger) < Number(alan.min) || Number(deger) > Number(alan.max))) {
    return `${etiket} ${alan.min} ile ${alan.max} arasında bir tam sayı olmalı.`;
  }
  if ("gecmis" in alan.dataset && deger > simdi().slice(0, 10)) {
    return `${etiket} bugünden sonra olamaz. Bugünün ya da geçmiş bir günün tarihini seçin.`;
  }
  if ("mac" in alan.dataset && !/^([\da-f]{2}[:-]){5}[\da-f]{2}$/i.test(deger)) {
    return `${etiket} ikişerli 6 gruptan oluşmalı (ör. 3C:52:82:4A:1F:90).`;
  }
  if (alan.minLength > 0 && deger.length < alan.minLength) {
    return `${etiket} en az ${alan.minLength} karakter olmalı.`;
  }
  return "";
}

/* Formdaki bütün hata iletilerini ve özeti kaldırır */
function hatalariTemizle(form) {
  hepsi('[aria-invalid="true"]', form).forEach((alan) => hataGoster(alan, ""));
  bul(".form-summary", form).hidden = true;
}

/* İletiyi alanın altına yazar ve alana bağlar: aria-invalid + aria-describedby */
function hataGoster(alan, ileti) {
  const kutu = alan.closest(".field");
  const grup = alan.type === "radio" ? hepsi(`input[name="${alan.name}"]`, alan.form) : [alan];
  const hataId = `${alan.type === "radio" ? alan.name : alan.id}-hata`;

  let hata = document.getElementById(hataId);
  if (!hata && !ileti) return;
  if (!hata) {
    hata = document.createElement("p");
    hata.className = "error";
    hata.id = hataId;
    kutu.append(hata);
  }
  /* "Hata:" sözcüğü ve simge sayesinde bilgi yalnız renge dayanmaz (WCAG 1.4.1) */
  hata.innerHTML = ileti ? `${simge("hata", "icon-sm")}<span></span>` : "";
  if (ileti) bul("span", hata).textContent = `Hata: ${ileti}`;
  kutu.classList.toggle("has-error", Boolean(ileti));

  grup.forEach((oge) => {
    const aciklamalar = (oge.getAttribute("aria-describedby") || "").split(" ").filter((id) => id && id !== hataId);
    if (ileti) {
      aciklamalar.push(hataId);
      oge.setAttribute("aria-invalid", "true");
    } else {
      oge.removeAttribute("aria-invalid");
    }
    if (aciklamalar.length) oge.setAttribute("aria-describedby", aciklamalar.join(" "));
    else oge.removeAttribute("aria-describedby");
  });
}

function alaniDenetle(alan) {
  const ileti = hataBul(alan);
  hataGoster(alan, ileti);
  return ileti;
}

/* Formun üstündeki özet: her madde ilgili alana götürür */
function ozetiGoster(ozet, hatalar) {
  ozet.innerHTML = `${simge("hata")}<div class="alert-body"><strong class="alert-title"></strong><ul></ul></div>`;
  bul(".alert-title", ozet).textContent = `${ozet.dataset.intro} (${hatalar.length} hata)`;
  hatalar.forEach(({ alan, ileti }) => {
    const baglanti = document.createElement("a");
    const etiket = etiketMetni(alan);
    baglanti.href = `#${alan.id}`;
    baglanti.textContent = ileti.startsWith(etiket) ? ileti : `${etiket}: ${ileti}`;
    baglanti.addEventListener("click", (olay) => {
      olay.preventDefault();
      alan.focus();
    });
    const madde = document.createElement("li");
    madde.append(baglanti);
    bul("ul", ozet).append(madde);
  });
  ozet.hidden = false;
  ozet.focus();
}

function formlariKur() {
  /* Doğrulama geçince her formun yapacağı iş */
  const GONDER = { giris: girisYap, talep: talebiOnayaSun, durum: durumGuncelle, yonlendir: talebiYonlendir };

  let basili = false;
  document.addEventListener("pointerdown", () => { basili = true; }, true);
  ["pointerup", "pointercancel"].forEach((tur) => document.addEventListener(tur, () => { basili = false; }, true));

  hepsi("form[data-form]").forEach((form) => {
    form.noValidate = true; /* tarayıcı balonları yerine kalıcı, erişilebilir iletiler */

    form.addEventListener("submit", (olay) => {
      olay.preventDefault();
      const denetlenenGruplar = new Set();
      const hatalar = [];
      hepsi("input, select, textarea", form).forEach((alan) => {
        if (alan.closest("[hidden]")) return; /* gizli kategori alanları */
        if (alan.type === "radio") {
          if (denetlenenGruplar.has(alan.name)) return;
          denetlenenGruplar.add(alan.name);
        }
        const ileti = alaniDenetle(alan);
        if (ileti) hatalar.push({ alan, ileti });
      });

      if (hatalar.length) {
        ozetiGoster(bul(".form-summary", form), hatalar);
        return;
      }
      bul(".form-summary", form).hidden = true;
      GONDER[form.dataset.form](form);
    });

    /* Hatalı alan düzeltilince ileti kalkar. Kişi o sırada başka bir yere basıyorsa
       tıklama bitene kadar beklenir; yoksa alanlar kayar ve tıklama boşa gider. */
    form.addEventListener("change", (olay) => {
      if (olay.target.getAttribute("aria-invalid") !== "true") return;
      const denetle = () => alaniDenetle(olay.target);
      if (basili) document.addEventListener("pointerup", () => setTimeout(denetle), { once: true });
      else denetle();
    });
  });
}

/* ==========================================================================
   11. Formların yaptığı işler
   ========================================================================== */
function girisYap(form) {
  const kullanici = bul("#kullanici-adi").value.trim().toLowerCase();
  const hesap = Object.hasOwn(HESAPLAR, kullanici) ? HESAPLAR[kullanici] : null;

  if (!hesap || hesap.sifre !== bul("#sifre").value) {
    const alan = bul("#sifre");
    const ileti = "Kullanıcı adı veya şifre hatalı. Bilgilerinizi denetleyip yeniden deneyin.";
    hataGoster(alan, ileti);
    ozetiGoster(bul(".form-summary", form), [{ alan, ileti }]);
    return;
  }
  depoyaYaz(OTURUM_ANAHTARI, kullanici);
  sonrakiSayfadaGoster(`Hoş geldiniz, ${hesap.ad}.`, "success", true);
  bul('[type="submit"]', form).textContent = "Oturum açılıyor…";
  sayfayaGec(hesap.sayfa);
}

/* Giriş yapan kişinin bildiğimiz bilgileri yeniden istenmez (WCAG 3.3.7) */
function kimligiDoldur() {
  const hesap = HESAPLAR[oturum()];
  if (!hesap || !bul("#ad-soyad")) return;
  bul("#ad-soyad").value = hesap.ad;
  bul("#unvan").value = hesap.gorev;
  bul("#telefon").value = hesap.telefon;
  bul("#eposta").value = hesap.eposta;
}

/* Bazı kategoriler kendine özgü alanlar açar: data-alanlar="kategori".
   "temel" alanlar, Bilgi İşlem Desteği dışındaki bütün kategorilerde görünür.
   Seçim yalnız alanları değiştirir, formu göndermez (WCAG 3.2.2). */
function kategoriyiKur() {
  const kategori = bul("#kategori");
  if (!kategori) return;
  const birim = bul("[data-sorumlu-birim]");
  const bosBirim = birim.textContent;
  const gorunurMu = (grup) => (grup === "temel" ? kategori.value !== "bilgi-islem" : grup === kategori.value);

  function alanlariGoster() {
    birim.textContent = kategori.value ? kategori.selectedOptions[0].dataset.birim : bosBirim;
    const degisen = hepsi("[data-alanlar]").filter((grup) => grup.hidden === gorunurMu(grup.dataset.alanlar));
    if (!degisen.length) return;
    degisen.forEach((grup) => { grup.hidden = !grup.hidden; });
    hatalariTemizle(kategori.form); /* gizlenen alanların hataları listede kalmaz */
    duyur("Form alanları seçtiğiniz kategoriye göre güncellendi.");
  }
  kategori.addEventListener("change", alanlariGoster);
  alanlariGoster(); /* tarayıcı geri gelince seçimi hatırlayabilir */
}

/* Seçilen kategorideki dolu alanları "etiket: değer" olarak toplar */
function bilgileriTopla() {
  const bilgiler = {};
  if (bul("#bina").value.trim()) bilgiler["Bina / Oda"] = bul("#bina").value.trim();
  hepsi("[data-alanlar]:not([hidden]) :is(input, select, textarea)").forEach((alan) => {
    if (alan.id === "konu" || (alan.type === "radio" && !alan.checked)) return;
    let deger = alan.value.trim();
    if (alan.type === "file") deger = alan.files[0] ? alan.files[0].name : "";
    if (alan.type === "checkbox") deger = "Onaylandı";
    if (alan.type === "date") deger = deger.split("-").reverse().join(".");
    if (deger) bilgiler[alan.id === "bi-kvkk" ? "KVKK onayı" : etiketMetni(alan)] = deger;
  });
  return bilgiler;
}

let duzenlenenNo = null; /* düzeltilip yeniden gönderilen talebin numarası */

function formdanTalep(form) {
  const secenek = bul("#kategori").selectedOptions[0];
  const ozel = secenek.value === "bilgi-islem";
  return {
    kullanici: oturum() === MISAFIR ? "" : oturum(), buTarayicidan: true,
    ad: bul("#ad-soyad").value.trim(), gorev: bul("#unvan").value.trim(),
    telefon: bul("#telefon").value.trim(), eposta: bul("#eposta").value.trim(),
    yanit: form.elements.yanit.value, oncelik: form.elements.oncelik.value,
    kategori: secenek.text, birim: secenek.dataset.birim,
    konu: ozel ? `Bilgi İşlem Desteği: ${bul("#bi-sorun").value}` : bul("#konu").value.trim(),
    bilgiler: bilgileriTopla(), alanlar: alanlariOku(form)
  };
}

/* Gönderimden önce bilgiler gözden geçirilir ve onaylanır (WCAG 3.3.4) */
function talebiOnayaSun(form) {
  const pencere = bul("#onay-penceresi");
  bul("[data-onay-bilgileri]", pencere).innerHTML = bilgiListesi(formdanTalep(form));
  pencere.showModal();
  pencere.scrollTop = 0;
  bul("#onay-penceresi-baslik").focus();
}

function onayiKur() {
  const pencere = bul("#onay-penceresi");
  if (!pencere) return;
  const form = bul('[data-form="talep"]');
  bul("[data-onay-don]", pencere).addEventListener("click", () => pencere.close());
  bul("[data-onayla]", pencere).addEventListener("click", () => {
    pencere.close();
    talebiKaydet(form);
  });
  bul("[data-duzenleme-iptal]").addEventListener("click", () => {
    formuSifirla(form);
    bul("#taleplerim-baslik").focus();
  });
}

function talebiKaydet(form) {
  const yeni = formdanTalep(form);
  const duzeltme = Boolean(duzenlenenNo);
  const no = duzenlenenNo || Math.max(...talepler.map((oge) => oge.no)) + 1;

  if (duzeltme) {
    const sonAdim = adim("Bekliyor", yeni.ad, simdi(), "Düzeltilerek yeniden gönderildi.");
    talepleriKaydet(talepler.map((talep) => (talep.no !== no ? talep : { ...talep, ...yeni, gecmis: [...talep.gecmis, sonAdim] })));
  } else {
    talepleriKaydet([{ no, ...yeni, gecmis: [adim("Bekliyor", yeni.ad, simdi())] }, ...talepler]);
    taslagiSil();
  }

  const kutu = bul("[data-talep-sonucu]");
  kutu.innerHTML =
    `<section class="result card" aria-labelledby="sonuc-baslik">
      <span class="result-icon">${simge("onay")}</span>
      <h2 id="sonuc-baslik" tabindex="-1">${duzeltme ? "Talebiniz yeniden gönderildi" : "Talebiniz alındı"}</h2>
      <p>Takip numaranız: <strong>#${no}</strong></p>
      <p>Talebiniz incelenmek üzere ilgili birime iletildi: ${guvenli(yeni.birim)}</p>
      <div class="cluster cluster-center">
        <a class="btn" href="#taleplerim-baslik">Taleplerime Git</a>
        <button type="button" class="btn btn-secondary" data-yeni-talep>${simge("arti")}Yeni Talep Oluştur</button>
      </div>
    </section>`;
  formuSifirla(form);
  form.hidden = true;
  /* Form gizlendiği için odak kaybolmasın: sonuç başlığına taşınır (WCAG 2.4.3) */
  bul("#sonuc-baslik").focus();

  bul("[data-yeni-talep]", kutu).addEventListener("click", () => {
    formuAc(form);
    bul("#kategori").focus();
  });
}

function formuAc(form) {
  bul("[data-talep-sonucu]").innerHTML = "";
  form.hidden = false;
}

function formuSifirla(form) {
  duzenlenenNo = null;
  form.reset();
  kimligiDoldur();
  hatalariTemizle(form);
  hepsi(".file-chip", form).forEach((dosya) => dosya.remove());
  bul("#kategori").dispatchEvent(new Event("change"));
  formBasliginiYaz(form);
  taslagiYukle(form); /* düzenlemeden önce yarım kalan form varsa geri gelir */
  sayaclariYaz(form);
}

function formBasliginiYaz(form) {
  bul("#form-baslik").textContent = duzenlenenNo ? `Talebi Düzenle · #${duzenlenenNo}` : "Yeni Talep";
  bul("[data-duzenleme-iptal]", form).hidden = !duzenlenenNo;
}

/* Düzeltme istenen talep, bilgileri yeniden yazdırmadan forma yüklenir (WCAG 3.3.7) */
function duzenlemeyiBaslat(no) {
  const form = bul('[data-form="talep"]');
  formuSifirla(form);
  duzenlenenNo = no;
  bul("#talep-penceresi").close();
  formuAc(form);
  alanlariYaz(form, talepBul(no).alanlar);
  bul("[data-taslak]").hidden = true;
  formBasliginiYaz(form);
  bul("#form-baslik").focus();
}

function durumGuncelle() {
  islemUygula(bul("#yeni-durum").value, bul("#durum-notu").value.trim());
}

function talebiYonlendir() {
  const birim = bul("#yeni-birim").value;
  const not = bul("#yonlendirme-notu").value.trim();
  islemUygula("Yönlendirildi", `${birim} birimine yönlendirildi.${not ? ` Not: ${not}` : ""}`, { degisiklik: { birim } });
}

/* ==========================================================================
   12. Form kolaylıkları: taslak, karakter sayacı, dosya seçimi
   ========================================================================== */
const TASLAK_ANAHTARI = "ktm.taslak";

/* Alan değerlerini { alan: değer } olarak okur; dosya ve onay kutusu saklanmaz */
function alanlariOku(form) {
  const degerler = {};
  hepsi("input, select, textarea", form).forEach((alan) => {
    if (alan.type === "file" || alan.type === "checkbox" || (alan.type === "radio" && !alan.checked)) return;
    if (alan.value) degerler[alan.name] = alan.value;
  });
  return degerler;
}

function alanlariYaz(form, degerler) {
  hepsi("input, select, textarea", form).forEach((alan) => {
    if (alan.type === "file" || alan.type === "checkbox" || !(alan.name in degerler)) return;
    if (alan.type === "radio") alan.checked = alan.value === degerler[alan.name];
    else alan.value = degerler[alan.name];
  });
  bul("#kategori").dispatchEvent(new Event("change"));
  sayaclariYaz(form);
}

function taslagiSil() {
  depoyaYaz(TASLAK_ANAHTARI, { ...depodanOku(TASLAK_ANAHTARI), [oturum()]: null });
}

function taslakNotu(metin) {
  bul("[data-taslak-metni]").textContent = metin;
  bul("[data-taslak]").hidden = !metin;
}

function taslagiYukle(form) {
  const taslak = (depodanOku(TASLAK_ANAHTARI) || {})[oturum()];
  taslakNotu(taslak ? `Taslağınız geri yüklendi (${taslak.saat}).` : "");
  if (taslak) alanlariYaz(form, taslak.alanlar);
}

/* Yarım kalan form, kişinin kendi oturumu için bu tarayıcıda saklanır */
function taslagiKur() {
  const form = bul('[data-form="talep"]');
  if (!form) return;
  let bekleyen;
  form.addEventListener("input", () => {
    if (duzenlenenNo) return;
    clearTimeout(bekleyen);
    bekleyen = setTimeout(() => {
      if (duzenlenenNo || form.hidden) return;
      const saat = simdi().slice(11);
      depoyaYaz(TASLAK_ANAHTARI, { ...depodanOku(TASLAK_ANAHTARI), [oturum()]: { alanlar: alanlariOku(form), saat } });
      taslakNotu(`Taslak kaydedildi (${saat}).`);
    }, 500);
  });

  bul("[data-taslak-sil]").addEventListener("click", () => {
    const onceki = alanlariOku(form);
    const kutu = bul("[data-sayfa-iletisi]");
    clearTimeout(bekleyen);
    taslagiSil();
    formuSifirla(form);
    iletiGoster(kutu, "Taslak silindi.", {
      geriAl: () => {
        alanlariYaz(form, onceki);
        form.dispatchEvent(new Event("input"));
        iletiGoster(kutu, "Taslak geri getirildi.");
        bul(".alert", kutu).focus();
      }
    });
    bul(".alert", kutu).focus();
  });
  taslagiYukle(form);
}

/* Karakter sayacı: yazarken görünür, sınıra yaklaşınca ekran okuyucuya duyurulur */
function sayaclariYaz(kapsam) {
  hepsi("[data-sayac]", kapsam).forEach((alan) => {
    bul(`#${alan.id}-sayac`).textContent = `${alan.value.length} / ${alan.maxLength}`;
  });
}

function sayaclariKur() {
  hepsi("[data-sayac]").forEach((alan) => {
    bul(`#${alan.id}-yardim`).insertAdjacentHTML("afterend", `<p class="help counter" id="${alan.id}-sayac"></p>`);
    alan.addEventListener("input", () => {
      sayaclariYaz(alan.parentElement);
      const kalan = alan.maxLength - alan.value.length;
      if (kalan === 20 || kalan === 0) duyur(`${kalan} karakter kaldı.`);
    });
  });
  sayaclariYaz(document);
}

/* Sürükleme isteğe bağlıdır; dosya, tıklayarak ya da klavyeyle de seçilir (WCAG 2.5.7) */
function dosyalariKur() {
  hepsi(".upload").forEach((kutu) => {
    const alan = bul('input[type="file"]', kutu);
    const sonuc = document.getElementById(kutu.dataset.output);

    ["dragenter", "dragover"].forEach((ad) => kutu.addEventListener(ad, () => kutu.classList.add("is-dragover")));
    ["dragleave", "drop"].forEach((ad) => kutu.addEventListener(ad, () => kutu.classList.remove("is-dragover")));

    alan.addEventListener("change", () => {
      sonuc.innerHTML = "";
      const dosya = alan.files[0];
      if (alaniDenetle(alan) || !dosya) return;

      const satir = document.createElement("div");
      satir.className = "file-chip";
      satir.innerHTML = `${simge("dosya")}<span></span><button type="button" class="btn btn-ghost btn-sm">${simge("kapat", "icon-sm")} Kaldır</button>`;
      bul("span", satir).textContent = `Seçildi: ${dosya.name} (${(dosya.size / 1024 / 1024).toFixed(2)} MB)`;
      bul("button", satir).addEventListener("click", () => {
        alan.value = "";
        satir.remove();
        duyur("Dosya kaldırıldı.");
        alan.focus();
      });
      sonuc.append(satir);
    });
  });
}

/* ==========================================================================
   Başlangıç: sayfa hazır olunca bölümler kurulur
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  if (!sayfaAcik) return; /* yönlendirme sürüyor */
  canliBolgeleriKur();
  tercihleriKur();
  menuyuKur();
  akordeonuKur();
  pencereleriKur();
  sifreyiKur();
  oturumuKur();
  listeleriKur();
  talepPenceresiniKur();
  formlariKur();
  kimligiDoldur();
  kategoriyiKur();
  sayaclariKur();
  taslagiKur();
  onayiKur();
  dosyalariKur();
});
