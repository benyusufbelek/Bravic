(() => {
  "use strict";
  const searchInput = document.getElementById("searchInput");
  const feed = document.getElementById("feed");
  const sortSelect = document.getElementById("sortSelect");
  const modal = document.getElementById("modal");
  const modalTitle = document.getElementById("modalTitle");
  const modalText = document.getElementById("modalText");
  const toast = document.getElementById("toast");
  const cards = [...document.querySelectorAll(".topic-card")];
  const guestKey = "bravic_preview_entry_count_v1";
  let toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }
  function openModal(title, message) {
    modalTitle.textContent = title;
    modalText.textContent = message;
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
  document.querySelectorAll("[data-open-modal]").forEach(button => {
    button.addEventListener("click", () => {
      const type = button.dataset.openModal;
      if (type === "principles") {
        openModal("Topluluk ilkeleri", "Birbirimize saygılı davranırız. Nefret söylemi, taciz, kişisel bilgilerin izinsiz paylaşımı ve spam kabul edilmez. Gerçek moderasyon kuralları üyelik sistemiyle birlikte yayımlanacaktır.");
      } else if (type === "login") {
        openModal("Yeniden merhaba.", "Giriş sistemi henüz etkin değil. Gerçek hesap güvenliği ve oturum yönetimi backend bağlantısı tamamlandığında açılacak.");
      } else {
        openModal("Söz sende.", "Ücretsiz üyelik, rumuzlu profil ve topluluklara katılım özellikleri backend bağlantısı tamamlandığında açılacak. Bu sayfa şu anda tasarım prototipidir.");
      }
    });
  });
  document.querySelectorAll("[data-close-modal]").forEach(el => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault(); searchInput.focus();
    }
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
  document.querySelectorAll("[data-entry]").forEach(button => {
    button.addEventListener("click", event => {
      event.preventDefault();
      let count = 0;
      try { count = Number(sessionStorage.getItem(guestKey) || 0); } catch (_) {}
      if (count >= 5) {
        openModal("Ön izleme sınırına ulaştın.", "Misafirler en fazla 5 entry ön izlemesi yapabilir. Devam etmek için ücretsiz hesap gerekir. Bu sayaç yalnızca demo amaçlıdır; gerçek sınır üretimde sunucu tarafında uygulanmalıdır.");
        return;
      }
      count += 1;
      try { sessionStorage.setItem(guestKey, String(count)); } catch (_) {}
      openModal("Entry ön izlemesi", `Bu başlığın tam entry sayfası sonraki geliştirme aşamasında açılacak. Demo ön izleme hakkın: ${count} / 5.`);
    });
  });
})();
