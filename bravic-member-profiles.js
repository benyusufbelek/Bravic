import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

(() => {
  "use strict";
  const supabase = createClient(
    "https://xtgnirltspccqyqylfco.supabase.co",
    "sb_publishable_EMdWOB07xK46CZ8QHjqdFg_Qb3tro9V"
  );
  const $ = (s, r=document) => r.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const date = v => v ? new Date(v).toLocaleString("tr-TR") : "—";
  let currentMembers = [];

  const style = document.createElement("style");
  style.textContent = `
    .bmp-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
    .bmp-input,.bmp-textarea{box-sizing:border-box;background:#100f17;color:#fff;border:1px solid #393447;border-radius:9px;padding:11px 12px;font:inherit;width:min(100%,440px)}
    .bmp-textarea{width:100%;min-height:90px;resize:vertical}
    .bmp-card{background:#15141e;border:1px solid #302b40;border-radius:13px;padding:14px;margin:12px 0}
    .bmp-table-wrap{overflow:auto}.bmp-table{width:100%;border-collapse:collapse;min-width:620px}
    .bmp-table th,.bmp-table td{text-align:left;padding:10px;border-bottom:1px solid #2b2837;font-size:12px;vertical-align:top}
    .bmp-table th{color:#aaa5bc}.bmp-btn{border:1px solid #8063c9;background:#49346b;color:#fff;border-radius:9px;padding:8px 11px;cursor:pointer}
    .bmp-btn.secondary{background:#211d2c;border-color:#403851}.bmp-muted{color:#aaa6b9;font-size:12px}
    .bmp-message{background:#191824;border:1px solid #302b40;border-radius:10px;padding:12px;margin:8px 0;white-space:pre-wrap;overflow-wrap:anywhere}
    .bmp-message small{display:block;color:#aaa6b9;font-size:11px;margin-bottom:6px}
    .bmp-warning{background:#211b2d;border-left:3px solid #b49aff;padding:12px;border-radius:8px;margin:12px 0}
    .bmp-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
  `;
  document.head.appendChild(style);

  function panel(){ return $("#bravic-admin"); }
  function content(){ return $("#ba-content"); }
  function navButton(){
    const nav = panel()?.querySelector(".ba-nav");
    if(!nav) return null;
    let button = nav.querySelector('[data-tab="member-profiles"]');
    if(!button){
      button = document.createElement("button");
      button.type = "button";
      button.dataset.tab = "member-profiles";
      button.textContent = "Üye profili inceleme";
      nav.appendChild(button);
      button.addEventListener("click", openPage);
    }
    return button;
  }
  function activateNav(){
    panel()?.querySelectorAll(".ba-nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab==="member-profiles"));
  }
  function table(rows){
    return `<div class="bmp-card bmp-table-wrap"><table class="bmp-table"><thead><tr><th>Rumuz</th><th>Görünen ad</th><th>Kayıt tarihi</th><th>İşlem</th></tr></thead><tbody>${
      rows.map((m,i)=>`<tr><td>@${esc(m.handle)}</td><td>${esc(m.display_name||"—")}</td><td>${date(m.created_at)}</td><td><button class="bmp-btn" data-member-index="${i}">Profili incele</button></td></tr>`).join("") ||
      '<tr><td colspan="4" class="bmp-muted">Üye bulunamadı.</td></tr>'
    }</tbody></table></div>`;
  }
  async function openPage(){
    if(!content()) return;
    activateNav();
    content().innerHTML = `
      <h1 class="ba-title">Üye profili inceleme</h1>
      <p class="ba-sub">Özel mesajlara yalnızca seçtiğin üyenin profili üzerinden, somut bir inceleme gerekçesiyle eriş.</p>
      <div class="bmp-warning">Bu işlem seçilen üyenin taraf olduğu konuşmalardaki iki tarafın mesajlarını gösterir ve denetim kaydı oluşturur. Liste kendiliğinden açılmaz; her incelemede en az 20 karakterlik gerekçe zorunludur. Erişimi yalnızca yetkili sahip hesabı kullanabilir.</div>
      <div class="bmp-toolbar"><input id="bmp-search" class="bmp-input" placeholder="Rumuz veya görünen ad ara"><button id="bmp-search-btn" class="bmp-btn">Üyeleri getir</button></div>
      <div id="bmp-results" class="bmp-muted">Üye listesi yükleniyor…</div>`;
    $("#bmp-search-btn").onclick=()=>loadMembers().catch(showError);
    $("#bmp-search").addEventListener("keydown",e=>{if(e.key==="Enter")loadMembers().catch(showError)});
    await loadMembers();
  }
  async function loadMembers(){
    const box=$("#bmp-results"); if(!box) return;
    box.textContent="Üyeler getiriliyor…";
    const {data,error}=await supabase.rpc("bravic_admin_list_members",{p_query:$("#bmp-search")?.value||""});
    if(error) throw error;
    currentMembers=Array.isArray(data)?data:[];
    box.innerHTML=table(currentMembers);
    box.querySelectorAll("[data-member-index]").forEach(b=>b.onclick=()=>showMember(currentMembers[Number(b.dataset.memberIndex)]));
  }
  function showError(error){
    const box=content(); if(!box)return;
    box.insertAdjacentHTML("afterbegin",`<div class="bmp-warning">İşlem tamamlanamadı: ${esc(error?.message||error)}</div>`);
  }
  function showMember(member){
    const box=content(); if(!box)return;
    box.innerHTML=`
      <h1 class="ba-title">@${esc(member.handle)} profili</h1>
      <p class="ba-sub">${esc(member.display_name||"")} · Üyelik: ${date(member.created_at)}</p>
      <div class="bmp-warning">İnceleme yalnızca bu üyenin gönderdiği veya aldığı mesajları kapsar. İki tarafın mesajları birlikte görüntülenir. Gerekçe ve erişim bilgisi denetim kayıtlarına işlenir. Acil olmayan merak veya rutin kontrol amacıyla mesaj incelemesi yapma.</div>
      <div class="bmp-card">
        <label class="bmp-muted" for="bmp-reason">İnceleme gerekçesi (en az 20 karakter)</label>
        <textarea id="bmp-reason" class="bmp-textarea" minlength="20" maxlength="2000" placeholder="Somut şikâyet, güvenlik olayı veya doğrulanmış inceleme ihtiyacını açıkla."></textarea>
        <label class="bmp-muted" for="bmp-case">Dosya / olay referansı (isteğe bağlı)</label>
        <input id="bmp-case" class="bmp-input" maxlength="200" placeholder="Şikâyet veya olay numarası">
        <div class="bmp-actions"><button id="bmp-review" class="bmp-btn">Mesajları incele</button><button id="bmp-back" class="bmp-btn secondary">Üye listesine dön</button></div>
      </div>
      <div id="bmp-messages"></div>`;
    $("#bmp-back").onclick=()=>openPage().catch(showError);
    $("#bmp-review").onclick=()=>reviewMember(member).catch(showError);
  }
  async function reviewMember(member){
    const reason=$("#bmp-reason").value.trim();
    const caseReference=$("#bmp-case").value.trim()||null;
    if(reason.length<20){$("#bmp-reason").focus();throw new Error("İnceleme gerekçesi en az 20 karakter olmalı.");}
    const button=$("#bmp-review");button.disabled=true;button.textContent="Kayıt ve mesajlar getiriliyor…";
    try{
      const {data,error}=await supabase.rpc("bravic_admin_read_member_messages",{
        p_member_id:member.id,p_reason:reason,p_case_reference:caseReference,p_limit:100
      });
      if(error) throw error;
      const messages=Array.isArray(data)?data:[];
      messages.sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
      const target=$("#bmp-messages");
      target.innerHTML=`<h2 class="ba-title" style="font-size:19px;margin-top:18px">İnceleme sonucu</h2><p class="bmp-muted">@${esc(member.handle)} · ${messages.length} mesaj · kronolojik sıralama</p>`+
        (messages.map(m=>`<article class="bmp-message"><small>${m.sender_id===member.id?"Seçilen üye":"Diğer katılımcı"} · ${esc(m.sender_id)} · ${date(m.created_at)}</small>${esc(m.body)}</article>`).join("")||'<div class="bmp-card bmp-muted">Bu üyeyle ilişkili mesaj bulunamadı.</div>');
      target.scrollIntoView({behavior:"smooth",block:"start"});
    } finally {button.disabled=false;button.textContent="Mesajları incele";}
  }
  function install(){
    const b=navButton();
    if(b && !b.dataset.bmpReady){b.dataset.bmpReady="1";b.addEventListener("click",openPage);}
  }
  const observer=new MutationObserver(install);
  observer.observe(document.documentElement,{childList:true,subtree:true});
  install();
})();