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

  // Legacy prototype cards must not intercept clicks intended for the live feed.
  // The live feed is rendered from Supabase; if it fails, show an explicit error.


  supabase.auth.onAuthStateChange((_event, session) => {
    currentSession = session;
    refreshAuthUI();
  });
  refreshAuthUI().catch(() => showToast("Hesap servisine şu anda ulaşılamıyor."));

  // Live Supabase community feed and server-enforced guest entry reads.
  let liveTopics = [];
  const categoryClass = name => ({'Teknoloji':'tag-violet','Fotoğraf':'tag-orange','Müzik':'tag-pink','Türkiye':'tag-green','Bilim':'tag-gold'}[name] || 'tag-violet');
  const categoryIcon = name => ({'Teknoloji':'◉','Fotoğraf':'◎','Müzik':'♫','Türkiye':'⌁','Bilim':'✳'}[name] || '◈');
  function timeAgo(value) {
    const seconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
    if (seconds < 60) return 'şimdi';
    if (seconds < 3600) return `${Math.floor(seconds/60)} dakika önce`;
    if (seconds < 86400) return `${Math.floor(seconds/3600)} saat önce`;
    return `${Math.floor(seconds/86400)} gün önce`;
  }
  function renderLiveFeed() {
    const query = searchInput.value.trim().toLocaleLowerCase('tr');
    const sorted = [...liveTopics].filter(t => `${t.topic_title} ${t.community_name}`.toLocaleLowerCase('tr').includes(query));
    if (sortSelect.value === 'newest') sorted.sort((a,b) => new Date(b.topic_created_at)-new Date(a.topic_created_at));
    else sorted.sort((a,b) => Number(b.entry_count)-Number(a.entry_count));
    feed.innerHTML = sorted.map(t => `<article class="topic-card" data-live-topic="${escapeHTML(t.topic_id)}">
      <div class="topic-meta"><span class="topic-tag ${categoryClass(t.community_name)}">${categoryIcon(t.community_name)} ${escapeHTML(t.community_name)}</span><span>·</span><time>${timeAgo(t.topic_created_at)}</time></div>
      <button class="topic-title" data-live-entry="${escapeHTML(t.first_entry_id || '')}" data-topic-id="${escapeHTML(t.topic_id)}">${escapeHTML(t.topic_title)}</button>
      <div class="topic-footer"><span>◌ ${Number(t.entry_count)} entry</span><span>BRAVIC topluluğu</span><button class="topic-join" data-live-entry="${escapeHTML(t.first_entry_id || '')}" data-topic-id="${escapeHTML(t.topic_id)}">Entry'leri oku <b>→</b></button></div>
    </article>`).join('');
    document.getElementById('emptyState').hidden = sorted.length !== 0;
  }
  async function loadLiveFeed() {
    const { data, error } = await supabase.rpc('get_public_topic_feed');
    if (error) {
      feed.innerHTML = '<div class="empty-state">Canlı topluluk akışı şu anda yüklenemedi. Lütfen sayfayı yenile.</div>';
      document.getElementById('emptyState').hidden = true;
      showToast('Akış bağlantısı kurulamadı: ' + (error.message || 'Bilinmeyen hata'));
      return;
    }
    liveTopics = data || [];
    renderLiveFeed();
  }
  async function ensureGuestSession() {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session) return sessionData.session;
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error) throw new Error(/anonymous|disabled|not enabled/i.test(error.message)
      ? 'Misafir okuma servisi henüz etkinleştirilmemiş. Üye olarak giriş yapabilir veya daha sonra tekrar deneyebilirsin.'
      : error.message);
    currentSession = data.session;
    return data.session;
  }
  async function openLiveTopic(entryId, topicId) {
    if (!entryId) { showToast('Bu başlıkta henüz entry bulunmuyor.'); return; }
    try {
      let entries = [];
      const { data: sessionData } = await supabase.auth.getSession();
      let session = sessionData.session;
      if (session?.user && !session.user.is_anonymous) {
        const { data, error } = await supabase.from('entries').select('body,is_anonymous,created_at').eq('topic_id', topicId).eq('is_removed', false).order('created_at', {ascending:true});
        if (error) throw error;
        entries = data || [];
      } else {
        session = await ensureGuestSession();
        const { data, error } = await supabase.functions.invoke('guest-entry-read', { body: { entry_id: entryId } });
        if (error) {
          let responseBody = null;
          const responseStatus = error.context?.status || error.status || 0;
          try {
            if (error.context && typeof error.context.clone === 'function') {
              responseBody = await error.context.clone().json();
            }
          } catch (_) {}
          const detail = data?.error || responseBody?.error || error.message || '';
          if (/guest_read_limit_reached|429/i.test(detail) || responseStatus === 429) {
            openModal('Okuma sınırına ulaştın', 'Misafirler toplam 5 farklı entry okuyabilir. Sınırsız okumaya ve topluluğa katılmaya devam etmek için ücretsiz hesap oluştur.', '<button class="btn btn-primary modal-action" id="quotaSignup">Ücretsiz üye ol</button>');
            document.getElementById('quotaSignup').addEventListener('click', () => showAuth('signup'));
            return;
          }
          throw new Error(detail || 'Entry açılamadı.');
        }
        const entry = data?.entry || data?.data?.entry || data;
        if (Array.isArray(entry)) entries = entry;
        else if (entry && entry.body) entries = [entry];
      }
      const topic = liveTopics.find(t => t.topic_id === topicId);
      const title = topic?.topic_title || 'Başlık';
      if (!entries.length) { showToast('Bu başlıkta görüntülenecek entry bulunamadı.'); return; }
      const body = entries.map((entry, index) => `<article class="entry-preview"><div class="eyebrow">${entry.is_anonymous ? 'Anonim' : 'BRAVIC üyesi'} · #${index+1}</div><p>${escapeHTML(entry.body)}</p></article>`).join('');
      const composer = session?.user && !session.user.is_anonymous
        ? `<form id="replyForm" class="auth-form reply-form"><label>Yorumunu yaz<textarea required minlength="2" maxlength="10000" rows="4" placeholder="Fikrini paylaş…"></textarea></label><p class="auth-note">Yorumlar rumuzunla yayınlanır.</p><button class="btn btn-primary modal-action" type="submit">Yorum gönder</button></form>`
        : '';
      openModal(title, session?.user?.is_anonymous ? 'Misafir görünümü · Okuma hakkın sunucu tarafında kaydedildi.' : 'Topluluk entry’leri', body + composer);
      if (composer) window.dispatchEvent(new CustomEvent('bravic:member-topic-open', {detail:{topicId,entryId}}));
    } catch (error) {
      showToast(error?.message || 'Entry açılırken bir hata oluştu.');
    }
  }
  feed.addEventListener('click', event => {
    const button = event.target.closest('[data-live-entry]');
    if (!button) return;
    event.preventDefault();
    openLiveTopic(button.dataset.liveEntry, button.dataset.topicId);
  });
  searchInput.addEventListener('input', renderLiveFeed);
  sortSelect.addEventListener('change', renderLiveFeed);
  loadLiveFeed();


  // Member-only topic and entry creation.
  function makeSlug(value) {
    return value.toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/ğ/g,'g')
      .replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c')
      .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70) || 'baslik';
  }
  async function requirePermanentMember() {
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session?.user || session.user.is_anonymous) { showAuth('signup'); return null; }
    return session;
  }
  async function showCreateTopic() {
    const session = await requirePermanentMember();
    if (!session) return;
    const { data: communities, error } = await supabase.from('communities')
      .select('id,name').eq('is_official', true).order('name');
    if (error) { showToast('Topluluklar yüklenemedi: ' + error.message); return; }
    const options = (communities || []).map(c => `<option value="${escapeHTML(c.id)}">${escapeHTML(c.name)}</option>`).join('');
    openModal('Yeni başlık aç', 'Konunu seç, başlığını belirle ve ilk entry’ni paylaş.', `
      <form id="createTopicForm" class="auth-form">
        <label>Topluluk<select name="community_id" required>${options}</select></label>
        <label>Başlık<input name="title" required minlength="8" maxlength="140" placeholder="Tartışma başlığın"></label>
        <label>İlk entry<textarea name="body" required minlength="10" maxlength="10000" rows="5" placeholder="Fikrini yaz…"></textarea></label>
        <p class="auth-note">Başlığın ilk entry’si rumuzunla yayınlanır. Anonim paylaşım yalnızca yorumlarda kullanılabilir.</p>
        <button class="btn btn-primary modal-action" type="submit">Başlığı yayınla</button>
      </form>`);
    const form = document.getElementById('createTopicForm');
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = form.querySelector('[type="submit"]');
      submit.disabled = true; submit.textContent = 'Yayınlanıyor…';
      const fd = new FormData(form), title = String(fd.get('title')).trim(), body = String(fd.get('body')).trim();
      const slug = `${makeSlug(title)}-${Math.random().toString(36).slice(2,7)}`;
      try {
        const { data: topic, error: topicError } = await supabase.from('topics')
          .insert({community_id:String(fd.get('community_id')),title,slug,created_by:session.user.id}).select('id').single();
        if (topicError) throw topicError;
        const { error: entryError } = await supabase.from('entries').insert({
          topic_id:topic.id,author_id:session.user.id,body,is_anonymous:false
        });
        if (entryError) throw entryError;
        closeModal(); showToast('Başlığın ve ilk entry’n yayınlandı.'); await loadLiveFeed();
      } catch (error) {
        showToast('Yayınlanamadı: ' + (error.message || 'Bir hata oluştu.'));
        submit.disabled = false; submit.textContent = 'Başlığı yayınla';
      }
    });
  }
  document.getElementById('createTopicBtn')?.addEventListener('click', showCreateTopic);

  async function submitReply(topicId, parentEntryId, body, anonymous) {
    const session = await requirePermanentMember();
    if (!session) return false;
    const { error } = await supabase.from('entries').insert({
      topic_id:topicId,parent_entry_id:parentEntryId || null,author_id:session.user.id,
      body,is_anonymous:anonymous
    });
    if (error) { showToast('Entry gönderilemedi: ' + error.message); return false; }
    showToast('Entry’n yayınlandı.'); await loadLiveFeed(); return true;
  }
  window.addEventListener('bravic:member-topic-open', event => {
    const {topicId,entryId} = event.detail || {};
    const form = document.getElementById('replyForm');
    if (!form) return;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const body = form.querySelector('textarea').value.trim();
      if (body.length < 2) { showToast('Entry en az 2 karakter olmalı.'); return; }
      const ok = await submitReply(topicId,entryId,body,false);
      if (ok) {
        const topic = liveTopics.find(t => t.topic_id === topicId);
        if (topic?.first_entry_id) openLiveTopic(topic.first_entry_id,topicId);
      }
    }, {once:true});
  });

})();
