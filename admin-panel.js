import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

(() => {
  "use strict";
  const supabase = createClient(
    "https://xtgnirltspccqyqylfco.supabase.co",
    "sb_publishable_EMdWOB07xK46CZ8QHjqdFg_Qb3tro9V"
  );
  const $ = (s, r=document) => r.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let active = "overview", conversations = [];

  const style = document.createElement("style");
  style.textContent = `
  #bravic-admin-trigger{border:1px solid #8063c9!important;background:#302344!important;color:#eadfff!important}
  #bravic-owner-badge{color:#e4d5ff!important;font-weight:800}
  #bravic-admin{position:fixed;inset:0;z-index:99999;background:#0b0a11;color:#f5f2fb;display:none;overflow:auto;font:14px/1.5 Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
  #bravic-admin.open{display:block}.ba-shell{max-width:1500px;margin:auto;padding:22px}
  .ba-head{display:flex;justify-content:space-between;align-items:center;gap:15px;border-bottom:1px solid #302b40;padding:8px 0 18px}
  .ba-logo{font-size:24px;font-weight:900}.ba-logo span{color:#b49aff}
  .ba-close,.ba-btn{border:1px solid #403851;background:#211d2c;color:#eee;border-radius:9px;padding:10px 13px;cursor:pointer}
  .ba-layout{display:grid;grid-template-columns:220px minmax(0,1fr);gap:22px;margin-top:22px}
  .ba-nav{display:grid;gap:7px;align-content:start}.ba-nav button{border:1px solid #302b40;background:#171621;color:#d4d0e2;padding:11px;border-radius:10px;text-align:left;cursor:pointer}
  .ba-nav button.active{background:#2a2140;border-color:#8063c9;color:#e3d6ff}
  .ba-title{font-size:26px;margin:0 0 4px}.ba-sub{color:#a5a1b4;margin:0 0 18px}
  .ba-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px 0}
  .ba-stat,.ba-card{background:#15141e;border:1px solid #302b40;border-radius:13px;padding:15px;margin:12px 0;overflow:auto}
  .ba-stat strong{display:block;font-size:26px}.ba-stat span,.ba-muted{color:#aaa6b9;font-size:12px}
  .ba-table{width:100%;border-collapse:collapse;min-width:650px}.ba-table th,.ba-table td{text-align:left;padding:10px;border-bottom:1px solid #2b2837;font-size:12px;vertical-align:top}
  .ba-table th{color:#aaa5bc}.ba-input,.ba-select,.ba-area{width:min(440px,100%);padding:11px 13px;border:1px solid #393447;border-radius:9px;background:#100f17;color:#fff;margin:0 8px 12px 0;font:inherit}
  .ba-area{width:100%;min-height:82px}.ba-btn{display:inline-block;margin:3px 5px 3px 0;padding:8px 10px}.ba-btn.primary{background:#49346b;border-color:#8063c9}
  .ba-msg{padding:12px;margin:8px 0;border:1px solid #302b40;border-radius:10px;background:#191824;white-space:pre-wrap;overflow-wrap:anywhere}
  .ba-msg small{display:block;color:#aaa6b9;margin-bottom:5px}.ba-warning{border-left:3px solid #b49aff;padding:12px 15px;background:#211b2d;border-radius:8px;margin:12px 0}
  .ba-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.ba-form label{display:block;color:#bcb7c9;font-size:12px}.ba-form input,.ba-form select,.ba-form textarea{display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:10px;border:1px solid #393447;border-radius:8px;background:#100f17;color:white;font:inherit}
  .ba-form .wide{grid-column:1/-1}
  @media(max-width:760px){.ba-shell{padding:13px}.ba-layout{grid-template-columns:1fr}.ba-nav{grid-template-columns:repeat(2,minmax(0,1fr))}.ba-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ba-form{grid-template-columns:1fr}.ba-form .wide{grid-column:auto}}
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "bravic-admin";
  root.innerHTML = `<div class="ba-shell">
    <header class="ba-head"><div class="ba-logo">BRAVIC<span>.</span> <small style="font-size:12px;color:#b9a9d8">YÖNETİM MERKEZİ</small></div><button class="ba-close" id="ba-close">Kapat ✕</button></header>
    <div class="ba-layout"><nav class="ba-nav" aria-label="Yönetim menüsü">
      <button data-tab="overview" class="active">Genel bakış</button><button data-tab="members">Üyeler</button>
      <button data-tab="content">İçerik yönetimi</button><button data-tab="reports">Şikâyetler</button>
      <button data-tab="friends">Arkadaşlık istekleri</button><button data-tab="conversations">Özel mesajlar</button>
      <button data-tab="legal">Hukuki talepler</button><button data-tab="audit">Denetim kayıtları</button>
    </nav><main id="ba-content"><p>Yönetim paneli yükleniyor…</p></main></div>
  </div>`;
  document.body.appendChild(root);

  function toast(msg){const el=$("#toast");if(el){el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3000)}else alert(msg)}
  async function rpc(name,args={}){const {data,error}=await supabase.rpc(name,args);if(error)throw error;return data}
  function set(html){$("#ba-content").innerHTML=html}
  function table(head,rows){return `<div class="ba-card"><table class="ba-table"><thead><tr>${head.map(x=>`<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows||`<tr><td colspan="${head.length}" class="ba-muted">Kayıt bulunamadı.</td></tr>`}</tbody></table></div>`}
  const date=v=>v?new Date(v).toLocaleString("tr-TR"):"—";
  async function overview(){
    set(`<h1 class="ba-title">Genel bakış</h1><p class="ba-sub">Platformun temel istatistikleri.</p><p>Yükleniyor…</p>`);
    const d=await rpc("bravic_admin_dashboard");
    set(`<h1 class="ba-title">Genel bakış</h1><p class="ba-sub">BRAVIC yönetim özeti.</p><div class="ba-stats">${Object.entries({"Üyeler":d.members,"Başlıklar":d.topics,"Entry'ler":d.entries,"Bekleyen arkadaşlık":d.friend_requests_pending,"Özel mesajlar":d.messages,"Şikâyetler":d.reports}).map(([k,v])=>`<div class="ba-stat"><strong>${esc(v)}</strong><span>${esc(k)}</span></div>`).join("")}</div><div class="ba-warning">Yönetici erişimleri ve moderasyon işlemleri denetim kayıtlarına işlenir. Kişisel verilere yalnızca gerekli ve meşru amaçlarla eriş.</div><button class="ba-btn primary" id="ba-refresh">Yenile</button>`);
    $("#ba-refresh").onclick=()=>overview().catch(showError);
  }
  async function members(){
    set(`<h1 class="ba-title">Üyeler</h1><p class="ba-sub">Rumuz veya görünen ada göre ara.</p><input class="ba-input" id="ba-q" placeholder="Üye ara"><button class="ba-btn primary" id="ba-search">Ara</button><div id="ba-results"></div>`);
    const run=async()=>{const data=await rpc("bravic_admin_list_members",{p_query:$("#ba-q").value});$("#ba-results").innerHTML=table(["Rumuz","Görünen ad","Kayıt tarihi"],data.map(x=>`<tr><td>@${esc(x.handle)}</td><td>${esc(x.display_name)}</td><td>${date(x.created_at)}</td></tr>`).join(""))};
    $("#ba-search").onclick=()=>run().catch(showError);await run();
  }
  async function content(){
    set(`<h1 class="ba-title">İçerik yönetimi</h1><p class="ba-sub">Başlık ara, entry'yi gizle veya geri getir; başlığı kilitle veya aç.</p><input class="ba-input" id="ba-content-q" placeholder="Başlık veya entry metninde ara"><button class="ba-btn primary" id="ba-content-search">Ara</button><div id="ba-content-results"></div>`);
    const run=async()=>{const data=await rpc("bravic_admin_list_content",{p_query:$("#ba-content-q").value});$("#ba-content-results").innerHTML=table(["Tür","İçerik / başlık","Sahip","Tarih","Durum","İşlem"],data.map(x=>`<tr><td>${esc(x.content_type)}</td><td>${esc(x.title_or_body)}</td><td>${esc(x.owner_id)}</td><td>${date(x.created_at)}</td><td>${x.content_type==="entry"?(x.is_removed?"Gizli":"Yayında"):(x.is_locked?"Kilitli":"Açık")}</td><td>${x.content_type==="entry"?`<button class="ba-btn" data-entry="${x.id}" data-action="${x.is_removed?"restore":"hide"}">${x.is_removed?"Geri getir":"Gizle"}</button>`:`<button class="ba-btn" data-topic="${x.id}" data-lock="${!x.is_locked}">${x.is_locked?"Kilidi aç":"Kilitle"}</button>`}</td></tr>`).join(""));
      $("#ba-content-results").querySelectorAll("[data-entry]").forEach(b=>b.onclick=async()=>{await rpc("bravic_admin_moderate_entry",{p_entry_id:b.dataset.entry,p_action:b.dataset.action});await run()});
      $("#ba-content-results").querySelectorAll("[data-topic]").forEach(b=>b.onclick=async()=>{await rpc("bravic_admin_set_topic_lock",{p_topic_id:b.dataset.topic,p_locked:b.dataset.lock==="true"});await run()});
    };
    $("#ba-content-search").onclick=()=>run().catch(showError);await run();
  }
  async function reports(){
    set(`<h1 class="ba-title">Şikâyetler</h1><p class="ba-sub">Şikâyetleri incele ve durumlarını güncelle.</p><div id="ba-reports">Yükleniyor…</div>`);
    const data=await rpc("bravic_admin_list_reports");
    $("#ba-reports").innerHTML=table(["Entry","Bildiren","Neden","Açıklama","Durum","Tarih","İşlem"],data.map(x=>`<tr><td>${esc(x.entry_id)}</td><td>${esc(x.reporter_id)}</td><td>${esc(x.reason)}</td><td>${esc(x.details)}</td><td>${esc(x.status)}</td><td>${date(x.created_at)}</td><td><select class="ba-select" data-report="${x.id}"><option value="pending">Bekliyor</option><option value="reviewing">İnceleniyor</option><option value="resolved">Çözüldü</option><option value="rejected">Reddedildi</option></select><button class="ba-btn" data-save-report="${x.id}">Kaydet</button></td></tr>`).join(""));
    data.forEach(x=>{const s=$(`[data-report="${x.id}"]`);if(s)s.value=x.status});
    $("#ba-reports").querySelectorAll("[data-save-report]").forEach(b=>b.onclick=async()=>{await rpc("bravic_admin_update_report",{p_report_id:b.dataset.saveReport,p_status:$(`[data-report="${b.dataset.saveReport}"]`).value});toast("Şikâyet durumu güncellendi.");});
  }
  async function friends(){
    set(`<h1 class="ba-title">Arkadaşlık istekleri</h1><p class="ba-sub">İstek kayıtları.</p><div id="ba-friends">Yükleniyor…</div>`);
    const data=await rpc("bravic_admin_list_friend_requests");
    $("#ba-friends").innerHTML=table(["Gönderen","Alıcı","Durum","Tarih"],data.map(x=>`<tr><td>${esc(x.sender_id)}</td><td>${esc(x.recipient_id)}</td><td>${esc(x.status)}</td><td>${date(x.created_at)}</td></tr>`).join(""));
  }
  async function conversationsPage(){
    set(`<h1 class="ba-title">Özel mesajlar</h1><p class="ba-sub">Konuşmayı açmak mesaj içeriğine erişim sağlar ve denetim kaydı oluşturur.</p><div id="ba-conversations">Yükleniyor…</div><div id="ba-conversation-detail"></div>`);
    conversations=await rpc("bravic_admin_list_conversations");
    $("#ba-conversations").innerHTML=table(["Kullanıcı A","Kullanıcı B","Mesaj sayısı","Son mesaj","İşlem"],conversations.map((x,i)=>`<tr><td>${esc(x.user_a)}</td><td>${esc(x.user_b)}</td><td>${esc(x.message_count)}</td><td>${date(x.last_message_at)}</td><td><button class="ba-btn primary" data-open-conv="${i}">Konuşmayı aç</button></td></tr>`).join(""));
    $("#ba-conversations").querySelectorAll("[data-open-conv]").forEach(b=>b.onclick=()=>readConversation(conversations[Number(b.dataset.openConv)]).catch(showError));
  }
  async function readConversation(c){
    const messages=await rpc("bravic_admin_read_conversation",{p_user_a:c.user_a,p_user_b:c.user_b,p_limit:200});
    $("#ba-conversation-detail").innerHTML=`<div class="ba-card"><h2>Konuşma içeriği</h2><p class="ba-muted">${esc(c.user_a)} ↔ ${esc(c.user_b)} · Son 200 mesaj</p>${messages.map(m=>`<div class="ba-msg"><small>${esc(m.sender_id)} · ${date(m.created_at)}</small>${esc(m.body)}</div>`).join("")||"Mesaj yok."}</div>`;
  }
  async function legal(){
    set(`<h1 class="ba-title">Hukuki talepler</h1><p class="ba-sub">Yetkili kurum taleplerini kaydet, doğrulama ve inceleme sürecini takip et.</p>
      <div class="ba-warning">Bu kayıt ekranı tek başına bir talebin hukuka uygun olduğunu doğrulamaz. Resmî belge, makamın yetkisi, hukuki dayanak ve kapsam insan tarafından doğrulanmalıdır. Bu ekran kendiliğinden veri paylaşmaz.</div>
      <form id="ba-legal-form" class="ba-card ba-form">
      <label>Kurum adı<input name="authority" required maxlength="200" placeholder="Cumhuriyet Başsavcılığı / Mahkeme / Yetkili kolluk"></label>
      <label>Kurum türü<input name="type" required maxlength="100" placeholder="Savcılık, mahkeme, kolluk, BTK…"></label>
      <label>Resmî evrak / dosya numarası<input name="reference" required maxlength="200"></label>
      <label>Hukuki dayanak<input name="basis" required maxlength="2000"></label>
      <label class="wide">Talep edilen veri ve kapsam<textarea name="scope" required maxlength="4000"></textarea></label>
      <label>Başlangıç tarihi<input name="from" type="datetime-local"></label><label>Bitiş tarihi<input name="until" type="datetime-local"></label>
      <label class="wide">İlk inceleme notu<textarea name="note" maxlength="4000"></textarea></label>
      <div class="wide"><button class="ba-btn primary">Talebi kaydet</button></div></form><div id="ba-legal-list">Yükleniyor…</div>`);
    async function load(){
      const rows=await rpc("bravic_admin_list_legal_requests");
      $("#ba-legal-list").innerHTML=table(["Kurum","Evrak no","Dayanak","Kapsam","Durum","Tarih","İşlem"],rows.map(x=>`<tr><td>${esc(x.authority_name)}<br>${esc(x.authority_type)}</td><td>${esc(x.official_reference)}</td><td>${esc(x.legal_basis)}</td><td>${esc(x.requested_scope)}</td><td>${esc(x.status)}</td><td>${date(x.submitted_at)}</td><td><select class="ba-select" data-legal-status="${x.id}"><option value="under_review">İncelemede</option><option value="approved">Onaylandı</option><option value="rejected">Reddedildi</option><option value="fulfilled">Yerine getirildi</option><option value="closed">Kapatıldı</option></select><input class="ba-input" data-legal-note="${x.id}" placeholder="İşlem notu"><button class="ba-btn" data-legal-save="${x.id}">Güncelle</button></td></tr>`).join(""));
      rows.forEach(x=>{const s=$(`[data-legal-status="${x.id}"]`);if(s)s.value=x.status});
      $("#ba-legal-list").querySelectorAll("[data-legal-save]").forEach(b=>b.onclick=async()=>{const id=b.dataset.legalSave;await rpc("bravic_admin_update_legal_request",{p_request_id:id,p_status:$(`[data-legal-status="${id}"]`).value,p_note:$(`[data-legal-note="${id}"]`).value||null,p_expiry:null});await load()});
    }
    $("#ba-legal-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f);const iso=v=>v?new Date(v).toISOString():null;await rpc("bravic_admin_create_legal_request",{p_authority_name:d.get("authority"),p_authority_type:d.get("type"),p_official_reference:d.get("reference"),p_legal_basis:d.get("basis"),p_requested_scope:d.get("scope"),p_requested_from:iso(d.get("from")),p_requested_until:iso(d.get("until")),p_review_note:d.get("note")||null});f.reset();toast("Hukuki talep kaydedildi.");await load()};
    await load();
  }
  async function audit(){
    set(`<h1 class="ba-title">Denetim kayıtları</h1><p class="ba-sub">Yönetici erişimleri ve işlemler.</p><div id="ba-audit">Yükleniyor…</div>`);
    const rows=await rpc("bravic_admin_list_audit",{p_limit:200});
    $("#ba-audit").innerHTML=table(["Tarih","İşlemi yapan","İşlem","Hedef","Ayrıntı"],rows.map(x=>`<tr><td>${date(x.created_at)}</td><td>${esc(x.actor_id)}</td><td>${esc(x.action)}</td><td>${esc(x.target_type)} ${esc(x.target_id)}</td><td>${esc(JSON.stringify(x.details||{}))}</td></tr>`).join(""));
  }
  function showError(e){set(`<h1 class="ba-title">İşlem tamamlanamadı</h1><p class="ba-warning">${esc(e?.message||e)}</p><button class="ba-btn" id="ba-retry">Tekrar dene</button>`);$("#ba-retry").onclick=()=>navigate(active)}
  async function navigate(tab){active=tab;root.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));try{
    if(tab==="overview")await overview();else if(tab==="members")await members();else if(tab==="content")await content();else if(tab==="reports")await reports();else if(tab==="friends")await friends();else if(tab==="conversations")await conversationsPage();else if(tab==="legal")await legal();else if(tab==="audit")await audit();
  }catch(e){showError(e)}}
  async function checkOwner(){
    const {data:{session}}=await supabase.auth.getSession();
    if(!session||session.user.is_anonymous){removeAdminUI();return}
    const {data,error}=await supabase.rpc("get_my_bravic_admin_role");
    if(error||data!=="owner"){removeAdminUI();return}
    addAdminUI();
  }
  function addAdminUI(){
    const actions=$("#topActions");if(!actions)return;
    if(!$("#bravic-admin-trigger")){const b=document.createElement("button");b.id="bravic-admin-trigger";b.className="btn btn-quiet";b.textContent="♛ Yönetim";b.onclick=()=>{root.classList.add("open");navigate("overview")};actions.insertBefore(b,actions.firstChild)}
    if(!$("#bravic-owner-badge")){const b=document.createElement("span");b.id="bravic-owner-badge";b.className="signed-in-label";b.textContent="♛ SÜPER YÖNETİCİ";actions.insertBefore(b,actions.firstChild)}
  }
  function removeAdminUI(){$("#bravic-admin-trigger")?.remove();$("#bravic-owner-badge")?.remove()}
  root.querySelector("#ba-close").onclick=()=>root.classList.remove("open");
  root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>navigate(b.dataset.tab));
  supabase.auth.onAuthStateChange(()=>setTimeout(checkOwner,0));
  const top=$("#topActions");if(top)new MutationObserver(()=>checkOwner()).observe(top,{childList:true,subtree:true});
  checkOwner();
})();
