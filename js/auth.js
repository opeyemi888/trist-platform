(() => {
 const PROJECT_ID="6b35a29900214c6c13eb",ENDPOINT="https://fra.cloud.appwrite.io/v1",button=document.getElementById("google-sign-in"),status=document.getElementById("auth-status"),intro=document.getElementById("brand-intro"),SESSION_KEY="trist_session_last_activity_v1",IDLE_LIMIT=600000;
 const client=()=>new window.Appwrite.Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID);
 const touch=()=>{try{sessionStorage.setItem(SESSION_KEY,String(Date.now()));}catch(_){}};
 const alive=()=>{try{const t=Number(sessionStorage.getItem(SESSION_KEY)||0);return !!t&&Date.now()-t<IDLE_LIMIT;}catch(_){return false;}};
 const route=p=>location.replace(p.trist_role==="provider"?"./provider-coming-soon/":p.trist_role==="customer"&&p.trist_onboarding_complete?"./marketplace/":"./onboarding/");
 setTimeout(()=>{intro?.classList.add("intro-out");},3300);setTimeout(()=>intro?.remove(),3900);
 document.getElementById("year").textContent=new Date().getFullYear();
 ["pointerdown","keydown","touchstart","scroll"].forEach(e=>addEventListener(e,touch,{passive:true}));if(alive())touch();
 if(window.Appwrite){(async()=>{try{const a=new window.Appwrite.Account(client());await a.get();if(!alive()){try{const p=await a.getPrefs()||{};await a.updatePrefs({...p,trist_role:"",trist_onboarding_complete:false,trist_onboarding_draft:null,trist_display_name:"",trist_country:"",trist_city:"",trist_interests:[],trist_customer_goal:""});await a.deleteSession("current");}catch(_){}try{sessionStorage.removeItem(SESSION_KEY);localStorage.removeItem("trist_onboarding_draft_v1");}catch(_){}return;}route(await a.getPrefs()||{});}catch(_){}})();}
 if(new URLSearchParams(location.search).has("auth_error"))status.textContent="Google sign-in wasn't completed. Please try again.";
 button.addEventListener("click",()=>{if(!window.Appwrite){status.textContent="Secure sign-in is loading. Please try again.";return;}button.disabled=true;status.textContent="Connecting securely to Google…";try{const a=new window.Appwrite.Account(client());a.createOAuth2Session({provider:window.Appwrite.OAuthProvider.Google,success:new URL("./auth/callback.html",location.href).href,failure:new URL("./?auth_error=google",location.href).href});}catch(e){button.disabled=false;status.textContent="We couldn't start sign-in. Refresh and try again.";console.error("TRIST auth:",e);}});
})();