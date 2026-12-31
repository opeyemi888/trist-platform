(() => {
 const PROJECT_ID="6b35a29900214c6c13eb",ENDPOINT="https://fra.cloud.appwrite.io/v1",button=document.getElementById("google-sign-in"),status=document.getElementById("auth-status"),intro=document.getElementById("brand-intro");
 const client=()=>new window.Appwrite.Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID);
 const route=p=>location.replace(p.trist_role==="provider"?"./provider-coming-soon/":p.trist_role==="customer"&&p.trist_onboarding_complete?"./marketplace/":"./onboarding/");
 if(sessionStorage.getItem("trist_intro_seen")==="1")intro?.classList.add("intro-done");
 else{setTimeout(()=>{intro?.classList.add("intro-out");sessionStorage.setItem("trist_intro_seen","1");},1550);setTimeout(()=>intro?.remove(),2150);}
 document.getElementById("year").textContent=new Date().getFullYear();
 if(window.Appwrite){(async()=>{try{const a=new window.Appwrite.Account(client());await a.get();route(await a.getPrefs()||{});}catch(_){}})();}
 if(new URLSearchParams(location.search).has("auth_error"))status.textContent="Google sign-in wasn't completed. Please try again.";
 button.addEventListener("click",()=>{if(!window.Appwrite){status.textContent="Secure sign-in is loading. Please try again.";return;}button.disabled=true;status.textContent="Connecting securely to Google…";try{const a=new window.Appwrite.Account(client());a.createOAuth2Session({provider:window.Appwrite.OAuthProvider.Google,success:new URL("./auth/callback.html",location.href).href,failure:new URL("./?auth_error=google",location.href).href});}catch(e){button.disabled=false;status.textContent="We couldn't start sign-in. Refresh and try again.";console.error("TRIST auth:",e);}});
})();