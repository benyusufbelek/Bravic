import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

(() => {
  "use strict";
  const SUPABASE_URL = "https://xtgnirltspccqyqylfco.supabase.co";
  // Publishable key is designed for browser use. Never put a service_role/secret key here.
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_EMdWOB07xK46CZ8QHjqdFg_Qb3tro9V";
  const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

  const searchInput = document.getElementById("searchInput");
  const feed = document.getElementById("feed");
  const sortSelect = document.getElementById("sortSelect");
  const modal = document.getElementById("modal");
  const modalTitle = document.getElementById("modalTitle");
  const modalText = document.getElementById("modalText");
  const modalExtra = document.getElementById("modalExtra");
  const toast = document.getElementById("toast");
  const cards = [...document.querySelectorAll(".topic-card")];
  let toastTimer;
  let currentSession = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
  }
  function openModal(title, message = "", extra = "") {
    modalTitle.textContent = title;
    modalText.textContent = message;
    modalExtra.innerHTML = extra;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-close").focus();
  }
  function closeModal() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function authForm(mode) {
    const signup = mode === "signup";
    return `<form id="authForm" class="auth-form">
      ${signup ? '<label>Rumuz<input name="handle" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_]+" autocomplete="username" placeholder="ornek_rumuz"></label>' : ''}
      <label>E-posta<input name="email" type="email" required autocomplete="email" placeholder="ornek@eposta.com"></label>
      <label>Şifre<input name="password" type="password" required minlength="8" autocomplete="${signup ? 'new-password' : 'current-password'}" placeholder="En az 8 karakter"></label>
      <button class="btn btn-primary modal-action" type="submit">${signup ? 'Ücretsiz hesap oluştur' : 'Giriş yap'}</button>
      <p class="auth-switch">${signup ? 'Zaten hesabın var mı?' : 'Henüz hesabın yok mu?'} <button type="button" class="text-button" id="switchAuth">${signup ? 'Giriş yap' : 'Üye ol'}</button></p>
      <p class="auth-note">${signup ? 'Kayıt sonrası e-posta doğrulaması istenebilir.' : 'Hesabınla güvenli şekilde giriş yaparsın.'}</p>
    </form>`;
  }
  function showAuth(mode) {
    const signup = mode === "signup";
    openModal(signup ? "BRAVIC'e katıl" : "Yeniden merhaba", signup ? "Rumuzunu belirle ve ücretsiz hesabını oluştur." : "Hesabına giriş yap.", authForm(mode));
    const form = document.getElementById("authForm");
    document.getElementById("switchAuth").addEventListener("click", () => showAuth(signup ? "login" : "signup"));
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      const data = new FormData(form);
      const email = String(data.get("email")).trim();
      const password = String(data.get("password"));
      submit.disabled = true;
      submit.textContent = "İşleniyor…";
      let result;
      try {
        if (signup) {
          const handle = String(data.get("handle")).trim();
          result = await supabase.auth.signUp({
            email, password,
            options: { data: { handle, display_name: handle } }
          });
        } else {
          result = await supabase.auth.signInWithPassword({ email, password });
        }
        if (result.error) throw result.error;
        if (signup && result.data.user && !result.data.session) {
          openModal("E-postanı doğrula", "Kayıt isteğin alındı. E-posta adresine gönderilen doğrulama bağlantısını açtıktan sonra giriş yapabilirsin.", '<button class="btn btn-primary modal-action" id="goLogin">Giriş ekranına dön</button>');
          document.getElementById("goLogin").addEventListener("click", () => showAuth("login"));
        } else {
          currentSession = result.data.session;
          await refreshAuthUI();
          closeModal();
          showToast(signup ? "BRAVIC hesabın oluşturuldu." : "BRAVIC'e hoş geldin.");
        }
      } catch (error) {
        const message = error?.message || "İşlem tamamlanamadı. Lütfen tekrar dene.";
        showToast(authErrorMessage(message));
        submit.disabled = false;
        submit.textContent = signup ? "Ücretsiz hesap oluştur" : "Giriş yap";
      }
    });
  }
  function authErrorMessage(message) {
    if (/Invalid login credentials/i.test(message)) return "E-posta veya şifre hatalı.";
    if (/User already registered/i.test(message)) return "Bu e-posta ile zaten hesap var. Giriş yapmayı dene.";
    if (/Password should be at least/i.test(message)) return "Şifre en az 8 karakter olmalı.";
    return message;
  }
  async function refreshAuthUI() {
    const { data } = await supabase.auth.getSession();
    currentSession = data.session;
    const actions = document.getElementById("topActions");
    if (currentSession?.user && !currentSession.user.is_anonymous) {
      const handle = currentSession.user.user_metadata?.handle || currentSession.user.email?.split("@")[0] || "Üye";
      actions.innerHTML = `<span class="signed-in-label">@${escapeHTML(handle)}</span><button class="btn btn-quiet" id="signOutBtn">Çıkış</button>`;
      document.getElementById("signOutBtn").addEventListener("click", async () => {
        const { error } = await supabase.auth.signOut();
        if (error) showToast(error.message);
        else { await refreshAuthUI(); showToast("Oturum kapatıldı."); }
      });
    } else {
      actions.innerHTML = '<button class="btn btn-quiet" data-open-modal="login">Giriş yap</button><button class="btn btn-primary" data-open-modal="signup">Üye ol <span aria-hidden="true">↗</span></button>';
      bindModalButtons(actions);
    }
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function bindModalButtons(root = document) {
    root.querySelectorAll("[data-open-modal]").forEach(button => {
      if (button.dataset.bound) return;
      button.dataset.bound = "1";
      button.addEventListener("click", () => {
        const type = button.dataset.openModal;
        if (type === "principles") {
          openModal("Topluluk ilkeleri", "Birbirimize saygılı davranırız. Nefret söylemi, taciz, kişisel bilgilerin izinsiz paylaşımı ve spam kabul edilmez. Şikâyet ve moderasyon araçları geliştirme aşamasındadır.", '<button class="btn btn-primary modal-action" data-close-modal>Anladım</button>');
          modalExtra.querySelector("[data-close-modal]").addEventListener("click", closeModal);
        } else showAuth(type);
      });
    });
  }

  bindModalButtons();
  document.querySelectorAll("[data-close-modal]").forEach(el => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); searchInput.focus(); }
  });

  function filterCards() {
    const query = searchInput.value.trim().toLocaleLowerCase("tr");
    let visible = 0;
    cards.forEach(card => {
      const match = (card.dataset.search + " " + card.dataset.category).toLocaleLowerCase("tr").includes(query);
      card.hidden = !match;
      if (match) visible++;
    });
    document.getElementById("emptyState").hidden = visible !== 0;
  }
  searchInput.addEventListener("input", filterCards);
  sortSelect.addEventListener("change", () => {
    const sorted = [...cards].sort((a, b) => sortSelect.value === "newest"
      ? Number(a.dataset.time) - Number(b.dataset.time)
      : Number(b.dataset.popularity) - Number(a.dataset.popularity));
    sorted.forEach(card => feed.insertBefore(card, document.getElementById("emptyState")));
  });

  // Feed cards are sample content until real topic/entry records are connected.
  document.querySelectorAll("[data-entry]").forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    if (!currentSession) {
      openModal("Ön izleme", "Bu başlığın gerçek entry sayfası veritabanındaki içerikler bağlandığında açılacak. Okuma kotası demo sayacıyla değil, sunucu tarafındaki BRAVIC sistemiyle uygulanacak.", '<button class="btn btn-primary modal-action" id="previewSignup">Ücretsiz üye ol</button>');
      document.getElementById("previewSignup").addEventListener("click", () => showAuth("signup"));
    } else {
      openModal("Örnek başlık", "Bu akış şu anda tasarım örneklerinden oluşuyor. Gerçek başlık ve entry kayıtları bir sonraki bağlantı aşamasında yüklenecek.", '<button class="btn btn-primary modal-action" data-close-modal>Anladım</button>');
      modalExtra.querySelector("[data-close-modal]").addEventListener("click", closeModal);
    }
  }));

  supabase.auth.onAuthStateChange((_event, session) => {
    currentSession = session;
    refreshAuthUI();
  });
  refreshAuthUI().catch(() => showToast("Hesap servisine şu anda ulaşılamıyor."));
})();
