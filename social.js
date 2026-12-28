import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

(() => {
  "use strict";
  const supabase = createClient(
    "https://xtgnirltspccqyqylfco.supabase.co",
    "sb_publishable_EMdWOB07xK46CZ8QHjqdFg_Qb3tro9V"
  );
  const $ = (s, root=document) => root.querySelector(s);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast = msg => {
    const el=$("#toast");
    if(el){el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2800);}
  };
  async function member(){
    const {data}=await supabase.auth.getSession();
    if(!data.session?.user || data.session.user.is_anonymous){
      document.querySelector('[data-open-modal="signup"]')?.click();
      toast("Arkadaşlık ve sohbet için üye girişi yapmalısın.");
      return null;
    }
    return data.session;
  }
  function modal(title, desc, html){
    $("#modalTitle").textContent=title;
    $("#modalText").textContent=desc;
    $("#modalExtra").innerHTML=html;
    $("#modal").classList.add("is-open");
    $("#modal").setAttribute("aria-hidden","false");
    document.body.style.overflow="hidden";
  }
  const close=()=>{$("#modal").classList.remove("is-open");$("#modal").setAttribute("aria-hidden","true");document.body.style.overflow="";};
  function injectStyles(){
    if($("#bravicSocialStyles"))return;
    const st=document.createElement("style");st.id="bravicSocialStyles";
    st.textContent=`
      .social-tabs{display:flex;gap:7px;margin:12px 0 16px;flex-wrap:wrap}
      .social-tabs button{border:1px solid #393447;background:#211e2d;color:#d8d2e8;padding:8px 12px;border-radius:9px;font-size:12px}
      .social-tabs button.active{background:#47366f;border-color:#8e75d0}
      .social-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 2px;border-bottom:1px solid #343140;font-size:13px}
      .social-row small{display:block;color:#898598;font-size:10px;margin-top:3px}
      .social-search,.chat-send{display:flex;gap:8px;margin:10px 0}
      .social-search input,.chat-send textarea{flex:1;min-width:0;background:#11111a;color:#fff;border:1px solid #3a3548;border-radius:10px;padding:11px;font:inherit}
      .chat-thread{height:min(48vh,390px);overflow:auto;display:flex;flex-direction:column;gap:9px;padding:12px 3px;margin:10px 0;border:1px solid #332f40;border-radius:12px;background:#12121b}
      .chat-bubble{max-width:84%;padding:9px 12px;border-radius:12px;font-size:12px;overflow-wrap:anywhere}
      .chat-bubble p{margin:0;color:#f2eff8}.chat-bubble small{display:block;color:#aaa5b6;font-size:9px;margin-top:5px}
      .chat-bubble.mine{align-self:flex-end;background:#46366e}.chat-bubble.theirs{align-self:flex-start;background:#292735}
      .chat-send{align-items:flex-end}.chat-send textarea{resize:vertical}
      .signed-in-label{max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      @media(max-width:720px){.chat-thread{height:43vh}.social-search{flex-wrap:wrap}.social-search input{flex-basis:100%}}
    `;
    document.head.append(st);
  }
  async function showFriends(tab="friends"){
    const s=await member();if(!s)return;const uid=s.user.id;
    const [requests,friends]=await Promise.all([
      supabase.from("friend_requests").select("id,sender_id,profiles!friend_requests_sender_id_fkey(id,handle)").eq("recipient_id",uid).eq("status","pending").order("created_at",{ascending:false}),
      supabase.from("friend_requests").select("sender_id,recipient_id,profiles!friend_requests_sender_id_fkey(id,handle),recipient:profiles!friend_requests_recipient_id_fkey(id,handle)").eq("status","accepted").or(`sender_id.eq.${uid},recipient_id.eq.${uid}`)
    ]);
    if(requests.error||friends.error){toast("Arkadaş listesi yüklenemedi.");return;}
    const list=(friends.data||[]).map(x=>x.sender_id===uid?x.recipient:x.profiles).filter(Boolean);
    const friendHtml=list.map(p=>`<div class="social-row"><b>@${esc(p.handle)}</b><button class="btn btn-primary" data-chat="${p.id}">Mesaj</button></div>`).join("")||'<p class="auth-note">Henüz arkadaşın yok. Kişi bul sekmesinden rumuz ara.</p>';
    const reqHtml=(requests.data||[]).map(x=>`<div class="social-row"><b>@${esc(x.profiles?.handle||"üye")}</b><span><button class="btn btn-primary" data-accept="${x.id}">Kabul</button> <button class="btn btn-quiet" data-reject="${x.id}">Reddet</button></span></div>`).join("")||'<p class="auth-note">Bekleyen istek yok.</p>';
    modal("Arkadaşlar","Özel mesaj yalnızca kabul edilmiş arkadaşlar arasında kullanılabilir.",`
      <div class="social-tabs">
        <button data-tab="friends" class="${tab==="friends"?"active":""}">Arkadaşlar</button>
        <button data-tab="requests" class="${tab==="requests"?"active":""}">İstekler${requests.data?.length?` (${requests.data.length})`:""}</button>
        <button data-tab="find" class="${tab==="find"?"active":""}">Kişi bul</button>
      </div>
      <div id="socialContent">${tab==="friends"?friendHtml:tab==="requests"?reqHtml:'<form id="findForm" class="social-search"><input name="handle" placeholder="Rumuz ara" minlength="3" required><button class="btn btn-primary">Ara</button></form><div id="findResults"></div>'}</div>`);
    $("#modalExtra").querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>showFriends(b.dataset.tab));
    $("#modalExtra").querySelectorAll("[data-accept],[data-reject]").forEach(b=>b.onclick=async()=>{
      const accept=b.hasAttribute("data-accept");
      const {error}=await supabase.from("friend_requests").update({status:accept?"accepted":"rejected",updated_at:new Date().toISOString()}).eq("id",b.dataset[accept?"accept":"reject"]);
      if(error)toast(error.message);else showFriends("requests");
    });
    $("#modalExtra").querySelectorAll("[data-chat]").forEach(b=>b.onclick=()=>openChat(b.dataset.chat));
    const form=$("#findForm");
    if(form)form.onsubmit=async e=>{
      e.preventDefault();const handle=new FormData(form).get("handle").trim().replace(/^@/,"");
      const box=$("#findResults");box.textContent="Aranıyor…";
      const {data,error}=await supabase.from("profiles").select("id,handle").ilike("handle",handle).neq("id",uid).limit(10);
      if(error){box.textContent="Arama yapılamadı.";return;}
      box.innerHTML=(data||[]).map(p=>`<div class="social-row"><b>@${esc(p.handle)}</b><button class="btn btn-primary" data-add="${p.id}">İstek gönder</button></div>`).join("")||'<p class="auth-note">Bu rumuzla üye bulunamadı.</p>';
      box.querySelectorAll("[data-add]").forEach(b=>b.onclick=async()=>{
        const {error}=await supabase.from("friend_requests").insert({sender_id:uid,recipient_id:b.dataset.add});
        if(error)toast(/duplicate|unique/i.test(error.message)?"Zaten bekleyen bir istek veya arkadaşlığın var.":error.message);
        else{b.disabled=true;b.textContent="Gönderildi";toast("Arkadaşlık isteği gönderildi.");}
      });
    };
  }
  async function openChat(otherId){
    const s=await member();if(!s)return;const uid=s.user.id;
    const {data:person,error:pe}=await supabase.from("profiles").select("handle").eq("id",otherId).single();
    if(pe){toast("Profil bulunamadı.");return;}
    const {data:messages,error}=await supabase.from("direct_messages").select("id,sender_id,body,created_at,read_at").or(`and(sender_id.eq.${uid},recipient_id.eq.${otherId}),and(sender_id.eq.${otherId},recipient_id.eq.${uid})`).order("created_at").limit(100);
    if(error){toast("Sohbet açılamadı: "+error.message);return;}
    await supabase.from("direct_messages").update({read_at:new Date().toISOString()}).eq("sender_id",otherId).eq("recipient_id",uid).is("read_at",null);
    const rows=(messages||[]).map(m=>`<div class="chat-bubble ${m.sender_id===uid?"mine":"theirs"}"><p>${esc(m.body)}</p><small>${new Date(m.created_at).toLocaleString("tr-TR")}${m.sender_id===uid&&m.read_at?" · Okundu":""}</small></div>`).join("")||'<p class="auth-note">Henüz mesaj yok. Sohbeti başlat.</p>';
    modal("@"+person.handle,"Yalnızca kabul edilmiş arkadaşlarınla özel mesajlaşabilirsin.",`
      <button class="text-button" id="backFriends">← Arkadaşlara dön</button>
      <div class="chat-thread" id="chatThread">${rows}</div>
      <form id="sendChat" class="chat-send"><textarea name="body" rows="2" maxlength="4000" required placeholder="Mesajını yaz…"></textarea><button class="btn btn-primary">Gönder</button></form>`);
    $("#backFriends").onclick=()=>showFriends();
    const thread=$("#chatThread");thread.scrollTop=thread.scrollHeight;
    $("#sendChat").onsubmit=async e=>{
      e.preventDefault();const form=e.currentTarget,body=new FormData(form).get("body").trim();if(!body)return;
      const btn=form.querySelector("button");btn.disabled=true;
      const {error}=await supabase.from("direct_messages").insert({sender_id:uid,recipient_id:otherId,body});
      if(error)toast(error.message);else openChat(otherId);
      btn.disabled=false;
    };
  }
  function addNavigation(){
    const side=$(".sidebar .side-section");
    if(side&&!$("#bravicFriendsNav")){
      const b=document.createElement("button");b.id="bravicFriendsNav";b.className="side-link";b.type="button";b.textContent="♧  Arkadaşlar";b.style.cssText="width:100%;border:0;background:transparent;text-align:left";b.onclick=()=>showFriends();side.append(b);
    }
    const mobile=$(".mobile-nav");
    if(mobile&&!$("#bravicFriendsMobile")){
      const b=document.createElement("button");b.id="bravicFriendsMobile";b.innerHTML='♧<small>Arkadaşlar</small>';b.onclick=()=>showFriends();mobile.insertBefore(b,mobile.lastElementChild);
    }
  }
  injectStyles();addNavigation();
  new MutationObserver(addNavigation).observe(document.body,{childList:true,subtree:true});
  const observer=new MutationObserver(()=>{
    const t=$("#modalExtra");
    if(t)t.querySelectorAll(".auth-note").forEach(p=>{if(p.textContent.includes("Anonim paylaşım yalnızca yorumlarda kullanılabilir"))p.textContent="Tüm entry’ler rumuzla yayınlanır. Anonim paylaşım bulunmaz.";});
  });
  observer.observe($("#modalExtra"),{childList:true,subtree:true});
})();
