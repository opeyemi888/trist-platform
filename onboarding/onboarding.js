(() => {
 const PROJECT_ID="6b35a29900214c6c13eb",ENDPOINT="https://fra.cloud.appwrite.io/v1",KEY="trist_onboarding_draft_v2";
 const root=document.getElementById("onboarding-content"),back=document.getElementById("back-button"),next=document.getElementById("continue-button"),status=document.getElementById("onboard-status"),fill=document.getElementById("progress-fill"),label=document.getElementById("step-label"),count=document.getElementById("step-count");
 let account,user,client,db,prefs={},step=0,draft={name:"",email:"",dob:"",country:"",city:"",phone:"",role:""};
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function saveLocal(){try{localStorage.setItem(KEY,JSON.stringify(draft));}catch(_){}}
 function heading(k,t,p){return '<div class="step-kicker">'+k+'</div><h1 class="step-title">'+t+'</h1><p class="step-copy">'+p+'</p>';}
 function ageFromDob(v){if(!v)return null;const d=new Date(v+"T00:00:00");if(Number.isNaN(d.getTime()))return null;const n=new Date();let a=n.getFullYear()-d.getFullYear();if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))a--;return a;}
 function render(){
  status.textContent="";back.hidden=step===0;label.textContent=step===0?"BASIC ACCOUNT INFORMATION":"ACCOUNT EXPERIENCE";count.textContent="STEP "+(step+1)+" OF 2";fill.style.width=((step+1)*50)+"%";
  if(step===0){
   root.innerHTML=heading("WELCOME TO TRIST","Let's set up your account.","Your Google email is connected automatically. Please provide accurate personal information so we can protect your account and support future verification.")+
   '<div class="field-grid"><div class="field full"><label for="display-name">Full name</label><input id="display-name" required maxlength="100" autocomplete="name" value="'+esc(draft.name)+'" placeholder="Your real name"></div><div class="field full"><label for="connected-email">Connected Google email</label><input id="connected-email" type="email" value="'+esc(user.email||"")+'" readonly aria-readonly="true"><small>Your email comes from your connected Google account and cannot be edited here.</small></div><div class="field"><label for="dob">Date of birth</label><input id="dob" type="date" required max="'+new Date().toISOString().slice(0,10)+'" value="'+esc(draft.dob)+'"><small>TRIST welcomes users aged 13 and above. There is no maximum age.</small></div><div class="field"><label for="phone">Phone number <small>(optional for now)</small></label><input id="phone" type="tel" maxlength="30" autocomplete="tel" value="'+esc(draft.phone)+'" placeholder="+country code"></div><div class="field"><label for="country">Country</label><input id="country" required maxlength="100" autocomplete="country-name" value="'+esc(draft.country)+'" placeholder="Your country"></div><div class="field"><label for="city">City <small>(optional)</small></label><input id="city" maxlength="100" value="'+esc(draft.city)+'" placeholder="Your city"></div></div>'+
   '<div class="verification-note"><span class="note-symbol">!</span><p><b>Use your real date of birth.</b> TRIST uses it for age-appropriate safety and eligibility checks. An inaccurate date may prevent age verification and delay or restrict withdrawals until resolved. Earned funds are not automatically forfeited because of a date-of-birth discrepancy.</p></div>';
   const ids=["display-name","dob","country","city","phone"],sync=()=>{draft.name=root.querySelector("#display-name").value;draft.dob=root.querySelector("#dob").value;draft.country=root.querySelector("#country").value;draft.city=root.querySelector("#city").value;draft.phone=root.querySelector("#phone").value;const a=ageFromDob(draft.dob);next.disabled=!(draft.name.trim()&&draft.dob&&draft.country.trim()&&a!==null&&a>=13);saveLocal();};
   ids.forEach(id=>root.querySelector("#"+id).addEventListener("input",sync));root.querySelector("#dob").addEventListener("change",sync);next.disabled=true;sync();return;
  }
  root.innerHTML=heading("CHOOSE YOUR FIRST EXPERIENCE","How will you use TRIST?","Choose one experience to create now. Once your account is set up, you can activate the other experience later from Account settings.")+
   '<div class="role-grid"><button type="button" class="role-card '+(draft.role==="customer"?"selected":"")+'" data-role="customer"><span class="role-icon">⌕</span><strong>Customer</strong><p>Discover professionals, chat and hire services for your projects.</p></button><button type="button" class="role-card '+(draft.role==="provider"?"selected":"")+'" data-role="provider"><span class="role-icon">↗</span><strong>Provider</strong><p>Offer your skills, publish services and find customers or collaborators.</p></button></div><p class="step-copy">You can add the second experience later. You cannot create both at the same time during first registration.</p>';
  next.disabled=!draft.role;next.innerHTML="Create my TRIST account <span>→</span>";root.querySelectorAll("[data-role]").forEach(b=>b.onclick=()=>{draft.role=b.dataset.role;saveLocal();render();});
 }
 back.onclick=()=>{if(step>0){step--;render();}};
 next.onclick=async()=>{
  status.textContent="";
  if(step===0){
   const a=ageFromDob(draft.dob);if(!draft.name.trim()||!draft.dob||!draft.country.trim()||a===null||a<13){status.textContent=a!==null&&a<13?"TRIST registration is available from age 13.":"Complete your name, real date of birth and country to continue.";return;}
   step=1;render();return;
  }
  if(!draft.role)return;next.disabled=true;next.textContent="Saving your account…";
  try{
   const modes=[...new Set([...(prefs.trist_enabled_modes||[]),draft.role])];
   const accountProfile=await TRISTMessaging.call(client,"save_account_profile",{dateOfBirth:draft.dob,country:draft.country.trim(),city:draft.city.trim(),phone:draft.phone.trim()});
   const completed={...prefs,trist_role:draft.role,trist_onboarding_complete:true,trist_customer_enabled:!!prefs.trist_customer_enabled||draft.role==="customer",trist_provider_enabled:!!prefs.trist_provider_enabled||draft.role==="provider",trist_enabled_modes:modes,trist_active_mode:draft.role,trist_display_name:draft.name.trim(),trist_country:draft.country.trim(),trist_city:draft.city.trim(),trist_phone:draft.phone.trim(),trist_age_band:accountProfile.ageBand,trist_dob_acknowledged:true,trist_onboarding_draft:null};
   await account.updatePrefs(completed);prefs=completed;localStorage.removeItem(KEY);
   location.replace(draft.role==="provider"?"../provider-coming-soon/":"../marketplace/");
  }catch(e){console.error(e);status.textContent="We couldn't save your account. Please check your connection and try again.";next.disabled=false;next.innerHTML="Try again <span>→</span>";}
 };
 async function start(){try{
  if(!window.Appwrite)throw Error("Appwrite SDK unavailable");client=new window.Appwrite.Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID);account=new window.Appwrite.Account(client);db=new window.Appwrite.TablesDB(client);user=await account.get();prefs=await account.getPrefs()||{};
  const addingProvider=new URLSearchParams(location.search).get("mode")==="provider"&&prefs.trist_onboarding_complete&&(prefs.trist_enabled_modes||[]).includes("customer")&&!(prefs.trist_enabled_modes||[]).includes("provider");
  if(!addingProvider&&prefs.trist_onboarding_complete&&prefs.trist_role==="customer"&&(prefs.trist_enabled_modes||[]).includes("customer")){location.replace("../marketplace/");return;}
  if(!addingProvider&&prefs.trist_onboarding_complete&&prefs.trist_role==="provider"&&(prefs.trist_enabled_modes||[]).includes("provider")){location.replace("../provider-coming-soon/");return;}
  draft.name=prefs.trist_display_name||user.name||"";draft.email=user.email||"";draft.country=prefs.trist_country||"";draft.city=prefs.trist_city||"";draft.phone=prefs.trist_phone||"";draft.dob="";try{const savedAccount=await db.listRows({databaseId:"trist_marketplace",tableId:"account_profiles",queries:[window.Appwrite.Query.equal("owner_id",user.$id),window.Appwrite.Query.limit(1)]});draft.dob=savedAccount.rows?.[0]?.date_of_birth||"";if(savedAccount.rows?.[0]){draft.country=savedAccount.rows[0].country||draft.country;draft.city=savedAccount.rows[0].city||draft.city;draft.phone=savedAccount.rows[0].phone||draft.phone;}}catch(_){}
  try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(saved)draft={...draft,...saved,email:user.email||""};}catch(_){}
  if(addingProvider){draft.role="provider";step=draft.dob?1:0;}
  render();
 }catch(e){root.innerHTML=heading("SECURE SIGN IN REQUIRED","Let's get you connected.","We couldn't find an active TRIST session. Sign in with Google to continue.")+'<a class="continue-button" href="../">Return to sign in →</a>';next.hidden=true;back.hidden=true;}}
 start();
})();