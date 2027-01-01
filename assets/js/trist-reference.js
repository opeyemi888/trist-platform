/* TRIST Meta reference integration layer.
   UI-only adaptation: all customer/provider data continues through the existing
   Appwrite messaging function and existing action names. */
(()=>{"use strict";
 const api=window.TRISTMessaging;
 if(!api)return;
 const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 const money=(value,currency)=>value==null?"Not provided":(currency?currency+" ":"")+Number(value).toLocaleString();
 const statusText=value=>String(value||"Waiting").replace(/[_-]+/g," ").replace(/\b\w/g,c=>c.toUpperCase());
 const isActive=p=>/active|in_progress|working|delivery_submitted/i.test(String(p.status||""));
 const isCompleted=p=>/completed|approved/i.test(String(p.status||""));
 const isDisputed=p=>/disputed/i.test(String(p.status||""));
 const isWaiting=p=>/waiting|pending|draft|awaiting/i.test(String(p.status||""));
 const paymentVerified=p=>p.payment_verified===true||String(p.payment_status||"").toLowerCase()==="verified";
 const demoKey="trist-dismissed-demos";
 const demoProjects=[
  {id:"demo-project-brand",title:"Brand identity and logo design",person:"Demo provider",status:"Active",image:"https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=700&q=85"},
  {id:"demo-project-website",title:"Business website redesign",person:"Demo web designer",status:"Waiting",image:"https://images.unsplash.com/photo-1547658719-da2b51169166?auto=format&fit=crop&w=700&q=85"},
  {id:"demo-project-video",title:"Promotional video for product launch",person:"Demo video editor",status:"Completed",image:"https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=700&q=85"}
 ];
 function dismissedDemos(){try{const v=JSON.parse(localStorage.getItem(demoKey)||"[]");return Array.isArray(v)?v:[];}catch(_){return[];}}
 function saveDismissed(ids){try{localStorage.setItem(demoKey,JSON.stringify(ids));}catch(_){}}
 function realProjectCard(p){
  const status=String(p.status||"pending").toLowerCase(),verified=paymentVerified(p);
  const working=verified&&/in_progress|working|delivery_submitted|completed/i.test(status);
  const delivered=verified&&/delivery_submitted|completed/i.test(status);
  const approved=verified&&/completed/i.test(status);
  const funded=verified;
  const amount=p.agreed_amount==null?"Amount not recorded":money(p.agreed_amount,p.currency);
  const cover=p.cover_file_id?'<img src="'+esc(new Appwrite.Storage(window.__tristReferenceClient).getFileView({bucketId:"trist-provider-proof",fileId:p.cover_file_id}))+'" alt="" loading="lazy">':'<span class="no-project-cover">Project cover not provided</span>';
  const steps=[funded,working,delivered,approved].map((done,i)=>'<span class="'+(done?"done":"")+'">'+(done?"✓":i+1)+'</span>'+(i<3?'<i></i>':"")).join("");
  const chat=p.conversation_id?'<a class="chat" href="?view=chat&conversation='+encodeURIComponent(p.conversation_id)+'">Chat</a>':"";
  return '<article class="meta-project-card" data-real-project="'+esc(p.$id)+'"><div class="meta-project-card-main"><div class="meta-project-art">'+cover+'</div><div class="meta-project-body"><span class="meta-project-category">'+esc(p.category||"PROJECT")+'</span><span class="meta-project-status '+(isCompleted(p)?"completed":isWaiting(p)?"waiting":"")+'">'+esc(statusText(p.status))+'</span><h3>'+esc(p.title||"Project")+'</h3><div class="meta-project-person">Project participant · '+esc(p.currency||"")+'</div><div class="meta-project-steps" aria-label="Project milestones">'+steps+'</div></div></div><div class="meta-project-foot"><span class="meta-project-amount">'+esc(amount)+'</span><div class="meta-project-actions">'+chat+'<a class="open" href="?view=project&project='+encodeURIComponent(p.$id)+'">Open project</a></div></div></article>';
 }
 function proposalCard(p){
  let terms={};try{terms=JSON.parse(p.terms_json||"{}");}catch(_){}
  const amount=terms.totalAmount==null?"Price pending":money(terms.totalAmount,terms.currency);
  const status=String(p.status||"awaiting_acceptance");
  return '<article class="meta-project-card" data-proposal="'+esc(p.$id)+'"><div class="meta-project-body"><span class="meta-project-category">PROJECT AGREEMENT</span><span class="meta-project-status waiting">'+esc(statusText(status))+'</span><h3>'+esc(p.title||terms.title||"Project proposal")+'</h3><div class="meta-project-person">Agreement version '+esc(p.version||"—")+' · '+esc(amount)+'</div><p class="muted">'+esc(terms.scope||"Review the agreed scope in the original conversation.")+'</p></div><div class="meta-project-foot"><span class="meta-project-amount">'+esc(amount)+'</span><div class="meta-project-actions"><a class="open" href="?view=chat&conversation='+encodeURIComponent(p.conversation_id||"")+'">Review agreement</a></div></div></article>';
 }
 const originalMount=api.mount;
 api.mount=async function(root,client,user){
  root.classList.add("trist-reference-messaging");
  const observer=new MutationObserver(()=>{
   const thread=root.querySelector(".chat-thread"),list=root.querySelector("#trist-message-list");
   if(thread&&list&&!thread.querySelector(".meta-chat-safety-note")){
    const note=document.createElement("div");
    note.className="meta-chat-safety-note";
    note.textContent="Keep project agreements, payment updates and important files inside TRIST for a clear record.";
    list.parentNode.insertBefore(note,list);
   }
  });
  observer.observe(root,{childList:true,subtree:true});
  await originalMount.call(api,root,client,user);
  const thread=root.querySelector(".chat-thread"),list=root.querySelector("#trist-message-list");
  if(thread&&list&&!thread.querySelector(".meta-chat-safety-note")){
   const note=document.createElement("div");note.className="meta-chat-safety-note";
   note.textContent="Keep project agreements, payment updates and important files inside TRIST for a clear record.";
   list.parentNode.insertBefore(note,list);
  }
 };
 api.mountProjects=async function(root,client,user){
  window.__tristReferenceClient=client;
  root.innerHTML='<section class="meta-projects-page"><header class="meta-projects-head"><span class="eyebrow">YOUR WORK</span><a class="text-link" href="?view=profile">Account</a></header><h1 class="meta-projects-title">Projects</h1><p class="meta-projects-subtitle">Agreements, payment verification and active work linked to your original chats.</p><section class="meta-project-summary" id="metaProjectSummary"><div class="meta-summary-box"><strong>—</strong><span>Active</span></div><div class="meta-summary-box"><strong>—</strong><span>Payment verified</span></div><div class="meta-summary-box"><strong>—</strong><span>Waiting</span></div></section><nav class="meta-project-tabs" id="metaProjectTabs"><button type="button" class="active" data-filter="all">All projects</button><button type="button" data-filter="active">Active</button><button type="button" data-filter="waiting">Waiting</button><button type="button" data-filter="completed">Completed</button><button type="button" data-filter="disputed">Disputed</button></nav><section class="meta-project-list" id="metaProjectList"><div class="meta-project-empty">Loading your projects…</div></section></section>';
  const list=root.querySelector("#metaProjectList"),summary=root.querySelector("#metaProjectSummary"),tabs=root.querySelector("#metaProjectTabs");
  let filter="all",projects=[],proposals=[];
  const render=()=>{
   const ids=new Set(projects.map(p=>p.$id));
   const pending=proposals.filter(p=>!p.project_id||!ids.has(p.project_id));
   const real=projects.filter(p=>filter==="all"||(filter==="active"&&isActive(p))||(filter==="completed"&&isCompleted(p))||(filter==="disputed"&&isDisputed(p))||(filter==="waiting"&&(isWaiting(p)||pending.length>0&&pending.some(q=>q.project_id===p.$id))));
   const waitingProposals=filter==="all"||filter==="waiting"?pending.filter(p=>["awaiting_acceptance","awaiting_payment"].includes(String(p.status||"").toLowerCase())):[];
   const verified=projects.filter(paymentVerified);
   const waitingCount=projects.filter(isWaiting).length+pending.filter(p=>["awaiting_acceptance","awaiting_payment"].includes(String(p.status||"").toLowerCase())).length;
   summary.innerHTML='<div class="meta-summary-box"><strong>'+projects.filter(isActive).length+'</strong><span>Active</span></div><div class="meta-summary-box"><strong>'+verified.length+'</strong><span>Payment verified</span></div><div class="meta-summary-box"><strong>'+waitingCount+'</strong><span>Waiting</span></div>';
   let html=real.map(realProjectCard).join("")+waitingProposals.map(proposalCard).join("");
   if(filter==="all"){
    const hidden=dismissedDemos();
    html+=demoProjects.filter(d=>!hidden.includes(d.id)).map(d=>'<article class="meta-project-card meta-demo-project"><div class="meta-project-card-main"><div class="meta-project-art"><img src="'+d.image+'" alt="" loading="lazy"><span class="meta-demo-tag">Demo preview</span><button type="button" class="meta-demo-dismiss" data-dismiss-demo="'+d.id+'" aria-label="Dismiss demo project">×</button></div><div class="meta-project-body"><span class="meta-project-status '+(d.status==="Waiting"?"waiting":d.status==="Completed"?"completed":"")+'">'+d.status+'</span><h3>'+d.title+'</h3><div class="meta-project-person">'+d.person+' · Illustrative example</div></div></div><div class="meta-project-foot"><span class="meta-project-amount">Example only</span><span class="meta-project-person">Not a real project</span></div></article>').join("");
   }
   list.innerHTML=html||'<div class="meta-project-empty">No projects in this section yet. Real projects will appear here after the agreement and payment steps are confirmed.</div>';
   list.querySelectorAll("[data-dismiss-demo]").forEach(button=>button.onclick=()=>{
    const id=button.dataset.dismissDemo;saveDismissed([...new Set([...dismissedDemos(),id])]);button.closest(".meta-demo-project")?.remove();
    if(!list.querySelector(".meta-project-card"))list.innerHTML='<div class="meta-project-empty">No projects in this section yet.</div>';
   });
  };
  tabs.querySelectorAll("button").forEach(button=>button.onclick=()=>{filter=button.dataset.filter;tabs.querySelectorAll("button").forEach(b=>b.classList.toggle("active",b===button));render();});
  try{const data=await api.call(client,"projects_list");projects=Array.isArray(data.projects)?data.projects:[];proposals=Array.isArray(data.proposals)?data.proposals:[];render();}
  catch(error){list.innerHTML='<div class="meta-project-empty">Projects could not be loaded. '+esc(error.message||"Please try again.")+'</div>';}
 };
 api.mountProjectDetail=async function(root,client,user,projectId){
  window.__tristReferenceClient=client;
  const id=projectId||new URLSearchParams(location.search).get("project")||new URLSearchParams(location.search).get("id")||"";
  root.innerHTML='<section class="meta-project-detail-page"><div class="meta-project-detail-hero"><a class="meta-project-back" href="?view=projects" aria-label="Back to projects">‹</a><div><small>TRIST · PROJECT DETAILS</small><h1>Project details</h1><p>Agreement, payment verification and delivery progress.</p></div></div><div id="metaProjectDetailContent" class="meta-project-detail-content"><div class="meta-project-detail-card">Loading project details…</div></div></section>';
  const out=root.querySelector("#metaProjectDetailContent");
  try{
   const data=await api.call(client,"projects_list"),projects=Array.isArray(data.projects)?data.projects:[],proposals=Array.isArray(data.proposals)?data.proposals:[];
   const p=projects.find(item=>item.$id===id);
   if(!p){out.innerHTML='<section class="meta-project-detail-card"><h2>Project not found</h2><p class="muted">This project may no longer be available in your workspace.</p><a class="text-link" href="?view=projects">← Back to projects</a></section>';return;}
   let proposal=proposals.find(item=>(item.project_id&&item.project_id===p.$id)||(p.conversation_id&&item.conversation_id===p.conversation_id));
   let terms={};try{terms=JSON.parse(proposal?.terms_json||"{}");}catch(_){}
   const status=String(p.status||"").toLowerCase(),verified=paymentVerified(p);
   const agreementAccepted=!!proposal&&Number(proposal.customer_accepted_version)===Number(proposal.version)&&Number(proposal.provider_accepted_version)===Number(proposal.version);
   const working=verified&&/in_progress|working|delivery_submitted|completed/.test(status);
   const delivered=verified&&/delivery_submitted|completed/.test(status);
   const approved=verified&&status==="completed";
   const total=p.agreed_amount??terms.totalAmount,initial=p.initial_payment_amount??terms.initialPaymentAmount;
   const balance=total!=null&&initial!=null?Math.max(0,Number(total)-Number(initial)):null;
   const deadline=p.deadline||terms.deadline||"";
   const scope=p.scope||terms.scope||"See the original agreement in chat.";
   const deliverables=p.deliverables||terms.deliverables||"See the original agreement in chat.";
   const revisions=p.revisions??terms.revisions??"As agreed";
   const person=p.provider_name||p.provider_display_name||p.providerName||"Project participant";
   const role=p.provider_role||p.category||"Project participant";
   const avatarId=p.provider_avatar_file_id||"";
   const avatar=avatarId?'<img src="'+esc(new Appwrite.Storage(client).getFileView({bucketId:"trist-provider-proof",fileId:avatarId}))+'" alt="">':esc(String(person).slice(0,1).toUpperCase());
   const imageId=p.cover_file_id||"";
   const cover=imageId?'<img src="'+esc(new Appwrite.Storage(client).getFileView({bucketId:"trist-provider-proof",fileId:imageId}))+'" alt="">':"";
   const step=(label,done,detail)=>'<div class="meta-project-timeline-item '+(done?"done":"")+'"><span class="meta-project-timeline-icon">'+(done?"✓":"•")+'</span><div><h3>'+label+'</h3><p>'+detail+'</p></div></div>';
   const chat=p.conversation_id?'<a class="primary" href="?view=chat&conversation='+encodeURIComponent(p.conversation_id)+'">Message provider</a>':"";
   out.innerHTML=(cover?'<div class="meta-project-detail-card"><div class="meta-project-art" style="height:150px">'+cover+'</div></div>':"")+
    '<article class="meta-project-detail-card meta-project-detail-person"><div class="meta-project-detail-avatar">'+avatar+'</div><div><h2>'+esc(p.title||"Project")+'</h2><p>'+esc(person)+' · '+esc(role)+'</p></div>'+chat+'</article>'+
    '<section class="meta-project-stats"><div class="meta-project-stat"><span>Total amount</span><strong>'+esc(money(total,p.currency||terms.currency))+'</strong></div><div class="meta-project-stat"><span>Initial payment</span><strong>'+esc(money(initial,p.currency||terms.currency))+'</strong></div><div class="meta-project-stat"><span>Balance</span><strong>'+esc(balance==null?"See payment schedule":money(balance,p.currency||terms.currency))+'</strong></div><div class="meta-project-stat"><span>Agreement</span><strong>'+esc(proposal?"Version "+proposal.version:"Not linked")+'</strong></div></section>'+
    (verified?'<section class="meta-project-payment"><strong>Initial payment independently verified</strong><p>TRIST has confirmed the agreed payment. This status is shown from the project record.</p></section>':'<section class="meta-project-detail-card"><strong>Payment verification pending</strong><p class="muted">The project must not proceed until TRIST independently verifies the agreed initial payment.</p></section>')+
    '<article class="meta-project-detail-card"><div class="meta-project-detail-heading"><h2>Project progress</h2><span>'+esc(statusText(p.status))+'</span></div><div class="meta-project-timeline">'+
    step("Agreement accepted",agreementAccepted,agreementAccepted?"Both parties accepted the same agreement version.":"Both parties have not yet been confirmed as accepting the same version.")+
    step("Initial payment verified",verified,verified?"TRIST independently verified the initial payment.":"Waiting for independent verification.")+
    step("Work in progress",working,working?"Project status confirms work is in progress.":"Not confirmed as started.")+
    step("Delivery submitted",delivered,delivered?"Project status confirms a delivery submission.":"No delivery submission is recorded.")+
    step("Customer approval",approved,approved?"The project record is completed.":"Awaiting confirmed completion.")+
    '</div></article>'+
    '<article class="meta-project-detail-card"><div class="meta-project-detail-heading"><h2>Agreement summary</h2><span>Version '+esc(proposal?.version??"—")+'</span></div><div class="meta-project-agreement">'+
    '<div class="meta-project-agreement-row"><span>Scope</span><strong>'+esc(scope)+'</strong></div>'+
    '<div class="meta-project-agreement-row"><span>Deadline</span><strong>'+esc(deadline?new Date(deadline).toLocaleDateString():"Not specified")+'</strong></div>'+
    '<div class="meta-project-agreement-row"><span>Revisions</span><strong>'+esc(revisions)+'</strong></div>'+
    '<div class="meta-project-agreement-row"><span>Deliverables</span><strong>'+esc(deliverables)+'</strong></div>'+
    '<div class="meta-project-agreement-row"><span>Customer acceptance</span><strong>'+esc(proposal&&Number(proposal.customer_accepted_version)===Number(proposal.version)?"Accepted version "+proposal.version:"Not confirmed")+'</strong></div>'+
    '<div class="meta-project-agreement-row"><span>Provider acceptance</span><strong>'+esc(proposal&&Number(proposal.provider_accepted_version)===Number(proposal.version)?"Accepted version "+proposal.version:"Not confirmed")+'</strong></div>'+
    '</div></article>'+
    '<div class="meta-project-detail-actions">'+(p.conversation_id?'<a href="?view=chat&conversation='+encodeURIComponent(p.conversation_id)+'">Open project chat</a>':"")+'<a href="?view=projects">Back to projects</a></div>';
  }catch(error){out.innerHTML='<section class="meta-project-detail-card"><h2>Project details unavailable</h2><p class="muted">'+esc(error.message||"Please try again.")+'</p><a class="text-link" href="?view=projects">← Back to projects</a></section>';}
 };
})();