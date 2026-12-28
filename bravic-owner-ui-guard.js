import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

(() => {
  "use strict";
  const supabase = createClient(
    "https://xtgnirltspccqyqylfco.supabase.co",
    "sb_publishable_EMdWOB07xK46CZ8QHjqdFg_Qb3tro9V"
  );

  let owner = false;
  let checking = false;
  const style = document.createElement("style");
  style.textContent = `
    #bravic-admin-trigger,
    #bravic-owner-badge,
    #bravic-admin .ba-nav [data-tab="member-profiles"] { display:none !important; }
    body.bravic-owner-verified #bravic-admin-trigger,
    body.bravic-owner-verified #bravic-owner-badge,
    body.bravic-owner-verified #bravic-admin .ba-nav [data-tab="member-profiles"] {
      display: initial !important;
    }
  `;
  document.head.appendChild(style);

  function removeAdminBits() {
    document.body.classList.remove("bravic-owner-verified");
    document.querySelector("#bravic-admin-trigger")?.remove();
    document.querySelector("#bravic-owner-badge")?.remove();
    document.querySelector("#bravic-admin")?.classList.remove("open");
    document.querySelector('#bravic-admin .ba-nav [data-tab="member-profiles"]')?.remove();
  }

  async function verify() {
    if (checking) return;
    checking = true;
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session || session.user?.is_anonymous) {
        owner = false;
        removeAdminBits();
        return;
      }
      const { data, error } = await supabase.rpc("get_my_bravic_admin_role");
      owner = !error && data === "owner";
      if (owner) {
        document.body.classList.add("bravic-owner-verified");
      } else {
        removeAdminBits();
      }
    } catch (_) {
      owner = false;
      removeAdminBits();
    } finally {
      checking = false;
    }
  }

  const observer = new MutationObserver(() => {
    if (!owner) {
      document.querySelector("#bravic-admin-trigger")?.remove();
      document.querySelector("#bravic-owner-badge")?.remove();
      document.querySelector('#bravic-admin .ba-nav [data-tab="member-profiles"]')?.remove();
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  supabase.auth.onAuthStateChange(() => {
    owner = false;
    removeAdminBits();
    setTimeout(verify, 0);
  });

  verify();
})();
