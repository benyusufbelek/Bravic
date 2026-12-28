import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

(() => {
  "use strict";
  const supabase = createClient(
    "https://xtgnirltspccqyqylfco.supabase.co",
    "sb_publishable_EMdWOB07xK46CZ8QHjqdFg_Qb3tro9V"
  );
  const $ = (s, root=document) => root.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let owner = false, active = "overview", conversations = [];

  const style = document.createElement("style");
  style.textContent = `
  #bravic-admin-trigger{border:1px solid #8063c9!important;background:#302344!important;color:#eadfff!important}
  #bravic-admin{position:fixed;inset:0;z-index:99999;background:#0b0a11;color:#f5f2fb;display:none;overflow:auto;font:14px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  #bravic-admin.open{display:block}.ba-shell{max-width:1450px;margin:auto;padding:22px}
  .ba-head{display:flex;justify-content:space-between;align-items:center;gap:15px;border-bottom:1px solid #302b40;padding:8px 0 18px}
  .ba-logo{font-size:24px;font-weight:900}.ba-logo span{color:#b49aff}
  .ba-close,.ba-btn{border:1px solid #403851;background:#211d2c;color:#eee;border-radius:9px;padding:10px 13px;cursor:pointer}
  .ba-layout{display:grid;grid-template-columns:210px minmax(0,1fr);gap:22px;margin-top:22px}
  .ba-nav{display:grid;gap:8px;align-content:start}.ba-nav button{border:1px solid #302b40;background:#171621;color:#d4d0e2;padding:12px;border-radius:10px;text-align:left;cursor:pointer}
  .ba-nav button.active{background:#2a2140;border-color:#8063c9;color:#e3d6ff}
  .ba-title{font-size:26px;margin:0 0 4px}.ba-sub{color:#a5a1b4;margin:0 0 18px}
  .ba-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px 0}
  .ba-stat,.ba-card{background:#15141e;border:1px solid #302b40;border-radius:13px;padding:16px;margin:12px 0;overflow:auto}
  .ba-stat strong{display:block;font-size:26px}.ba-stat span,.ba-muted{color:#aaa6b9;font-size:12px}
  .ba-table{width:100%;border-collapse:collapse;min-width:620px}.ba-table th,.ba-table td{text-align:left;padding:11px;border-bottom:1px solid #2b2837;font-size:12px;vertical-align:top}
  .ba-table th{color:#aaa5bc}.ba-input{width:min(420px,100%);padding:11px 13px;border:1px solid #393447;border-radius:9px;background:#100f17;color:#fff;margin:0 8px 12px 0}
  .ba-btn{display:inline-block;margin:3px 5px 3px 0;padding:8px 10px}.ba-btn.primary{background:#49346b;border-color:#8063c9}
  .ba-msg{padding:12px;margin:8px 0;border:1px solid #302b40;border-radius:10px;background:#191824;white-space:pre-wrap;overflow-wrap:anywhere}
  .ba-msg small{display:block;color:#aaa6b9;margin-bottom:5px}.ba-warning{border-left:3px solid #b49aff;padding:12px 15px;background:#211b2d;border-radius:8px;margin:12px 0}
  @media(max-width:760px){.ba-shell{padding:14px}.ba-layout{grid-template-columns:1fr}.ba-nav{grid-template-columns:repeat(2,minmax(0,1fr))}.ba-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "bravic-admin";
  root.innerHTML = `<div class="ba-shell">
    <header class="ba-head"><div class="ba-logo">BRAVIC<span>.</span> <small style="font-size:12px;color:#b9a9d8">YÖNETİM MERKEZİ</small></div><button class="ba-close" id="ba-close">Kapat ✕</button></header>
    <div class="ba-layout"><nav class="ba-nav" aria-label="Yönetim menüsü">
      <button data-tab="overview" class="active">Genel bakış</button><button data-tab="members">Üyeler</button>
      <button data-tab="reports">Şikâyetler</button><button data-tab="friends">Arkadaşlık istekleri</button>
      <button data-tab="conversations">Özel mesajlar</button>
    </nav><main id="ba-content"><p>Yönetim paneli yükleniyor…</p></main></div>
  </div>`;
  document.body.appendChild(root);

  function notify(message) {
    const toast = $("#toast");
    if (toast) { toast.textContent = message; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2800); }
    else alert(message);
  }
  async function rpc(name, args={}) {
    const {data,error}=await supabase.rpc(name,args);
    if(error) throw error;
    return data;
  }
  function table(headers, rows) {
    return `<div class="ba-card"><table class="ba-table"><thead><tr>${headers.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows || `<tr><td colspan="${headers.length}" class="ba-muted">Kayıt bulunamadı.</td></tr>`}</tbody></table></div>`;
  }
  function setContent(html){$("#ba-content").innerHTML=html;}
  async function loadOverview(){
    setContent(`<h1 class="ba-title">Genel bakış</h1><p class="ba-sub">BRAVIC platformunun anlık yönetim özeti.</p><p>Yükleniyor…</p>`);
    const d=await rpc("bravic_admin_dashboard");
    setContent(`<h1 class="ba-title">Genel bakış</h1><p class="ba-sub">Platformun temel istatistikleri.</p>
      <div class="ba-stats">${Object.entries({"Üyeler":d.members,"Başlıklar":d.topics,"Entry'ler":d.entries,"Bekleyen arkadaşlık":d.friend_requests_pending,"Özel mesajlar":d.messages,"Şikâyetler":d.reports}).map(([k,v])=>`<div class="ba-stat"><strong>${esc(v)}</strong><span>${esc(k)}</span></div>`).join("")}</div>
      <div class="ba-warning">Özel mesaj incelemeleri ve yönetici veri erişimleri denetim kayıtlarına işlenir. Yalnızca gerekli ve meşru platform yönetimi amaçlarıyla kullan.</div>
      <button class="ba-btn primary" data-refresh>İstatistikleri yenile</button>`);
    $("[data-refresh]",$("#ba-content")).onclick=loadOverview;
  }
  async function loadMembers(){
    setContent(`<h1 class="ba-title">Üyeler</h1><p class="ba-sub">Kullanıcı hesabı ara. En fazla 200 sonuç gösterilir.</p><input id="ba-member-q" class="ba-input" placeholder="Kullanıcı adı veya görünen ad"><button class="ba-btn primary" id="ba-member-search">Ara</button><div id="ba-member-results"></div>`);
    const run=async()=>{const q=$("#ba-member-q").value;const data=await rpc("bravic_admin_list_members",{p_query:q});$("#ba-member-results").innerHTML=table(["Kullanıcı","Görünen ad","Kayıt tarihi"],data.map(x=>`<tr><td>@${esc(x.handle)}</td><td>${esc(x.display_name)}</td><td>${esc(new Date(x.created_at).toLocaleString("tr-TR"))}</td></tr>`).join(""));};
    $("#ba-member-search").onclick=()=>run().catch(e=>notify(e.message)); await run();
  }
  async function loadReports(){
    setContent(`<h1 class="ba-title">Şikâyetler</h1><p class="ba-sub">Üyeler tarafından bildirilen içerikler.</p><div id="ba-report-results">Yükleniyor…</div>`);
    const data=await rpc("bravic_admin_list_reports");
    $("#ba-report-results").innerHTML=table(["Entry","Şikâyet eden","Neden","Açıklama","Durum","Tarih"],data.map(x=>`<tr><td>${esc(x.entry_id)}</td><td>${esc(x.reporter_id)}</td><td>${esc(x.reason)}</td><td>${esc(x.details)}</td><td>${esc(x.status)}</td><td>${esc(new Date(x.created_at).toLocaleString("tr-TR"))}</td></tr>`).join(""));
  }
  async function loadFriends(){
    setContent(`<h1 class="ba-title">Arkadaşlık istekleri</h1><p class="ba-sub">Platformdaki arkadaşlık isteği kayıtları.</p><div id="ba-friend-results">Yükleniyor…</div>`);
    const data=await rpc("bravic_admin_list_friend_requests");
    $("#ba-friend-results").innerHTML=table(["Gönderen","Alıcı","Durum","Tarih"],data.map(x=>`<tr><td>${esc(x.sender_id)}</td><td>${esc(x.recipient_id)}</td><td>${esc(x.status)}</td><td>${esc(new Date(x.created_at).toLocaleString("tr-TR"))}</td></tr>`).join(""));
  }
  async function loadConversations(){
    setContent(`<h1 class="ba-title">Özel mesajlar</h1><p class="ba-sub">Konuşma listesi. Bir konuşmayı açtığında erişim denetim kaydı oluşturulur.</p><div id="ba-conv-results">Yükleniyor…</div><div id="ba-conv-detail"></div>`);
    conversations=await rpc("bravic_admin_list_conversations");
    $("#ba-conv-results").innerHTML=table(["Katılımcı A","Katılımcı B","Mesaj","Son mesaj","İşlem"],conversations.map((x,i)=>`<tr><td>${esc(x.user_a)}</td><td>${esc(x.user_b)}</td><td>${esc(x.message_count)}</td><td>${esc(x.last_message_at?new Date(x.last_message_at).toLocaleString("tr-TR"):"")}</td><td><button class="ba-btn primary" data-open-conv="${i}">Konuşmayı aç</button></td></tr>`).join(""));
    $("#ba-conv-results").querySelectorAll("[data-open-conv]").forEach(btn=>btn.onclick=()=>readConversation(conversations[Number(btn.dataset.openConv)]).catch(e=>notify(e.message)));
  }
  async function readConversation(c){
    const detail=$("#ba-conv-detail"); detail.innerHTML="<p>Mesajlar yükleniyor…</p>";
    const messages=await rpc("bravic_admin_read_conversation",{p_user_a:c.user_a,p_user_b:c.user_b,p_limit:200});
    detail.innerHTML=`<div class="ba-card"><h2>Konuşma içeriği</h2><p class="ba-muted">Katılımcılar: ${esc(c.user_a)} ↔ ${esc(c.user_b)} · Son 200 mesaj</p>
      ${messages.length?messages.map(m=>`<div class="ba-msg"><small>${esc(m.sender_id)} · ${esc(new Date(m.created_at).toLocaleString("tr-TR"))}</small>${esc(m.body)}</div>`).join(""):"<p class='ba-muted'>Mesaj bulunamadı.</p>"}</div>`;
  }
  async function navigate(tab){
    active=tab; root.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));
    try {
      if(tab==="overview") await loadOverview();
      else if(tab==="members") await loadMembers();
      else if(tab==="reports") await loadReports();
      else if(tab==="friends") await loadFriends();
      else if(tab==="conversations") await loadConversations();
    } catch(e) { setContent(`<h1 class="ba-title">İşlem tamamlanamadı</h1><p class="ba-warning">${esc(e.message)}</p><button class="ba-btn" id="ba-retry">Tekrar dene</button>`); $("#ba-retry").onclick=()=>navigate(active); }
  }
  async function checkOwner(){
    const {data:{session}}=await supabase.auth.getSession();
    if(!session || session.user.is_anonymous){owner=false;return;}
    const {data,error}=await supabase.rpc("get_my_bravic_admin_role");
    owner=!error && data==="owner";
    if(owner) addControls();
    else removeControls();
  }
  function addControls(){
    const actions=$("#topActions"); if(!actions)return;
    if(!$("#bravic-admin-trigger",actions)){
      const btn=document.createElement("button");btn.id="bravic-admin-trigger";btn.className="btn btn-quiet";btn.textContent="♛ Yönetim";btn.onclick=()=>open();
      actions.insertBefore(btn,actions.firstChild);
    }
    if(!$("#bravic-owner-badge",actions)){
      const badge=document.createElement("span");badge.id="bravic-owner-badge";badge.className="signed-in-label";badge.textContent="♛ SÜPER YÖNETİCİ";
      actions.insertBefore(badge,actions.firstChild);
    }
  }
  function removeControls(){ $("#bravic-admin-trigger")?.remove();$("#bravic-owner-badge")?.remove(); }
  async function open(){root.classList.add("open");await navigate("overview");}
  root.querySelector("#ba-close").onclick=()=>root.classList.remove("open");
  root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>navigate(b.dataset.tab));
  supabase.auth.onAuthStateChange(()=>setTimeout(()=>checkOwner(),0));
  const observer=new MutationObserver(()=>checkOwner());
  const actions=$("#topActions"); if(actions)observer.observe(actions,{childList:true,subtree:true});
  checkOwner();
})();
