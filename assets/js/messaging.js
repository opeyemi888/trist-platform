(()=>{const FUNCTION_ID="trist-messaging";const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));async function call(client,action,data={}){const fn=new Appwrite.Functions(client);const ex=await fn.createExecution({functionId:FUNCTION_ID,body:JSON.stringify({action,...data}),path:"/",method:"POST",async:false});let out={};try{out=JSON.parse(ex.responseBody||"{}");}catch(_){}if(ex.responseStatusCode>=400)throw new Error(out.error||"Messaging request failed.");return out;}async function start(client,recipientId,{type="customer_provider",serviceId="",subject=""}={}){const out=await call(client,"start",{recipientId,conversationType:type,serviceId,subject});location.href="?view=chat&conversation="+encodeURIComponent(out.conversation.$id);}async function mountConversation(root,client,user){root.innerHTML='<div class="chat-page-heading"><div><div class="eyebrow">STAY CONNECTED</div><h1>Messages</h1><p class="muted">Your conversations, agreements and project updates.</p></div></div><div class="messages-search"><span>⌕</span><input id="trist-conversation-search" type="search" placeholder="Search conversations"></div><div class="messages-filter-tabs"><button class="is-active" type="button" data-filter="all">All</button><button type="button" data-filter="unread">Unread</button><button type="button" data-filter="active">Active Projects</button><button type="button" data-filter="archived">Archived</button></div><div class="chat-layout trist-chat-inbox"><aside class="chat-sidebar"><div class="chat-inbox-heading"><h2>Chats</h2><span>Recent conversations</span></div><div id="trist-chat-list" class="chat-list">Loading conversations…</div></aside><section class="chat-main"><div id="trist-chat-thread" class="chat-thread"><div class="chat-empty-state"><div class="chat-empty-icon">✉</div><b>Your messages live here</b><span>Select a conversation to continue.</span></div></div></section></div>';const list=root.querySelector("#trist-chat-list"),thread=root.querySelector("#trist-chat-thread"),search=root.querySelector("#trist-conversation-search");let conversations=[];async function open(id){const c=conversations.find(x=>x.$id===id);if(!c)return;const peerName=c.peer_name||c.name||c.other_participant_name||"Name not provided";let peerAvatar="";if(c.peer_avatar_file_id){try{peerAvatar=String(new Appwrite.Storage(client).getFileView({bucketId:"trist-provider-proof",fileId:c.peer_avatar_file_id}));}catch(_){}}thread.innerHTML='<div class="chat-thread-head"><button id="trist-chat-back" class="chat-back-button" type="button" aria-label="Back to conversations">‹</button><div class="chat-contact-avatar">'+(peerAvatar?'<img src="'+esc(peerAvatar)+'" alt="" loading="lazy">':'<span>'+esc(peerName.slice(0,1).toUpperCase())+'</span>')+(c.peer_is_online===true?'<i class="messages-online-dot" aria-label="Online"></i>':"")+'</div><div class="chat-contact-copy"><b>'+esc(peerName)+'</b><span>'+(c.peer_is_online===true?"Online":(c.conversation_type==="provider_collaboration"?"Provider collaboration":"Service enquiry"))+'</span></div>'+(c.conversation_type==="customer_provider"?'<button id="trist-add-project" type="button" class="secondary-btn">Add chat to project</button>':'')+'</div><section id="trist-proposal-panel"></section><div id="trist-message-list" class="message-list">Loading messages…</div><form id="trist-message-form" class="message-composer"><textarea id="trist-message-text" rows="2" maxlength="5000" placeholder="Write a message…" required></textarea><button class="primary-btn">Send</button></form><p id="trist-chat-error" class="muted" role="status"></p>';root.querySelector(".chat-layout").classList.add("is-thread-open");const back=thread.querySelector("#trist-chat-back");if(back)back.onclick=()=>{root.querySelector(".chat-layout").classList.remove("is-thread-open");history.replaceState(null,"","?view=chat");};const box=thread.querySelector("#trist-message-list"),proposalPanel=thread.querySelector("#trist-proposal-panel"),addProject=thread.querySelector("#trist-add-project");async function renderProposal(){if(!proposalPanel)return;try{const found=await call(client,"proposal_get",{conversationId:id}),p=(found.proposals||[]).find(x=>x.status!=="cancelled");if(!p){proposalPanel.innerHTML="";if(addProject){addProject.textContent="Add chat to project";addProject.disabled=false;addProject.onclick=async()=>{addProject.disabled=true;addProject.textContent="Preparing proposal…";try{const out=await call(client,"proposal_create",{conversationId:id});await renderProposal();if(out.aiStatus==="error"||out.aiStatus==="unavailable")notify(out.proposal.ai_summary||"AI extraction unavailable. Complete the proposal manually.","error");}catch(e){notify(e.message||"Could not prepare the project proposal.","error");addProject.disabled=false;addProject.textContent="Add chat to project";}};}return;}let t={};try{t=JSON.parse(p.terms_json||"{}");}catch(_){}const customerAccepted=Number(p.customer_accepted_version)===Number(p.version),providerAccepted=Number(p.provider_accepted_version)===Number(p.version),both=customerAccepted&&providerAccepted,editable=p.status==="awaiting_acceptance";if(addProject){addProject.textContent="Project proposal · v"+p.version;addProject.disabled=true;}const amount=t.totalAmount==null?"":t.totalAmount,initial=t.initialPaymentAmount==null?"":t.initialPaymentAmount;proposalPanel.innerHTML='<section class="page-panel project-proposal-card"><div class="profile-row"><b>Project agreement · Version '+esc(p.version)+'</b><span>'+esc(p.status.replaceAll("_"," "))+'</span></div><p class="muted">'+esc(p.ai_summary||"Review and confirm the agreed project terms.")+'</p>'+(editable?'<form id="trist-proposal-form"><div class="form-field"><label>Project title</label><input name="title" maxlength="180" required value="'+esc(t.title||p.title||"")+'"></div><div class="form-field"><label>Agreed scope of work</label><textarea name="scope" rows="4" maxlength="12000" required>'+esc(t.scope||"")+'</textarea></div><div class="form-field"><label>Total agreed price</label><input name="totalAmount" type="number" min="0.01" step="0.01" required value="'+esc(amount)+'"></div><div class="form-field"><label>Currency</label><input name="currency" maxlength="8" required placeholder="e.g. NGN or USD" value="'+esc(t.currency||"")+'"></div><div class="form-field"><label>Payment arrangement</label><select name="paymentMode"><option value="full" '+(t.paymentMode==="full"?"selected":"")+'>Full payment upfront</option><option value="part" '+(t.paymentMode==="part"?"selected":"")+'>Part-payment first</option></select></div><div class="form-field"><label>Initial payment required before work starts</label><input name="initialPaymentAmount" type="number" min="0.01" step="0.01" required value="'+esc(initial)+'"></div><div class="form-field"><label>Expected delivery date (optional)</label><input name="deadline" type="date" value="'+esc(t.deadline?String(t.deadline).slice(0,10):"")+'"></div><div class="form-field"><label>Remaining balance schedule (if part-payment)</label><textarea name="paymentSchedule" rows="2" maxlength="1500">'+esc(t.paymentSchedule||"")+'</textarea></div><button class="primary-btn" type="submit">Save agreement terms</button></form>':'<p>'+esc(t.scope||"Scope not provided")+'</p><p><b>Total:</b> '+esc(t.currency||"")+' '+esc(amount||"Not set")+'</p><p><b>Initial payment:</b> '+esc(t.currency||"")+' '+esc(initial||"Not set")+' · '+esc(t.paymentMode||"Not agreed")+'</p><p><b>Delivery:</b> '+esc(t.deadline?new Date(t.deadline).toLocaleDateString():"Not specified")+'</p><p><b>Balance schedule:</b> '+esc(t.paymentSchedule||"Not specified")+'</p>')+'<div class="profile-row"><span>Customer acceptance</span><b>'+(customerAccepted?"Accepted":"Waiting")+'</b></div><div class="profile-row"><span>Provider acceptance</span><b>'+(providerAccepted?"Accepted":"Waiting")+'</b></div>'+(editable?'<button id="trist-proposal-accept" class="primary-btn" type="button" '+((user.$id===p.customer_id?customerAccepted:providerAccepted)?"disabled":"")+'>'+(user.$id===p.customer_id?(customerAccepted?"You accepted this version":"Accept agreement"):(providerAccepted?"You accepted this version":"Accept agreement"))+'</button>':'')+(both?'<p class="muted">Both parties accepted this exact version. Payment must now be completed and independently verified before the project can become active.</p>':'')+(p.status==="awaiting_payment"?'<p class="muted">Awaiting verified customer payment. This is not an active project yet; the provider cannot start work.</p>':'')+(p.payment_verified===true||String(p.payment_status||"").toLowerCase()==="verified"?'<div class="trist-escrow-card"><strong>Payment protected</strong><p>'+esc(t.currency||"") +' '+esc(initial||amount)+' funded · Payment independently verified.</p>'+(p.project_id?'<a class="text-link" href="?view=project&project='+encodeURIComponent(p.project_id)+'">View project →</a>':'')+'</div>':'')+'</section>';const form=proposalPanel.querySelector("#trist-proposal-form");if(form)form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector("button");b.disabled=true;const fd=new FormData(form),terms=Object.fromEntries(fd.entries());try{await call(client,"proposal_update",{proposalId:p.$id,terms});notify("Agreement updated. Both parties must accept the new version.","success");await renderProposal();}catch(x){notify(x.message||"Could not update agreement.","error");b.disabled=false;}};const accept=proposalPanel.querySelector("#trist-proposal-accept");if(accept)accept.onclick=async()=>{accept.disabled=true;try{await call(client,"proposal_accept",{proposalId:p.$id,version:p.version});notify("Your acceptance was recorded.","success");await renderProposal();await refresh();}catch(x){notify(x.message||"Could not accept agreement.","error");accept.disabled=false;}};}catch(e){proposalPanel.innerHTML='<p class="muted">Project proposal could not be loaded: '+esc(e.message||"Try again")+'</p>';}}await renderProposal();async function refresh(){const result=await call(client,"messages",{conversationId:id});box.innerHTML=result.messages.length?result.messages.map(m=>'<article class="message-bubble '+(m.sender_id===user.$id?"mine":"theirs")+'"><p>'+esc(m.body).replace(/\n/g,"<br>")+'</p><time>'+new Date(m.$createdAt).toLocaleString()+'</time></article>').join(""):'<div class="empty-state">No messages yet. Start the conversation.</div>';box.scrollTop=box.scrollHeight;}await refresh();thread.querySelector("#trist-message-form").onsubmit=async e=>{e.preventDefault();const input=thread.querySelector("#trist-message-text"),button=e.submitter,err=thread.querySelector("#trist-chat-error"),value=input.value.trim();if(!value)return;button.disabled=true;try{await call(client,"send",{conversationId:id,text:value});input.value="";await refresh();}catch(x){err.textContent=x.message||"Message could not be sent.";}button.disabled=false;};history.replaceState(null,"","?view=chat&conversation="+encodeURIComponent(id));}
try{const result=await call(client,"list");conversations=result.conversations||[];let activeFilter="all";const filterButtons=root.querySelectorAll("[data-filter]");const renderList=(items)=>{list.innerHTML=items.length?items.map(c=>{const name=c.peer_name||c.name||c.other_participant_name||"Name not provided";let avatar="";if(c.peer_avatar_file_id){try{avatar=String(new Appwrite.Storage(client).getFileView({bucketId:"trist-provider-proof",fileId:c.peer_avatar_file_id}));}catch(_){}}return '<button class="chat-list-item '+(c.$id===new URLSearchParams(location.search).get("conversation")?"selected":"")+'" data-id="'+esc(c.$id)+'"><span class="chat-list-avatar">'+(avatar?'<img src="'+esc(avatar)+'" alt="" loading="lazy">':esc(name.slice(0,1).toUpperCase()))+(c.peer_is_online===true?'<i class="messages-online-dot" aria-label="Online"></i>':"")+'</span><span class="chat-list-copy"><span class="chat-list-top"><b>'+esc(name)+'</b><time>'+esc(c.$updatedAt?new Date(c.$updatedAt).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}):"")+'</time></span><small>'+esc(c.subject||c.status||"Conversation")+'</small></span></button>';}).join(""):'<div class="empty-state">No conversations yet. Contact a provider or collaborator to start one.</div>';list.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>open(b.dataset.id));};const applyFilters=()=>{let items=conversations;if(activeFilter==="unread")items=items.filter(c=>Number(c.unread_count||c.unreadCount||0)>0||c.has_unread===true);if(activeFilter==="active")items=items.filter(c=>!!c.project_id||c.conversation_type==="customer_provider"&&String(c.status||"").toLowerCase()!=="archived");if(activeFilter==="archived")items=items.filter(c=>String(c.status||"").toLowerCase()==="archived");if(search)items=items.filter(c=>String((c.peer_name||c.name||"")+" "+(c.subject||"")).toLowerCase().includes(search.value.toLowerCase()));renderList(items);};filterButtons.forEach(b=>b.onclick=()=>{activeFilter=b.dataset.filter;filterButtons.forEach(x=>x.classList.toggle("is-active",x===b));applyFilters();});applyFilters();if(search)search.oninput=applyFilters;const wanted=new URLSearchParams(location.search).get("conversation");if(wanted&&conversations.some(x=>x.$id===wanted))await open(wanted);if(client.subscribe){client.subscribe("tablesdb.trist_marketplace.tables.messages.rows",async event=>{const active=new URLSearchParams(location.search).get("conversation");if(active&&event.payload&&event.payload.conversation_id===active){try{const result=await call(client,"messages",{conversationId:active}),box=thread.querySelector("#trist-message-list");if(box){box.innerHTML=result.messages.map(m=>'<article class="message-bubble '+(m.sender_id===user.$id?"mine":"theirs")+'"><p>'+esc(m.body).replace(/\n/g,"<br>")+'</p><time>'+new Date(m.$createdAt).toLocaleString()+'</time></article>').join("");box.scrollTop=box.scrollHeight;}}catch(_){}}});}}catch(e){list.textContent=e.message||"Could not load conversations.";}}
async function mount(root,client,user){
 const params=new URLSearchParams(location.search);
 if(params.get("conversation"))return mountConversation(root,client,user);
 const shell=root.closest(".app-shell");
 if(shell){
  shell.classList.add("trist-inbox-active");
  shell.classList.remove("drawer-open");
  const drawer=shell.querySelector(".dashboard-drawer");
  if(drawer)drawer.setAttribute("aria-hidden","true");
 }
 root.classList.add("messages-inbox-screen");
 const isProvider=location.pathname.includes("provider-coming-soon");
 const profileHref=isProvider?"?view=profile":"?view=profile";
 const demoItems=[
  {id:"demo-adaeze-obi",name:"Adaeze Obi",service:"Logo design for Yemzy Technology",preview:"I have uploaded the first preview",time:"10:24 AM",unread:2,status:"Escrow funded",avatar:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=180&h=180&q=88",isDemo:true,isActive:true},
  {id:"demo-tunde-bello",name:"Tunde Bello",service:"Website for Yemzy Technology",preview:"The homepage is ready for review",time:"9:41 AM",unread:0,status:"Agreement pending",avatar:"https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=180&h=180&q=88",isDemo:true,isActive:true}
 ];
 const dismissedKey="trist-dismissed-demo-conversations";
 const readDismissed=()=>{try{const value=JSON.parse(localStorage.getItem(dismissedKey)||"[]");return Array.isArray(value)?value:[];}catch(_){return[];}};
 root.innerHTML=
  '<div class="messages-inbox">'+
   '<header class="messages-brandbar">'+
    '<a class="messages-brand" href="'+(isProvider?"../provider-coming-soon/":"../marketplace/")+'" aria-label="TRIST home"><img src="../assets/trist-logo.svg" alt="TRIST"></a>'+
    '<div class="messages-brand-actions">'+
     '<button class="messages-icon-link" type="button" data-focus-search aria-label="Search conversations" title="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></button>'+
     '<a class="messages-icon-link" href="?view=market" aria-label="New message" title="New message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></a>'+
    '</div>'+
   '</header>'+
   '<section class="messages-heading"><h1>Messages</h1><p>Talk to the people you\'re working with.</p></section>'+
   '<label class="messages-search-box"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="messages-inbox-search" type="search" placeholder="Search conversations" autocomplete="off" aria-label="Search conversations"></label>'+
   '<div class="messages-filter-tabs" role="tablist" aria-label="Filter conversations">'+
    '<button class="is-active" type="button" role="tab" aria-selected="true" data-filter="all">All</button>'+
    '<button type="button" role="tab" aria-selected="false" data-filter="unread">Unread</button>'+
    '<button type="button" role="tab" aria-selected="false" data-filter="projects">Active Projects</button>'+
    '<button type="button" role="tab" aria-selected="false" data-filter="archived">Archived</button>'+
   '</div>'+
   '<div class="messages-conversation-list" id="messages-conversation-list" aria-live="polite"><div class="messages-loading">Loading conversations…</div></div>'+
   '<nav class="messages-bottom-nav" aria-label="Main navigation">'+
    '<a href="?view=home" data-nav="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg><span>Home</span></a>'+
    '<a href="?view=market" data-nav="market"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg><span>Explore</span></a>'+
    '<a href="?view=projects" data-nav="projects"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M8 5V3h8v2M3 10h18"/></svg><span>Projects</span></a>'+
    '<a class="is-active" href="?view=chat" data-nav="chat" aria-current="page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.8-3A7.5 7.5 0 1 1 20 11.5Z"/><path d="M8 11h8M8 14h5"/></svg><span>Messages</span></a>'+
    '<a href="'+profileHref+'" data-nav="profile"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><span>Profile</span></a>'+
   '</nav>'+
  '</div>';
 const list=root.querySelector("#messages-conversation-list");
 const search=root.querySelector("#messages-inbox-search");
 const focusSearch=root.querySelector("[data-focus-search]");
 const filterButtons=[...root.querySelectorAll("[data-filter]")];
 let realConversations=[],demoVisible=[],activeFilter="all",profileByOwner=new Map(),messageByConversation=new Map(),activityByConversation=new Map(),proposalByConversation=new Map(),projectByConversation=new Map();
 const dateLabel=value=>{
  if(!value)return"";
  const date=new Date(value);if(Number.isNaN(date.getTime()))return"";
  const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate()),day=new Date(date.getFullYear(),date.getMonth(),date.getDate());
  const diff=Math.round((today-day)/86400000);
  if(diff===0)return date.toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
  if(diff===1)return"Yesterday";
  return date.toLocaleDateString([], {month:"short",day:"numeric"});
 };
 const humanStatus=value=>String(value||"").replace(/[_-]+/g," ").replace(/\b\w/g,x=>x.toUpperCase());
 const initials=value=>String(value||"T").trim().split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase()||"T";
 const avatarMarkup=(name,online,avatarUrl,fileId)=>{
  let image=String(avatarUrl||"");
  if(!image&&fileId){try{image=String(new Appwrite.Storage(client).getFileView({bucketId:"trist-provider-proof",fileId}));}catch(_){}}
  return '<span class="messages-avatar">'+(image?'<img src="'+esc(image)+'" alt="" loading="lazy">':'<span class="messages-avatar-fallback">'+esc(initials(name))+'</span>')+(online?'<i class="messages-online-dot" aria-label="Online"></i>':"")+'</span>';
 };
 const statusFor=c=>{
  const project=projectByConversation.get(c.$id),proposal=proposalByConversation.get(c.$id);
  if(project){
   if(project.payment_verified===true||String(project.payment_status||"").toLowerCase()==="verified")return"Escrow funded";
   return project.status?"Project · "+humanStatus(project.status):"";
  }
  if(proposal){
   const status=String(proposal.status||"").toLowerCase();
   if(proposal.payment_verified===true||String(proposal.payment_status||"").toLowerCase()==="verified")return"Escrow funded";
   if(status==="awaiting_acceptance")return"Agreement pending";
   if(status==="awaiting_payment")return"Payment pending";
   if(status==="active")return"Project active";
   return proposal.status?"Agreement · "+humanStatus(proposal.status):"";
  }
  return"";
 };
 const isUnread=c=>Number(c.unread_count??c.unreadCount??0)>0||c.has_unread===true;
 const isArchived=c=>String(c.status||"").toLowerCase()==="archived"||c.is_archived===true;
 const hasProject=c=>!!(c.project_id||projectByConversation.has(c.$id)||proposalByConversation.has(c.$id));
 const cardMarkup=c=>{
  const demo=!!c.isDemo;
  const proposal=demo?null:proposalByConversation.get(c.$id);
  const project=demo?null:projectByConversation.get(c.$id);
  const service=demo?c.service:(project?.title||proposal?.title||c.subject||"");
  const message=demo?null:messageByConversation.get(c.$id);
  const preview=demo?c.preview:(message?.body||(proposal?"Project proposal sent for review":""));
  const activity=demo?null:activityByConversation.get(c.$id);
  const time=demo?c.time:dateLabel(activity?.$createdAt||message?.$createdAt||c.$updatedAt||c.$createdAt);
  const unreadCount=demo?Number(c.unread||0):Number(c.unread_count??c.unreadCount??0);
  const unread=demo?unreadCount>0:isUnread(c);
  const name=demo?c.name:(c.name||c.peer_name||c.other_participant_name||"Name unavailable");
  const peerId=(c.participant_ids||[]).find(id=>id!==user.$id);
  const peerProfile=profileByOwner.get(peerId)||{};
  const avatar=demo
   ?'<span class="messages-avatar"><img src="'+esc(c.avatar)+'" alt="'+esc(c.name)+' demo profile" loading="eager" referrerpolicy="no-referrer">'+'</span>'
   :avatarMarkup(name,c.is_online===true||c.peer_is_online===true,peerProfile.avatar_url,c.peer_avatar_file_id||peerProfile.avatar_file_id);
  const status=demo?c.status:statusFor(c);
  const unreadBadge=unreadCount>0?'<span class="messages-unread-badge">'+esc(unreadCount>99?"99+":unreadCount)+'</span>':(unread?'<i class="messages-unread-dot" aria-label="Unread"></i>':"");
  const content=
   '<span class="messages-card-avatar">'+avatar+'</span>'+
   '<span class="messages-card-copy">'+
    '<span class="messages-card-title"><b>'+esc(name)+'</b>'+(demo?'<span class="messages-demo-tag">DEMO</span>':"")+'</span>'+
    (service?'<span class="messages-project-title">'+esc(service)+'</span>':"")+
    (preview?'<span class="messages-preview">'+esc(preview)+'</span>':"")+
    (status?'<span class="messages-project-pill">'+esc(status)+'</span>':"")+
   '</span>'+
   '<span class="messages-card-meta">'+(time?'<time>'+esc(time)+'</time>':"")+unreadBadge+(demo?'<button class="messages-demo-dismiss" type="button" data-dismiss="'+esc(c.id)+'" aria-label="Dismiss '+esc(name)+' demo" title="Dismiss demo">×</button>':"")+'</span>';
  return demo
   ?'<article class="messages-conversation-card is-demo '+(unread?"has-unread":"")+'" aria-label="'+esc(name)+' demo preview">'+content+'</article>'
   :'<a class="messages-conversation-card" href="?view=chat&conversation='+encodeURIComponent(c.$id)+'" aria-label="Open conversation with '+esc(name)+'">'+content+'</a>';
 };
 const render=()=>{
  let items=realConversations.length?realConversations:demoVisible;
  if(activeFilter==="unread")items=items.filter(c=>isUnread(c));
  if(activeFilter==="projects")items=items.filter(c=>realConversations.length?hasProject(c):!!c.service);
  if(activeFilter==="archived")items=items.filter(c=>!c.isDemo&&isArchived(c));
  const term=String(search.value||"").trim().toLowerCase();
  if(term)items=items.filter(c=>{
   const name=c.isDemo?c.name:(c.name||c.peer_name||c.other_participant_name||"");
   const preview=c.isDemo?c.preview:(messageByConversation.get(c.$id)?.body||"");
   const service=c.isDemo?c.service:(projectByConversation.get(c.$id)?.title||proposalByConversation.get(c.$id)?.title||c.subject||"");
   return(name+" "+service+" "+preview).toLowerCase().includes(term);
  });
  if(items.length)list.innerHTML=items.map(cardMarkup).join("");
  else{
   const title=activeFilter==="unread"?"No unread conversations":activeFilter==="projects"?"No active project conversations yet":activeFilter==="archived"?"No archived conversations":"No conversations yet";
   list.innerHTML='<div class="messages-empty-state"><span class="messages-empty-icon">✉</span><b>'+title+'</b><p>'+(realConversations.length?"Your conversations will appear here when there is something to show.":"Start a conversation with a provider to see it here.")+'</p>'+(activeFilter==="all"&&!realConversations.length?'<a href="?view=market">Explore services</a>':"")+'</div>';
  }
  list.querySelectorAll("[data-dismiss]").forEach(button=>button.addEventListener("click",()=>{
   const id=button.dataset.dismiss,next=readDismissed();if(!next.includes(id))next.push(id);
   try{localStorage.setItem(dismissedKey,JSON.stringify(next));}catch(_){}
   demoVisible=demoVisible.filter(item=>item.id!==id);render();
  }));
 };
 const load=async()=>{
  list.innerHTML='<div class="messages-loading">Loading conversations…</div>';
  try{
   const result=await call(client,"list");
   const returned=result.conversations||[];
   const seenIds=new Set();
   realConversations=returned.filter(c=>Array.isArray(c.participant_ids)&&c.participant_ids.includes(user.$id)&&c.$id&&!seenIds.has(c.$id)&&seenIds.add(c.$id));
   demoVisible=realConversations.length?[]:demoItems.filter(item=>!readDismissed().includes(item.id));
   messageByConversation=new Map();activityByConversation=new Map();proposalByConversation=new Map();projectByConversation=new Map();profileByOwner=new Map();
   if(realConversations.length){
    const database=new Appwrite.TablesDB(client),Q=Appwrite.Query;
    const ids=realConversations.map(c=>c.$id);
    const peerIds=[...new Set(realConversations.flatMap(c=>(c.participant_ids||[]).filter(id=>id!==user.$id)))];
    const tasks=[
     database.listRows({databaseId:"trist_marketplace",tableId:"messages",queries:[Q.equal("conversation_id",ids),Q.orderDesc("$createdAt"),Q.limit(500)]}).catch(()=>({rows:[]})),
     peerIds.length?database.listRows({databaseId:"trist_marketplace",tableId:"account_profiles",queries:[Q.equal("owner_id",peerIds),Q.limit(100)]}).catch(()=>({rows:[]})):Promise.resolve({rows:[]}),
     peerIds.length?database.listRows({databaseId:"trist_marketplace",tableId:"provider_profiles",queries:[Q.equal("owner_id",peerIds),Q.limit(100)]}).catch(()=>({rows:[]})):Promise.resolve({rows:[]}),
     database.listRows({databaseId:"trist_marketplace",tableId:"project_proposals",queries:[Q.equal("conversation_id",ids),Q.orderDesc("$createdAt"),Q.limit(100)]}).catch(()=>({rows:[]})),
     database.listRows({databaseId:"trist_marketplace",tableId:"projects",queries:[Q.equal("conversation_id",ids),Q.orderDesc("$createdAt"),Q.limit(100)]}).catch(()=>({rows:[]}))
    ];
    const [messages,accounts,providers,proposals,projects]=await Promise.all(tasks);
    for(const message of messages.rows||[]){if(!activityByConversation.has(message.conversation_id))activityByConversation.set(message.conversation_id,message);if(message.message_type!=="system"&&!messageByConversation.has(message.conversation_id))messageByConversation.set(message.conversation_id,message);}
    for(const profile of [...(accounts.rows||[]),...(providers.rows||[])])if(profile.owner_id)profileByOwner.set(profile.owner_id,profile);
    for(const proposal of proposals.rows||[])if(!proposalByConversation.has(proposal.conversation_id)&&proposal.status!=="cancelled")proposalByConversation.set(proposal.conversation_id,proposal);
    for(const project of projects.rows||[])if(project.conversation_id)projectByConversation.set(project.conversation_id,project);
    realConversations=realConversations.map(c=>{
     const peer=(c.participant_ids||[]).find(id=>id!==user.$id),profile=profileByOwner.get(peer)||{};
     return {...c,name:c.peer_name||profile.display_name||profile.full_name||profile.name||c.name||c.other_participant_name||"Name not provided"};
    });
   }
   render();
  }catch(error){
   list.innerHTML='<div class="messages-empty-state is-error"><b>Messages could not be loaded</b><p>'+esc(error.message||"Please try again.")+'</p><button class="messages-retry-button" type="button" id="messages-retry">Try again</button></div>';
   const retry=list.querySelector("#messages-retry");if(retry)retry.onclick=load;
  }
 };
 filterButtons.forEach(button=>button.addEventListener("click",()=>{
  activeFilter=button.dataset.filter;
  filterButtons.forEach(item=>{const active=item===button;item.classList.toggle("is-active",active);item.setAttribute("aria-selected",String(active));});
  render();
 }));
 search.addEventListener("input",render);
 if(focusSearch)focusSearch.onclick=()=>search.focus();
 await load();
 window.setInterval(()=>{if(document.visibilityState==="visible")load();},30000);
 if(client.subscribe)try{client.subscribe("tablesdb.trist_marketplace.tables.messages.rows",()=>load());}catch(_){}
}
async function mountProjects(root,client,user){root.innerHTML='<div class="eyebrow">YOUR WORK</div><h1>Projects</h1><p class="muted">Agreements, payment verification and active work linked to your original chats.</p><div class="project-summary-grid" id="project-summary-grid"><div class="project-summary-card"><strong>—</strong><span>Active</span></div><div class="project-summary-card"><strong>—</strong><span>Protected</span></div><div class="project-summary-card"><strong>—</strong><span>Awaiting you</span></div></div><div class="project-filter-tabs"><button class="is-active" type="button">All</button><button type="button">Active</button><button type="button">Awaiting Action</button><button type="button">Completed</button><button type="button">Disputed</button></div><div id="trist-projects-list">Loading projects…</div>';const out=root.querySelector("#trist-projects-list");try{const data=await call(client,"projects_list"),projects=data.projects||[],proposals=data.proposals||[];const activeCount=projects.filter(p=>/active|in_progress|working|delivery_submitted/i.test(String(p.status||""))).length;const awaitingCount=proposals.filter(p=>/awaiting_acceptance|awaiting_payment/i.test(String(p.status||""))).length;const verifiedCount=projects.filter(p=>p.payment_verified===true||p.payment_status==="verified").length;const summary=root.querySelector("#project-summary-grid");if(summary)summary.innerHTML='<div class="project-summary-card"><strong>'+activeCount+'</strong><span>Active</span></div><div class="project-summary-card"><strong>'+verifiedCount+'</strong><span>Payment verified</span></div><div class="project-summary-card"><strong>'+awaitingCount+'</strong><span>Awaiting you</span></div>';const proposalCards=proposals.map(p=>{let t={};try{t=JSON.parse(p.terms_json||"{}");}catch(_){}return '<article class="page-panel proposal-record" data-status="'+esc(p.status||"pending")+'"><div class="profile-row"><b>'+esc(p.title||"Project proposal")+'</b><span>'+esc(p.status.replaceAll("_"," "))+'</span></div><p class="muted">Agreement v'+esc(p.version)+' · '+esc(t.currency||"")+' '+esc(t.totalAmount??"Price pending")+'</p><p class="muted">'+esc(t.scope||"Complete the scope in the original chat.")+'</p><a class="text-link" href="../'+(location.pathname.includes("provider-coming-soon")?"provider-coming-soon":"marketplace")+'/?view=chat&conversation='+encodeURIComponent(p.conversation_id)+'">Open original conversation →</a>'+(p.status==="awaiting_payment"?'<p class="muted">Both parties accepted. Waiting for verified payment; not active yet.</p>':'')+'</article>';}).join("");const projectCards=projects.map(p=>'<article class="page-panel project-record" data-status="'+esc(p.status||"draft")+'"><div class="profile-row"><b><a class="project-title-link" href="?view=project&project='+encodeURIComponent(p.$id)+'">'+esc(p.title)+' →</a></b><span>'+esc(p.status||"draft")+'</span></div><p class="muted">'+esc(p.currency||"")+' '+esc(p.agreed_amount??"")+'</p><p>'+esc(p.scope||"")+'</p></article>').join("");out.innerHTML=projectCards+proposalCards||'<section class="page-panel"><h2>No projects yet</h2><p class="muted">Start by contacting a provider from the marketplace. When you both agree on the work, add the conversation to a project.</p></section>';const tabs=root.querySelectorAll(".project-filter-tabs button");tabs.forEach((tab,index)=>tab.onclick=()=>{tabs.forEach(x=>x.classList.toggle("is-active",x===tab));const mode=["all","active","awaiting","completed","disputed"][index]||"all";out.querySelectorAll(".project-record,.proposal-record").forEach(card=>{const status=String(card.dataset.status||"").toLowerCase();const show=mode==="all"||(mode==="active"?/active|in_progress|working|delivery_submitted/.test(status):mode==="awaiting"?/awaiting|pending/.test(status):mode==="completed"?/complete|approved/.test(status):/disput/.test(status));card.hidden=!show;});});}catch(e){out.innerHTML='<section class="page-panel"><h2>Projects unavailable</h2><p class="muted">'+esc(e.message||"Please try again.")+'</p></section>';}}async function mountProjectDetail(root,client,user,projectId){
 root.innerHTML='<div class="eyebrow">YOUR WORK</div><h1>Project details</h1><p class="muted">Review the agreement, protected payment and delivery progress.</p><div id="trist-project-detail-content">Loading project details…</div>';
 const out=root.querySelector("#trist-project-detail-content");
 try{
  const data=await call(client,"projects_list"),projects=data.projects||[],p=projects.find(x=>x.$id===projectId);
  if(!p){out.innerHTML='<section class="page-panel"><h2>Project not found</h2><p class="muted">This project may no longer be available in your workspace.</p><a class="text-link" href="?view=projects">Back to projects →</a></section>';return;}
  const amount=p.agreed_amount==null?"Payment details unavailable":String(p.currency||"")+" "+Number(p.agreed_amount).toLocaleString();
  const status=String(p.status||"").toLowerCase(),funded=p.payment_verified===true||p.payment_status==="verified"||/active|in_progress|delivery_submitted|completed/.test(status),working=/in_progress|working|delivery_submitted|completed/.test(status),delivered=/delivery_submitted|completed/.test(status),approved=status==="completed";
  const step=(label,done,current)=>'<div class="detail-step '+(done?"is-done":current?"is-current":"")+'"><span>'+(done?"✓":current?"•":"")+'</span><small>'+label+'</small></div>';
  out.innerHTML='<article class="project-detail-card"><div class="project-detail-cover">Project image not provided</div><div class="project-detail-heading"><div><span class="eyebrow">'+esc(p.category||"PROJECT")+'</span><h2>'+esc(p.title||"Project")+'</h2></div><span class="project-detail-status">'+esc((window.TRISTUI&&TRISTUI.statusLabel?TRISTUI.statusLabel(p.status):String(p.status||"In progress").replace(/[_-]+/g," ")))+'</span></div><div class="project-escrow-banner"><b>'+(funded?esc(amount)+' protected in escrow':'Payment verification pending')+'</b><small>'+(funded?'Funds are released only after delivery approval.':'The project will activate only after payment is independently verified.')+'</small></div><div class="project-progress-timeline">'+step("Agreement accepted",true,false)+step("Payment funded",funded,!funded)+step("Work in progress",working,!working&&funded)+step("Delivery submitted",delivered,!delivered&&working)+step("Your approval",approved,!approved&&delivered)+'</div><section class="project-detail-section"><h3>Agreement summary</h3><div class="project-detail-grid"><div><small>Price</small><b>'+esc(amount)+'</b></div><div><small>Deadline</small><b>'+esc(p.deadline?new Date(p.deadline).toLocaleDateString():"Not specified")+'</b></div><div><small>Revisions</small><b>'+esc(p.revisions==null?"As agreed":p.revisions)+'</b></div><div><small>Deliverables</small><b>'+esc(p.deliverables||"See original agreement")+'</b></div></div><p class="project-scope">'+esc(p.scope||"Scope details are available in the original conversation.")+'</p></section><section class="project-detail-section"><h3>Delivery preview</h3><div class="delivery-preview-placeholder">Delivery preview appears after provider submission</div><p class="muted">A delivery preview will appear here when the provider submits project files.</p></section><div class="project-detail-actions">'+(p.conversation_id?'<a class="secondary-btn" href="?view=chat&conversation='+encodeURIComponent(p.conversation_id)+'">Message provider</a>':"")+'<a class="text-link" href="?view=projects">Back to projects</a></div></article>';
 }catch(e){out.innerHTML='<section class="page-panel"><h2>Project details unavailable</h2><p class="muted">'+esc(e.message||"Please try again.")+'</p><a class="text-link" href="?view=projects">Back to projects →</a></section>';}
}
async function createProfile(client,data){return call(client,"create_profile",data);}async function createService(client,data){return call(client,"create_service",data);}async function submitEvidence(client,data){return call(client,"submit_evidence",data);}window.TRISTMessaging={call,start,mount,mountProjects,mountProjectDetail,createProfile,createService,submitEvidence};})();