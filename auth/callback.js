(() => {
 const PROJECT_ID="6b35a29900214c6c13eb",ENDPOINT="https://fra.cloud.appwrite.io/v1",title=document.getElementById("callback-title"),message=document.getElementById("callback-message"),retry=document.getElementById("retry-link");
 async function finish(){try{
  if(!window.Appwrite)throw Error("Appwrite SDK unavailable");
  const params=new URLSearchParams(location.search),tokenId=params.get("tokenId")||params.get("userId"),secret=params.get("secret");
  const c=new window.Appwrite.Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID),a=new window.Appwrite.Account(c);
  // Reuse an existing authenticated session. Only exchange the one-time
  // OAuth token when no browser session is active.
  let user=null;
  try{user=await a.get();}catch(_){}
  if(!user){
   if(!tokenId||!secret)throw Error("No active session or OAuth token was found.");
   await a.createSession({tokenId,secret});
   params.delete("secret");params.delete("tokenId");params.delete("userId");
   const clean=location.pathname+(params.toString()?"?"+params.toString():"");
   history.replaceState({},document.title,clean);
   user=await a.get();
  }
  const p=await a.getPrefs()||{};
  title.textContent="Welcome to TRIST";message.textContent="Your account is connected. Preparing your workspace…";
  const target=p.trist_onboarding_complete&&p.trist_active_mode==="provider"&&(p.trist_enabled_modes||[]).includes("provider")?"../provider-coming-soon/":(p.trist_customer_enabled||p.trist_role==="customer")&&p.trist_onboarding_complete?"../marketplace/":"../onboarding/";
  setTimeout(()=>location.replace(target),650);
 }catch(e){console.error("TRIST callback:",e);title.textContent="We couldn't finish signing in";message.textContent="Sign-in error: "+(e && e.message ? e.message : "Unknown Appwrite error")+". Please return to sign in and try again.";retry.hidden=false;}}
 finish();
})();