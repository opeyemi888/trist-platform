(() => {
 const PROJECT_ID="6b35a29900214c6c13eb",ENDPOINT="https://fra.cloud.appwrite.io/v1",button=document.getElementById("google-sign-in"),status=document.getElementById("auth-status"),intro=document.getElementById("brand-intro");
 const client=()=>new window.Appwrite.Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID);
 const route=p=>location.replace(p.trist_onboarding_complete&&p.trist_active_mode==="provider"&&(p.trist_enabled_modes||[]).includes("provider")?"./provider-coming-soon/":(p.trist_customer_enabled||p.trist_role==="customer")&&p.trist_onboarding_complete?"./marketplace/":"./onboarding/");
 setTimeout(()=>{intro?.classList.add("intro-out");},3300);setTimeout(()=>intro?.remove(),3900);
 document.getElementById("year").textContent=new Date().getFullYear();
 if(window.Appwrite){(async()=>{try{const a=new window.Appwrite.Account(client());await a.get();route(await a.getPrefs()||{});}catch(_){}})();}
 if(new URLSearchParams(location.search).has("auth_error"))status.textContent="Google sign-in wasn't completed. Please try again.";
 button.addEventListener("click",async()=>{if(!window.Appwrite){status.textContent="Secure sign-in is loading. Please try again.";return;}button.disabled=true;status.textContent="Connecting securely to Google…";try{const a=new window.Appwrite.Account(client());const loginUrl=await a.createOAuth2Token({provider:window.Appwrite.OAuthProvider.Google,success:new URL("./auth/callback.html",location.href).href,failure:new URL("./?auth_error=google",location.href).href});if(!loginUrl)throw new Error("Appwrite did not return a Google sign-in URL.");location.assign(loginUrl);}catch(e){button.disabled=false;status.textContent="We couldn’t start Google sign-in. Please try again.";console.error("TRIST auth:",e);}});
})();