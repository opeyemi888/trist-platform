(() => {
 const PROJECT_ID="6b35a29900214c6c13eb",ENDPOINT="https://fra.cloud.appwrite.io/v1",title=document.getElementById("callback-title"),message=document.getElementById("callback-message"),retry=document.getElementById("retry-link"),SESSION_KEY="trist_session_last_activity_v1";
 async function finish(){try{
  if(!window.Appwrite)throw Error("Appwrite SDK unavailable");
  const params=new URLSearchParams(location.search),tokenId=params.get("tokenId")||params.get("userId"),secret=params.get("secret");
  const c=new window.Appwrite.Client().setEndpoint(ENDPOINT).setProject(PROJECT_ID),a=new window.Appwrite.Account(c);
  // Appwrite returns a one-time OAuth token to the success URL. Exchange it
  // for a browser session before calling account.get().
  if(tokenId&&secret){await a.createSession({tokenId,secret});params.delete("secret");params.delete("tokenId");params.delete("userId");const clean=location.pathname+(params.toString()?"?"+params.toString():"");history.replaceState({},document.title,clean);}else{throw Error("Missing OAuth token parameters in callback URL.");}
  const user=await a.get();
  try{sessionStorage.setItem(SESSION_KEY,String(Date.now()));}catch(_){}
  const p=await a.getPrefs()||{};
  title.textContent="Welcome to TRIST";message.textContent="Your account is connected. Preparing your workspace…";
  const target=p.trist_role==="provider"?"../provider-coming-soon/":p.trist_role==="customer"&&p.trist_onboarding_complete?"../marketplace/":"../onboarding/";
  setTimeout(()=>location.replace(target),650);
 }catch(e){console.error("TRIST callback:",e);title.textContent="We couldn't finish signing in";message.textContent="Sign-in error: "+(e && e.message ? e.message : "Unknown Appwrite error")+". Please return to sign in and try again.";retry.hidden=false;}}
 finish();
})();