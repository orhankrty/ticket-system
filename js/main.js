/*
 * main.js · Ortak arayüz davranışları
 *
 * Bu projede sunucu, API veya veritabanı yoktur. Bu dosya yalnızca
 * tarayıcı içindeki etkileşimleri yönetir:
 *   1. Kenar menü çekmecesi (mobil)       7. Form doğrulama
 *   2. Kullanıcı menüsü                   8. Dosya seçimi denetimi
 *   3. Modal pencereler (<dialog>)        9. Liste filtreleme ve arama
 *   4. Akordeon (SSS)                    10. Kategoriye göre form alanları
 *   5. Sekmeler                          11. Erişilebilirlik ayarları
 *   6. Şifreyi göster/gizle              12. Bildirim mesajları (toast)
 *
 * Erişilebilirlik ilkeleri: klavye ile tam kullanım, odak yönetimi,
 * ARIA durumlarının (aria-expanded, aria-selected, aria-invalid) güncel tutulması,
 * durum değişikliklerinin canlı bölge ile duyurulması.
 */
(function () {
  "use strict";

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  /* ------------------------------------------------------------------
   * Canlı bölge: ekran okuyucuya kısa duyurular (WCAG 4.1.3)
   * ------------------------------------------------------------------ */
  var live = document.createElement("div");
  live.className = "sr-only";
  live.setAttribute("role", "status");
  live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);

  function announce(msg) {
    live.textContent = "";
    window.setTimeout(function () { live.textContent = msg; }, 60);
  }

  /* ------------------------------------------------------------------
   * 12. Bildirim mesajları (toast)
   *     Başarı: role="status"; hata: role="alert". Kendiliğinden kaybolmaz,
   *     "Kapat" düğmesi vardır (WCAG 2.2.1).
   * ------------------------------------------------------------------ */
  var toastRegion = null;

  function toast(message, type) {
    type = type || "success";
    if (!toastRegion) {
      toastRegion = document.createElement("div");
      toastRegion.className = "toast-region";
      document.body.appendChild(toastRegion);
    }
    var iconId = type === "error" ? "x-circle" : type === "warning" ? "alert" : type === "info" ? "info" : "check-circle";
    var el = document.createElement("div");
    el.className = "alert alert-" + type + " toast";
    el.setAttribute("role", type === "error" ? "alert" : "status");
    el.innerHTML =
      icon(iconId) +
      '<div class="alert-body"></div>' +
      '<button type="button" class="icon-btn" style="width:2rem;height:2rem;margin:-4px -8px -4px 0" aria-label="Bildirimi kapat">' +
      icon("x", "icon-sm") +
      "</button>";
    $(".alert-body", el).textContent = message;
    $("button", el).addEventListener("click", function () { el.remove(); });
    toastRegion.appendChild(el);
  }

  function icon(id, cls) {
    var paths = ICONS[id] || "";
    return '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + paths + "</svg>";
  }

  var ICONS = {
    "check-circle": '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M8 12l3 3 5-6"/>',
    "x-circle": '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M15 9l-6 6M9 9l6 6"/>',
    alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/><path d="M12 16v-4M12 8h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>',
    "eye-off": '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-1.67 2.68M6.61 6.61A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61M2 2l20 20"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Z"/><path d="M14 2v6h6"/>'
  };

  /* Yönlendirme sonrası mesaj: sayfa?mesaj=anahtar */
  var MESSAGES = {
    gonderildi: "Talebiniz başarıyla gönderildi.",
    guncellendi: "Talep güncellendi.",
    iptal: "Talep iptal edildi.",
    durum: "Durum güncellendi. Başvurana bildirim gönderildi.",
    yonlendirildi: "Talep yönlendirildi.",
    duzeltme: "Düzeltme isteği gönderildi.",
    silindi: "Talep kalıcı olarak silindi.",
    kaydedildi: "Değişiklikler kaydedildi.",
    kayit: "Hesabınız oluşturuldu. Şimdi giriş yapabilirsiniz.",
    kategori: "Kategori kaydedildi.",
    pasif: "Üye devre dışı bırakıldı.",
    aktif: "Üye yeniden aktifleştirildi.",
    cikis: "Oturumunuz kapatıldı.",
    sifre: "Bu adresle kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderildi."
  };

  (function showQueryMessage() {
    var key = new URLSearchParams(window.location.search).get("mesaj");
    if (key && MESSAGES[key]) {
      toast(MESSAGES[key], key === "silindi" || key === "cikis" || key === "sifre" ? "info" : "success");
    }
  })();

  /* ------------------------------------------------------------------
   * Odak tuzağı yardımcısı (çekmece için; <dialog> bunu kendisi yapar)
   * ------------------------------------------------------------------ */
  function trapFocus(container, e) {
    if (e.key !== "Tab") return;
    var items = $$(FOCUSABLE, container).filter(function (el) { return el.offsetParent !== null; });
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* ------------------------------------------------------------------
   * 1. Kenar menü çekmecesi (1024px altı)
   * ------------------------------------------------------------------ */
  var sidebar = $("#kenar-menu");
  var menuToggle = $(".menu-toggle");
  var scrim = null;

  function isDrawerMode() {
    return window.matchMedia("(max-width: 1023px)").matches;
  }

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add("is-open");
    sidebar.removeAttribute("inert");
    menuToggle.setAttribute("aria-expanded", "true");
    if (!scrim) {
      scrim = document.createElement("div");
      scrim.style.cssText = "position:fixed;inset:0;z-index:55;background:var(--overlay)";
      scrim.addEventListener("click", closeSidebar);
    }
    document.body.appendChild(scrim);
    document.body.style.overflow = "hidden";
    var first = $(FOCUSABLE, sidebar);
    if (first) first.focus();
  }

  function closeSidebar() {
    if (!sidebar || !sidebar.classList.contains("is-open")) return;
    sidebar.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    if (scrim) scrim.remove();
    document.body.style.overflow = "";
    syncSidebarInert();
    menuToggle.focus();
  }

  function syncSidebarInert() {
    if (!sidebar) return;
    if (isDrawerMode() && !sidebar.classList.contains("is-open")) {
      sidebar.setAttribute("inert", "");
    } else {
      sidebar.removeAttribute("inert");
    }
  }

  if (sidebar && menuToggle) {
    syncSidebarInert();
    window.addEventListener("resize", syncSidebarInert);
    menuToggle.addEventListener("click", function () {
      if (sidebar.classList.contains("is-open")) closeSidebar();
      else openSidebar();
    });
    $$(".sidebar-close", sidebar).forEach(function (b) { b.addEventListener("click", closeSidebar); });
    sidebar.addEventListener("keydown", function (e) {
      if (!sidebar.classList.contains("is-open")) return;
      if (e.key === "Escape") closeSidebar();
      trapFocus(sidebar, e);
    });
  }

  /* ------------------------------------------------------------------
   * 1b. Herkese açık sayfalarda üst menü (960px altı aç/kapa)
   * Menü her sayfada aynı yerdedir; dar ekranda "Menü" düğmesi açar,
   * Esc veya düğme kapatır ve odak düğmeye döner (WCAG 2.1.1, 3.2.3).
   * ------------------------------------------------------------------ */
  var navToggle = $("[data-nav-toggle]");
  var siteMenu = $("#site-menu");

  function setNavOpen(open, returnFocus) {
    if (!navToggle || !siteMenu) return;
    navToggle.setAttribute("aria-expanded", String(open));
    siteMenu.classList.toggle("is-open", open);
    var label = $("[data-nav-toggle-label]", navToggle);
    if (label) label.textContent = open ? "Kapat" : "Menü";
    if (!open && returnFocus) navToggle.focus();
  }

  if (navToggle && siteMenu) {
    navToggle.addEventListener("click", function () {
      setNavOpen(navToggle.getAttribute("aria-expanded") !== "true", false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") setNavOpen(false, true);
    });
    document.addEventListener("click", function (e) {
      if (navToggle.getAttribute("aria-expanded") === "true" && !e.target.closest(".site-header")) setNavOpen(false, false);
    });
    window.matchMedia("(min-width: 960px)").addEventListener("change", function (mq) {
      if (mq.matches) setNavOpen(false, false);
    });
  }

  /* ------------------------------------------------------------------
   * 2. Açılır menüler (kullanıcı menüsü)
   * ------------------------------------------------------------------ */
  $$("[data-menu-toggle]").forEach(function (btn) {
    var menu = document.getElementById(btn.getAttribute("aria-controls"));
    if (!menu) return;

    function close(returnFocus) {
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      if (returnFocus) btn.focus();
    }

    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      if (open) {
        close(false);
      } else {
        menu.hidden = false;
        btn.setAttribute("aria-expanded", "true");
      }
    });

    menu.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close(true);
    });
    btn.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close(false);
    });

    document.addEventListener("click", function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) close(false);
    });
    menu.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btn) close(false);
    });
  });

  /* ------------------------------------------------------------------
   * 3. Modal pencereler: <dialog> öğesi odak tuzağını ve Esc ile kapanmayı
   *    tarayıcı düzeyinde sağlar; kapanınca odak tetikleyiciye döner.
   * ------------------------------------------------------------------ */
  var lastTrigger = null;

  $$("[data-dialog-open]").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      var dlg = document.getElementById(btn.getAttribute("data-dialog-open"));
      if (!dlg || typeof dlg.showModal !== "function") return;
      e.preventDefault();
      lastTrigger = btn;
      closeSidebar();
      dlg.showModal();
      var autofocus = $("[autofocus]", dlg) || $(FOCUSABLE, dlg);
      if (autofocus) autofocus.focus();
    });
  });

  $$("dialog").forEach(function (dlg) {
    dlg.addEventListener("close", function () {
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
    });
    /* Arka plana tıklayınca kapat */
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg) dlg.close();
    });
    $$("[data-dialog-close]", dlg).forEach(function (b) {
      b.addEventListener("click", function () { dlg.close(); });
    });
  });

  /* ------------------------------------------------------------------
   * 4. Akordeon
   * ------------------------------------------------------------------ */
  $$(".accordion-trigger").forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute("aria-controls"));
    if (!panel) return;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });
  });

  /* ------------------------------------------------------------------
   * 5. Sekmeler (WAI-ARIA APG "Tabs" deseni, otomatik etkinleştirme)
   * ------------------------------------------------------------------ */
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      list.dispatchEvent(new CustomEvent("tabchange", { detail: tab }));
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    });
  });

  /* ------------------------------------------------------------------
   * 6. Şifreyi göster / gizle
   * ------------------------------------------------------------------ */
  $$("[data-password-toggle]").forEach(function (btn) {
    var input = document.getElementById(btn.getAttribute("aria-controls"));
    if (!input) return;
    btn.addEventListener("click", function () {
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.setAttribute("aria-label", show ? "Şifreyi gizle" : "Şifreyi göster");
      btn.innerHTML = icon(show ? "eye-off" : "eye");
    });
  });

  /* ------------------------------------------------------------------
   * 7. Form doğrulama (WCAG 3.3.1, 3.3.3)
   *    - Hatalı alan: aria-invalid="true" + aria-describedby ile hata metni
   *    - Formun üstünde hata özeti (role="alert"), maddeler alana bağlantı
   *    - Gönderimde odak özete taşınır
   *    - Geçerli form: data-success adresine gider (veri gönderilmez)
   * ------------------------------------------------------------------ */
  var MAX_FILE = 10 * 1024 * 1024;
  var ALLOWED_EXT = ["jpg", "jpeg", "png", "pdf", "doc", "docx", "xls", "xlsx"];

  function fieldLabel(input) {
    var lab = input.id ? $('label[for="' + input.id + '"]') : null;
    if (!lab) {
      var fs = input.closest("fieldset");
      lab = fs ? $("legend", fs) : null;
    }
    return lab ? lab.textContent.replace("*", "").replace("(isteğe bağlı)", "").trim() : input.name;
  }

  /* "En az bir tanesi seçilmeli" onay kutusu grubu: <fieldset data-require-one id="..."> */
  function validateGroup(grp) {
    var boxes = $$('input[type="checkbox"]', grp);
    var msg = boxes.some(function (b) { return b.checked; }) ? "" :
      (grp.getAttribute("data-msg-required") || "En az bir seçenek belirleyin.");
    var errId = grp.id + "-hata";
    var err = document.getElementById(errId);
    if (!err) {
      err = document.createElement("p");
      err.className = "error";
      err.id = errId;
      grp.appendChild(err);
    }
    boxes.forEach(function (b) {
      var desc = (b.getAttribute("aria-describedby") || "").split(" ").filter(function (d) { return d && d !== errId; });
      if (msg) { b.setAttribute("aria-invalid", "true"); desc.push(errId); } else { b.removeAttribute("aria-invalid"); }
      if (desc.length) b.setAttribute("aria-describedby", desc.join(" ")); else b.removeAttribute("aria-describedby");
    });
    grp.classList.toggle("has-error", !!msg);
    err.innerHTML = msg ? icon("x-circle", "icon-sm") + "<span></span>" : "";
    if (msg) $("span", err).textContent = msg;
    return msg;
  }

  /* Boş zorunlu alan iletisi: ne yapılacağını söyler, varsa örneği ekler (WCAG 3.3.3) */
  function requiredMessage(input) {
    var label = fieldLabel(input);
    if (input.tagName === "SELECT") return label + " için listeden bir seçenek seçin.";
    if (input.type === "password") return label + " alanına şifrenizi girin.";
    var ph = input.getAttribute("placeholder") || "";
    return label + " alanını doldurun." + (/^Örn/.test(ph) ? " " + ph : "");
  }

  function validateInput(input) {
    var grp = input.type === "checkbox" && input.closest("[data-require-one]");
    if (grp) return validateGroup(grp);
    var v = (input.value || "").trim();
    var msg = "";

    if (input.type === "checkbox" && input.required && !input.checked) {
      msg = input.getAttribute("data-msg-required") || "Devam etmek için bu kutuyu işaretleyin.";
    } else if (input.type === "radio") {
      var group = $$('input[name="' + input.name + '"]', input.form);
      if (input.required && !group.some(function (r) { return r.checked; })) {
        msg = "Lütfen bir seçenek belirleyin.";
      }
    } else if (input.type === "file") {
      var f = input.files && input.files[0];
      if (input.required && !f) msg = "Lütfen bir dosya seçin.";
      else if (f && f.size > MAX_FILE) msg = "Dosya boyutu 10MB sınırını aşıyor.";
      else if (f && ALLOWED_EXT.indexOf(f.name.split(".").pop().toLowerCase()) === -1) {
        msg = "Bu dosya türü desteklenmiyor. İzin verilenler: " + ALLOWED_EXT.join(", ") + ".";
      }
    } else if (input.required && !v) {
      msg = input.getAttribute("data-msg-required") || requiredMessage(input);
    } else if (v && input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      msg = "Geçerli bir e-posta adresi girin (ör. ad.soyad@kampus.edu.tr).";
    } else if (v && input.hasAttribute("data-uni-email") && !/@(ogr\.)?kampus\.edu\.tr$/i.test(v)) {
      msg = "Üniversite e-posta adresinizi girin (@kampus.edu.tr).";
    } else if (v && input.hasAttribute("data-username") && !/^[a-z0-9._-]+$/i.test(v)) {
      msg = "Kullanıcı adı yalnız harf, rakam, nokta, tire ve alt çizgi içerebilir (ör. elif.kaya).";
    } else if (v && input.type === "tel" && !/^\+?[0-9\s()-]{10,}$/.test(v)) {
      msg = input.getAttribute("data-msg-pattern") || "Geçersiz veya eksik numara formatı";
    } else if (v && input.minLength > 0 && v.length < input.minLength) {
      msg = "En az " + input.minLength + " karakter girin.";
    } else if (v && input.hasAttribute("data-match")) {
      var other = document.getElementById(input.getAttribute("data-match"));
      if (other && other.value !== input.value) msg = "Şifreler birbiriyle eşleşmiyor.";
    }

    setFieldError(input, msg);
    return msg;
  }

  function setFieldError(input, msg) {
    var field = input.closest(".field") || input.closest("fieldset");
    var errId = (input.id || input.name) + "-hata";
    var err = document.getElementById(errId);
    if (!err && field) {
      err = document.createElement("p");
      err.className = "error";
      err.id = errId;
      field.appendChild(err);
    }
    var targets = input.type === "radio" ? $$('input[name="' + input.name + '"]', input.form) : [input];
    targets.forEach(function (t) {
      var desc = (t.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      if (msg) {
        t.setAttribute("aria-invalid", "true");
        if (desc.indexOf(errId) === -1) desc.push(errId);
      } else {
        t.removeAttribute("aria-invalid");
        desc = desc.filter(function (d) { return d !== errId; });
      }
      if (desc.length) t.setAttribute("aria-describedby", desc.join(" "));
      else t.removeAttribute("aria-describedby");
    });
    if (field) field.classList.toggle("has-error", !!msg);
    if (err) {
      err.innerHTML = msg ? icon("x-circle", "icon-sm") + "<span></span>" : "";
      /* Hata yalnız renkle değil, "Hata:" öneki, simge ve metinle bildirilir (WCAG 1.4.1, 3.3.1) */
      if (msg) $("span", err).textContent = "Hata: " + msg;
    }
  }

  $$("form[data-validate]").forEach(function (form) {
    form.setAttribute("novalidate", "");
    var summary = $(".form-summary", form);

    function fields() {
      return $$("input, select, textarea", form).filter(function (el) {
        return !el.disabled && el.type !== "hidden" && el.type !== "submit" && !el.closest("[hidden]");
      });
    }

    /* Alan terk edilince yalnız daha önce hata gösterilmişse yeniden denetle */
    form.addEventListener("focusout", function (e) {
      var el = e.target;
      if (el.matches("input, select, textarea") && el.getAttribute("aria-invalid") === "true") validateInput(el);
    });
    form.addEventListener("change", function (e) {
      var el = e.target;
      if (el.getAttribute("aria-invalid") === "true" || el.type === "radio" || el.type === "checkbox") {
        if (el.closest(".field.has-error, fieldset .error:not(:empty)") || el.getAttribute("aria-invalid") === "true") validateInput(el);
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var errors = [];
      var seenRadio = {};
      fields().forEach(function (el) {
        var grp = el.type === "checkbox" && el.closest("[data-require-one]");
        var key = grp ? "grp:" + grp.id : (el.type === "radio" ? el.name : "");
        if (key) {
          if (seenRadio[key]) return;
          seenRadio[key] = true;
        }
        var msg = validateInput(el);
        if (msg) errors.push({ el: el, msg: msg });
      });

      if (errors.length) {
        if (summary) {
          var intro = summary.getAttribute("data-intro") || "Form gönderilemedi. Lütfen aşağıdaki alanları kontrol edin.";
          summary.hidden = false;
          summary.innerHTML =
            icon("x-circle") +
            '<div class="alert-body"><strong class="alert-title"></strong><ul></ul></div>';
          $(".alert-title", summary).textContent = intro + " (" + errors.length + " hata)";
          var ul = $("ul", summary);
          errors.forEach(function (er) {
            var li = document.createElement("li");
            var a = document.createElement("a");
            a.href = "#" + er.el.id;
            var lbl = fieldLabel(er.el);
            a.textContent = er.msg.indexOf(lbl) === 0 ? er.msg : lbl + ": " + er.msg;
            a.addEventListener("click", function (ev) {
              ev.preventDefault();
              er.el.focus();
            });
            li.appendChild(a);
            ul.appendChild(li);
          });
          summary.setAttribute("tabindex", "-1");
          summary.focus();
        } else {
          errors[0].el.focus();
        }
        return;
      }

      if (summary) summary.hidden = true;
      /* Birden çok gönder düğmesi olabilir (ör. "Önizle" ve "Talebi Gönder"):
         basılan düğmenin data-success değeri öncelikli */
      var btn = e.submitter && e.submitter.type === "submit" ? e.submitter : $('[type="submit"]', form);
      var target = (btn && btn.getAttribute("data-success")) || form.getAttribute("data-success");
      /* Giriş ekranı: yönetici hesabı örneği yönetici paneline gider
         (gerçek sistemde rol sunucudan gelir; burada yalnız gösterim amaçlıdır) */
      var adminField = $("[data-admin-match]", form);
      if (adminField && new RegExp(adminField.getAttribute("data-admin-match"), "i").test(adminField.value)) {
        target = form.getAttribute("data-success-admin") || target;
      }
      if (btn) {
        btn.classList.add("is-loading");
        btn.setAttribute("aria-disabled", "true");
        var busy = btn.getAttribute("data-busy");
        if (busy) btn.lastChild.textContent = " " + busy;
      }
      /* Kısa gecikme yalnızca görsel geri bildirim içindir; veri gönderilmez. */
      window.setTimeout(function () {
        if (target) {
          window.location.href = target;
        } else {
          if (btn) {
            btn.classList.remove("is-loading");
            btn.removeAttribute("aria-disabled");
          }
          toast(form.getAttribute("data-toast") || MESSAGES.kaydedildi);
          var dlg = form.closest("dialog");
          if (dlg) dlg.close();
        }
      }, 500);
    });
  });

  /* ------------------------------------------------------------------
   * 8. Dosya seçimi: boyut/uzantı denetimi, sürükle-bırak görünümü
   *    Sürükleme yalnız kolaylıktır; "bilgisayardan seç" her zaman vardır (WCAG 2.5.7).
   * ------------------------------------------------------------------ */
  $$(".upload").forEach(function (box) {
    var input = $('input[type="file"]', box);
    var out = document.getElementById(box.getAttribute("data-output"));
    if (!input) return;

    ["dragenter", "dragover"].forEach(function (ev) {
      box.addEventListener(ev, function () { box.classList.add("is-dragover"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      box.addEventListener(ev, function () { box.classList.remove("is-dragover"); });
    });

    input.addEventListener("change", function () {
      var msg = validateInput(input);
      box.classList.toggle("has-error", !!msg);
      if (!out) return;
      out.innerHTML = "";
      var f = input.files && input.files[0];
      if (f && !msg) {
        var chip = document.createElement("div");
        chip.className = "file-chip";
        chip.innerHTML = icon("file") + "<span></span>" +
          '<button type="button" class="btn btn-ghost btn-sm">' + icon("x", "icon-sm") + " Kaldır</button>";
        $("span", chip).textContent = "Yüklendi: " + f.name + " (" + (f.size / 1024 / 1024).toFixed(2) + " MB)";
        $("button", chip).addEventListener("click", function () {
          input.value = "";
          out.innerHTML = "";
          announce("Dosya kaldırıldı.");
          input.focus();
        });
        out.appendChild(chip);
        announce("Dosya seçildi: " + f.name);
      }
    });
  });

  /* ------------------------------------------------------------------
   * 9. Liste filtreleme ve arama (sayfadaki satırlar üzerinde)
   *    <div data-filter-scope> içinde:
   *      [data-filter="status"] seçim kutusu, [data-filter="text"] arama,
   *      [data-filter="category"], [data-filter="role"]
   *      [data-filter-item] satırlar (data-status, data-category, data-role)
   *      [data-filter-empty] boş durum, [data-filter-count] sayaç
   * ------------------------------------------------------------------ */
  $$("[data-filter-scope]").forEach(function (scope) {
    var controls = $$("[data-filter]", scope);
    var items = $$("[data-filter-item]", scope);
    var empty = $("[data-filter-empty]", scope);
    var count = $("[data-filter-count]", scope);
    var reset = $("[data-filter-reset]", scope);
    var timer = null;

    function norm(s) {
      return (s || "").toLocaleLowerCase("tr-TR");
    }

    function apply(announceResult) {
      var shown = 0;
      items.forEach(function (it) {
        var ok = controls.every(function (c) {
          var key = c.getAttribute("data-filter");
          var val = c.getAttribute("aria-pressed") !== null
            ? (c.getAttribute("aria-pressed") === "true" ? c.value : null)
            : c.value;
          if (val === null) return true;
          if (key === "text") return !val || norm(it.textContent).indexOf(norm(val.trim())) !== -1;
          if (!val || val === "all") return true;
          return (it.getAttribute("data-" + key) || "").split(" ").indexOf(val) !== -1;
        });
        it.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
      if (count) count.textContent = String(shown);
      if (announceResult) announce(shown ? shown + " kayıt listeleniyor." : "Bu filtrelere uygun kayıt bulunamadı.");
    }

    controls.forEach(function (c) {
      if (c.tagName === "BUTTON") {
        c.addEventListener("click", function () {
          controls.forEach(function (o) {
            if (o.tagName === "BUTTON" && o.getAttribute("data-filter") === c.getAttribute("data-filter")) {
              o.setAttribute("aria-pressed", String(o === c));
            }
          });
          apply(true);
        });
      } else {
        c.addEventListener(c.tagName === "SELECT" ? "change" : "input", function () {
          window.clearTimeout(timer);
          timer = window.setTimeout(function () { apply(true); }, c.tagName === "SELECT" ? 0 : 300);
        });
      }
    });

    if (reset) {
      reset.addEventListener("click", function () {
        controls.forEach(function (c) {
          if (c.tagName === "SELECT") c.selectedIndex = 0;
          else if (c.tagName === "INPUT") c.value = "";
        });
        apply(true);
      });
    }

    var form = controls.length && controls[0].form;
    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); apply(true); });
    apply(false);
  });

  /* ------------------------------------------------------------------
   * 10. Kategoriye göre form alanları
   *     <select data-switch="grup-adi"> değeri, [data-switch-group="grup-adi"]
   *     içindeki [data-when="deger"] bölümlerini gösterir.
   * ------------------------------------------------------------------ */
  $$("select[data-switch]").forEach(function (sel) {
    var name = sel.getAttribute("data-switch");
    var sections = $$('[data-switch-group="' + name + '"] [data-when]');
    function apply(doAnnounce) {
      var shownLabel = "";
      sections.forEach(function (s) {
        var on = s.getAttribute("data-when").split(" ").indexOf(sel.value || "-") !== -1;
        s.hidden = !on;
        if (on && s.getAttribute("data-label")) shownLabel = s.getAttribute("data-label");
      });
      if (doAnnounce && shownLabel) announce(shownLabel);
    }
    sel.addEventListener("change", function () { apply(true); });
    apply(false);
  });

  /* ------------------------------------------------------------------
   * 11. Erişilebilirlik ayarları (localStorage "ktm.a11y")
   * ------------------------------------------------------------------ */
  var A11Y_KEY = "ktm.a11y";
  var ATTR = {
    theme: "data-theme",
    textSize: "data-text-size",
    spacing: "data-spacing",
    motion: "data-motion",
    focus: "data-focus",
    links: "data-links",
    font: "data-font",
    shortcuts: "data-shortcuts"
  };
  var DEFAULTS = { theme: "", textSize: "100", spacing: "normal", motion: "normal", focus: "normal", links: "normal", font: "normal", shortcuts: "on" };
  var LABELS = {
    theme: { light: "Açık tema", dark: "Koyu tema", contrast: "Yüksek kontrast teması", "": "Sistem teması" },
    textSize: { "100": "Yazı boyutu %100", "125": "Yazı boyutu %125", "150": "Yazı boyutu %150", "200": "Yazı boyutu %200" }
  };

  function readPrefs() {
    try {
      return JSON.parse(localStorage.getItem(A11Y_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function writePrefs(p) {
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(p));
    } catch (e) {
      /* Gizli gezinti vb. durumlarda tercih yalnız bu oturumda geçerli kalır */
    }
  }

  function applyPrefs(p) {
    var root = document.documentElement;
    Object.keys(ATTR).forEach(function (k) {
      var v = p[k];
      if (v && v !== DEFAULTS[k]) root.setAttribute(ATTR[k], v);
      else root.removeAttribute(ATTR[k]);
    });
    syncThemeToggles(p);
  }

  function syncForm(p) {
    $$("[data-pref]").forEach(function (input) {
      var key = input.getAttribute("data-pref");
      var cur = p[key] || DEFAULTS[key];
      input.checked = input.value === cur;
    });
  }

  function syncThemeToggles(p) {
    var dark = p.theme === "dark" || (!p.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    $$("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(dark));
    });
  }

  var prefs = readPrefs();
  syncForm(prefs);
  syncThemeToggles(prefs);

  $$("[data-pref]").forEach(function (input) {
    input.addEventListener("change", function () {
      var key = input.getAttribute("data-pref");
      var on = input.type !== "checkbox" || input.checked;
      prefs[key] = on ? input.value : DEFAULTS[key];
      writePrefs(prefs);
      applyPrefs(prefs);
      var lbl = (LABELS[key] && LABELS[key][input.value]) || input.closest("label").textContent.trim();
      announce(lbl + (input.type === "checkbox" ? (on ? " açıldı." : " kapatıldı.") : " uygulandı."));
    });
  });

  $$("[data-pref-reset]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      prefs = {};
      writePrefs(prefs);
      applyPrefs(prefs);
      syncForm(prefs);
      announce("Erişilebilirlik ayarları varsayılana döndü.");
    });
  });

  /* Üst çubuktaki hızlı tema düğmesi: açık ↔ koyu */
  $$("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var dark = btn.getAttribute("aria-pressed") === "true";
      prefs.theme = dark ? "light" : "dark";
      writePrefs(prefs);
      applyPrefs(prefs);
      syncForm(prefs);
      announce(dark ? "Açık tema uygulandı." : "Koyu tema uygulandı.");
    });
  });

  /* ------------------------------------------------------------------
   * "/" kısayolu: aramaya odaklan (yalnız metin alanında değilken; WCAG 2.1.4)
   * ------------------------------------------------------------------ */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.documentElement.getAttribute("data-shortcuts") === "off") return;
    var t = e.target;
    if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
    var s = $("#ust-arama");
    if (s && s.offsetParent !== null) {
      e.preventDefault();
      s.focus();
    }
  });

  /* Sayfa içi işlem düğmeleri için örnek geri bildirim: data-toast */
  $$("button[data-toast]:not([type='submit'])").forEach(function (b) {
    b.addEventListener("click", function () {
      toast(b.getAttribute("data-toast"), b.getAttribute("data-toast-type") || "success");
      var dlg = b.closest("dialog");
      if (dlg) dlg.close();
    });
  });

  /* Satır içi seçim değişikliği için örnek geri bildirim (ör. üye rolü) */
  $$("select[data-toast-change]").forEach(function (sel) {
    sel.addEventListener("change", function () {
      toast(sel.getAttribute("data-toast-change").replace("{deger}", sel.options[sel.selectedIndex].text));
    });
  });

  /* Kategori form şeması düzenleyicisi: alan ekle / kaldır
     [data-schema-add] düğmesi <template data-schema-template> içeriğini
     [data-schema-list] listesinin sonuna ekler. */
  $$("[data-schema-editor]").forEach(function (ed) {
    var list = $("[data-schema-list]", ed);
    var tpl = $("template[data-schema-template]", ed);
    var empty = $("[data-schema-empty]", ed);
    var counter = 0;
    function sync() {
      var n = $$(".schema-field", list).length;
      if (empty) empty.hidden = n > 0;
      $$(".schema-field", list).forEach(function (f, i) {
        var t = $(".schema-index", f);
        if (t) t.textContent = String(i + 1);
      });
    }
    function bindRemove(f) {
      var b = $("[data-schema-remove]", f);
      if (!b) return;
      b.addEventListener("click", function () {
        var name = ($("input[type=text]", f) || {}).value || "Alan";
        var next = f.nextElementSibling || f.previousElementSibling;
        f.remove();
        sync();
        announce(name + " kaldırıldı.");
        var target = next ? $("input, select, button", next) : $("[data-schema-add]", ed);
        if (target) target.focus();
      });
    }
    $$(".schema-field", list).forEach(bindRemove);
    /* Seçenekler kutusu yalnız "Açılır Seçim" ve "Tekil Seçim" tiplerinde gösterilir */
    list.addEventListener("change", function (e) {
      if (e.target.tagName !== "SELECT") return;
      var opts = $(".schema-options", e.target.closest(".schema-field"));
      if (opts) opts.hidden = !/Seçim/.test(e.target.value);
    });
    var add = $("[data-schema-add]", ed);
    if (add && tpl) {
      add.addEventListener("click", function () {
        counter++;
        var uid = "yeni-" + Date.now() + "-" + counter;
        var frag = tpl.content.cloneNode(true);
        $$("[id]", frag).forEach(function (el) { el.id = el.id.replace("__ID__", uid); });
        $$("[for]", frag).forEach(function (el) { el.setAttribute("for", el.getAttribute("for").replace("__ID__", uid)); });
        $$("[aria-describedby]", frag).forEach(function (el) { el.setAttribute("aria-describedby", el.getAttribute("aria-describedby").replace(/__ID__/g, uid)); });
        var f = $(".schema-field", frag);
        list.appendChild(frag);
        bindRemove(f);
        sync();
        var first = $("input", f);
        if (first) first.focus();
        announce("Yeni alan eklendi.");
      });
    }
    sync();
  });

  /* ------------------------------------------------------------------
   * Açılış ekranı (preloader): sayfa açılışından itibaren 2,4 sn görünür,
   * 0,3 sn'de solar (toplam 2,7 sn). Herhangi bir tuş veya tıklama atlar.
   * Oturum başına bir kez gösterilir (sessionStorage "ktm.preloaded").
   * ------------------------------------------------------------------ */
  (function preloader() {
    var root = document.documentElement;
    var el = document.getElementById("preloader");
    if (!el) return;
    if (!root.classList.contains("is-preloading")) { el.parentNode.removeChild(el); return; }
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      try { sessionStorage.setItem("ktm.preloaded", "1"); } catch (e) { /* yok say */ }
      el.classList.add("is-leaving");
      window.setTimeout(function () {
        root.classList.remove("is-preloading");
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 300);
    }
    var elapsed = window.performance && performance.now ? performance.now() : 0;
    window.setTimeout(finish, Math.max(0, 2400 - elapsed));
    document.addEventListener("keydown", finish, { once: true });
    el.addEventListener("click", finish);
  })();

  /* Yazdır düğmesi: [data-print] (talep detayında baskı görünümü) */
  $$("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });

  /* Alt + 1: içeriğe atla (Erişilebilirlik beyanındaki kısayol) */
  document.addEventListener("keydown", function (e) {
    if (e.altKey && e.key === "1") {
      var main = document.getElementById("icerik");
      if (main) {
        e.preventDefault();
        main.setAttribute("tabindex", "-1");
        main.focus();
      }
    }
  });

  /* Adres satırındaki değerle alan doldurma: ?kategori=..., ?q=...
     <select data-query="kategori">, <input data-query="q"> */
  (function () {
    var params = new URLSearchParams(window.location.search);
    $$("[data-query]").forEach(function (el) {
      var v = params.get(el.getAttribute("data-query"));
      if (v === null) return;
      if (el.tagName === "SELECT" && !$$("option", el).some(function (o) { return o.value === v; })) return;
      el.value = v;
      el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
    });
  })();

  window.SAMU = { toast: toast, announce: announce };
})();
