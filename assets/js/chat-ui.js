(()=>{"use strict";
const api=window.TRISTMessaging;
if(!api)return;
const originalMount=api.mount;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function ensureSheet(root){
 let sheet=root.querySelector("#trist-project-sheet");
 if(sheet)return sheet;
 sheet=document.createElement("div");
 sheet.id="trist-project-sheet";
 sheet.className="chat-sheet-backdrop";
 sheet.innerHTML='<section class="chat-project-sheet" role="dialog" aria-modal="true" aria-labelledby="chat-sheet-title"><div class="chat-sheet-grabber"></div><button type="button" class="chat-sheet-close" aria-label="Close">×</button><span class="chat-sheet-eyebrow">PROJECT SETUP</span><h2 id="chat-sheet-title">Add this chat to a project</h2><p>Capture the details discussed in this conversation. You can review them before anything becomes an agreement.</p><form class="chat-project-form"><label>Project title<input name="title" maxlength="180" placeholder="e.g. Brand identity design"></label><label>Scope of work<textarea name="scope" rows="3" maxlength="5000" placeholder="Describe the work you have discussed"></textarea></label><div class="chat-sheet-grid"><label>Total amount<input name="totalAmount" type="number" min="0" step="0.01" placeholder="0.00"></label><label>Currency<input name="currency" maxlength="8" placeholder="NGN"></label></div><label>Initial payment<input name="initialPaymentAmount" type="number" min="0" step="0.01" placeholder="0.00"></label><label>Expected delivery date<input name="deadline" type="date"></label><div class="chat-sheet-note">Frontend preview only. AI chat understanding and agreement saving will be connected in a later step. Opening this sheet does not send a proposal or create an agreement.</div><button type="button" class="chat-sheet-primary" disabled>Save for review · Coming next</button></form></section>';
 root.appendChild(sheet);
 sheet.querySelector(".chat-sheet-close").addEventListener("click",()=>sheet.classList.remove("is-open"));
 sheet.addEventListener("click",e=>{if(e.target===sheet)sheet.classList.remove("is-open");});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")sheet.classList.remove("is-open");});
 return sheet;
}
function openSheet(root,demo){
 const sheet=ensureSheet(root),form=sheet.querySelector("form");
 form.reset();
 if(demo){
  form.elements.title.value="Logo design project";
  form.elements.scope.value="Create a clean, memorable logo for the business.";
  form.elements.totalAmount.value="80000";
  form.elements.currency.value="NGN";
  form.elements.initialPaymentAmount.value="40000";
 }
 sheet.classList.add("is-open");
}
function showDemo(root){
 const layout=root.querySelector(".chat-layout"),thread=root.querySelector("#trist-chat-thread");
 if(!layout||!thread)return;
 thread.innerHTML='<div class="chat-thread-head"><button id="trist-chat-back" class="chat-back-button" type="button" aria-label="Back to conversations">‹</button><div class="chat-contact-avatar demo-avatar">AO</div><div class="chat-contact-copy"><b>Adaeze Obi</b><span>Logo design · Demo conversation</span></div><span class="chat-demo-pill">DEMO</span></div><div class="chat-demo-project"><span class="chat-demo-project-icon">✦</span><div><b>Logo design project</b><small>Example project preview · Not a real agreement</small></div></div><div id="trist-message-list" class="message-list"><div class="chat-date-divider">Today · Demo</div><div class="chat-safety-note">Keep project agreements and payment updates inside TRIST.</div><article class="message-bubble theirs"><p>Hi! I have reviewed your brief. I can help create a clean, memorable logo for your business.</p><time>10:14 AM · Demo</time></article><article class="message-bubble mine"><p>That sounds good. I would like something simple and professional.</p><time>10:18 AM · Demo</time></article><article class="message-bubble theirs"><p>Perfect. We can explore a few directions and refine the selected concept together.</p><time>10:21 AM · Demo</time></article><div class="chat-demo-agreement"><div class="chat-demo-card-head"><b>Agreement preview</b><span>DEMO ONLY</span></div><div class="chat-demo-amount">₦80,000</div><div class="chat-demo-card-row"><span>Initial payment</span><b>₦40,000</b></div><div class="chat-demo-card-row"><span>Remaining balance</span><b>₦40,000</b></div><div class="chat-demo-card-row"><span>Delivery</span><b>Friday (example)</b></div><p>Illustrative content only. This is not a real agreement or payment.</p></div></div><div class="chat-demo-actions"><button type="button" class="chat-quick-action" id="trist-demo-add-project">＋ Add to Project</button><span>Demo messages cannot be sent.</span></div><div class="message-composer is-disabled"><textarea rows="2" disabled placeholder="Demo conversation only"></textarea><button type="button" disabled>Send</button></div>';
 layout.classList.add("is-thread-open");
 thread.querySelector("#trist-chat-back").addEventListener("click",()=>{layout.classList.remove("is-thread-open");history.replaceState(null,"","?view=chat");});
 thread.querySelector("#trist-demo-add-project").addEventListener("click",()=>openSheet(root,true));
}
function ensureDemoCard(root){
 const list=root.querySelector("#trist-chat-list");
 if(!list||list.querySelector('[data-id="demo-adaeza"]'))return;
 const active=root.querySelector('.messages-filter-tabs [data-filter].is-active');
 const search=root.querySelector("#trist-conversation-search");
 const query=(search?.value||"").trim().toLowerCase();
 if(active&&active.dataset.filter!=="all"&&!query)return;
 if(query&&!["adaeze","logo","demo"].some(s=>s.includes(query)||query.includes(s)))return;
 const card=document.createElement("button");
 card.type="button";card.className="chat-list-item chat-demo-list-item";card.dataset.id="demo-adaeza";
 card.innerHTML='<span class="chat-list-avatar demo-avatar">AO</span><span class="chat-list-copy"><b>Adaeze Obi</b><small>Demo conversation · Logo design</small></span><span class="chat-list-meta"><time>Demo</time><span class="chat-demo-pill">DEMO</span></span>';
 list.prepend(card);
}
function ensureChatControls(root){
 const thread=root.querySelector("#trist-chat-thread"),box=thread?.querySelector("#trist-message-list"),form=thread?.querySelector("#trist-message-form");
 if(!thread||!box||thread.querySelector(".chat-demo-project"))return;
 if(!thread.querySelector(".chat-extra-actions")){
  const bar=document.createElement("div");bar.className="chat-extra-actions";
  bar.innerHTML='<span class="chat-extra-label">QUICK ACTIONS</span><button type="button" disabled title="File sharing will be connected later">＋ Attach file</button><button type="button" disabled title="Agreement actions will be connected later">▤ Agreement</button><button type="button" disabled title="Payment actions will be connected later">₦ Payment</button><span class="chat-extra-soon">More actions coming soon</span>';
  box.parentNode.insertBefore(bar,box);
 }
 if(form&&!form.querySelector(".chat-composer-tools")){
  const tools=document.createElement("div");tools.className="chat-composer-tools";
  tools.innerHTML='<button type="button" disabled aria-label="Emoji" title="Coming soon">☺</button><button type="button" disabled aria-label="Attach file" title="Coming soon">＋</button>';
  form.insertBefore(tools,form.querySelector("textarea"));
 }
}
function enhance(root){
 root.classList.add("trist-reference-messaging");
 const layout=root.querySelector(".chat-layout"),sidebar=root.querySelector(".chat-sidebar"),main=root.querySelector(".chat-main"),list=root.querySelector("#trist-chat-list"),thread=root.querySelector("#trist-chat-thread");
 const params=new URLSearchParams(location.search),conversationId=params.get("conversation");
 const inboxUrl="?view=chat";
 const showInbox=()=>{if(sidebar)sidebar.hidden=false;if(main)main.hidden=true;if(layout)layout.classList.remove("is-thread-open");};
 const showConversation=()=>{if(sidebar)sidebar.hidden=true;if(main)main.hidden=false;if(layout)layout.classList.add("is-thread-open");};
 if(sidebar)sidebar.hidden=!!conversationId;
 if(main)main.hidden=!conversationId;
 if(layout&&conversationId)layout.classList.add("is-thread-open");
 if(layout&&!conversationId)layout.classList.remove("is-thread-open");
 const heading=root.querySelector(".chat-page-heading");
 if(heading&&!heading.querySelector(".chat-new-message")){const btn=document.createElement("button");btn.type="button";btn.className="chat-new-message";btn.disabled=true;btn.textContent="+ New message";btn.title="New conversation flow will be connected later";heading.appendChild(btn);}
 if(list){
  ensureDemoCard(root);
  const observer=new MutationObserver(()=>ensureDemoCard(root));
  observer.observe(list,{childList:true});
  root.querySelectorAll(".messages-filter-tabs [data-filter]").forEach(b=>b.addEventListener("click",()=>setTimeout(()=>ensureDemoCard(root),0)));
  const search=root.querySelector("#trist-conversation-search");
  if(search)search.addEventListener("input",()=>setTimeout(()=>{list.querySelector('[data-id="demo-adaeza"]')?.remove();ensureDemoCard(root);},0));
  list.addEventListener("click",e=>{
   const card=e.target.closest("[data-id]");
   if(!card)return;
   e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
   location.href=inboxUrl+"&conversation="+encodeURIComponent(card.dataset.id);
  },true);
 }
 if(conversationId==="demo-adaeza"){showDemo(root);showConversation();}
 else if(conversationId){showConversation();}
 else showInbox();
 if(thread){
  thread.addEventListener("click",e=>{
   const back=e.target.closest("#trist-chat-back");
   if(back){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();location.href=inboxUrl;}
  },true);
  const threadObserver=new MutationObserver(()=>ensureChatControls(root));
  threadObserver.observe(thread,{childList:true,subtree:true});
  ensureChatControls(root);
 }
 root.addEventListener("click",e=>{
  const add=e.target.closest("#trist-add-project");
  if(add){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();openSheet(root,false);}
 },true);
}
api.mount=async function(root,client,user){
 const result=await originalMount.call(api,root,client,user);
 enhance(root);
 return result;
};
})();