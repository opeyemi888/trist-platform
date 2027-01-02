(function(){
  const esc=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
  const initials=name=>String(name||"T").trim().split(/\s+/).slice(0,2).map(p=>p[0]?.toUpperCase()||"").join("")||"T";
  function row(item){return `<button class="trist-settings-row ${item.danger?"trist-danger":""}" type="button" data-account-action="${esc(item.action)}"><span class="trist-row-icon">${item.icon}</span><span class="trist-row-text"><span class="trist-row-title">${esc(item.title)}</span>${item.subtitle?`<span class="trist-row-sub">${esc(item.subtitle)}</span>`:""}</span>${item.value?`<span class="trist-row-value">${esc(item.value)}</span>`:""}<span class="trist-row-arrow">›</span></button>`;}
  function section(title,items){if(!items.length)return"";return `<section class="trist-settings-section">${title?`<h2 class="trist-settings-heading">${esc(title)}</h2>`:""}<div class="trist-settings-card">${items.map(row).join("")}</div></section>`;}
  function renderAccountPage(container,data,handlers={}){
    const mode=data.activeMode==="provider"?"provider":"customer",displayName=data.displayName||"TRIST user";
    const username=data.username?`@${String(data.username).replace(/^@/,"")}`:"Username not set",location=[data.city,data.country].filter(Boolean).join(", ");
    const accountItems=[
      {icon:"👤",title:"Personal information",subtitle:"Private account details",action:"personal-information"},
      {icon:"📱",title:"Email and phone",subtitle:"Your private contact details",action:"email-phone"},
      {icon:"🔐",title:"Security and sign-in",subtitle:"Password and account access",action:"security"},
      {icon:"✍️",title:"Public display name",subtitle:"Edit the name people see on TRIST",action:"edit-public-name"},
      ...(data.avatarUrl?[{icon:"🗑️",title:"Remove profile picture",subtitle:"Remove your current public photo",action:"remove-photo"}]:[]),
      {icon:"🪪",title:"Identity verification",subtitle:"Verification status and documents",action:"verification",value:data.verificationLabel||""},
      {icon:"👛",title:"Wallet and payments",subtitle:"Wallet and payment records",action:"wallet"},
      {icon:"🌐",title:"Public profile",subtitle:"How people see your profile",action:"public-profile"}
    ];
    const providerItems=mode==="provider"?[
      {icon:"🧰",title:"Provider profile",subtitle:"Skills, bio and services",action:"provider-profile"},
      {icon:"🟢",title:"Availability",subtitle:"Your current work availability",action:"availability",value:data.availabilityLabel||""},
      {icon:"🛠️",title:"My services",subtitle:"Manage services you offer",action:"my-services"},
      {icon:"📋",title:"Verification requirements",subtitle:"Submit or correct evidence",action:"requirements"},
      {icon:"📝",title:"Provider registration",subtitle:"Manage provider registration details",action:"registration"},
      {icon:"💸",title:"Earnings and payout",subtitle:"Earnings and withdrawal account",action:"earnings"},
      ...(data.isYoungProvider?[{icon:"🛟",title:"Young Provider Safety Centre",subtitle:"Age-aware safety guidance",action:"safety-centre"}]:[]),
      ...(data.isFounder?[{icon:"🛡️",title:"Founder verification management",subtitle:"Review verification submissions",action:"founder-verification"}]:[])
    ]:[];
    const customerItems=mode==="customer"?[
      {icon:"🔖",title:"Saved services",subtitle:"Services you saved",action:"saved-providers"},
      {icon:"🎯",title:"Hiring preferences",subtitle:"Categories you hire for",action:"hiring-preferences"},
      {icon:"🧾",title:"Payment history",subtitle:"Payments and receipts",action:"payment-history"}
    ]:[];
    const preferenceItems=[
      {icon:"🔔",title:"Notifications",subtitle:"Messages, projects and product updates",action:"notifications"},
      {icon:"🔒",title:"Privacy and safety",subtitle:"Profile visibility and safety preferences",action:"privacy-safety"}
    ];
    const supportItems=[
      {icon:"💬",title:"Help and support",subtitle:"Get help from TRIST",action:"support"},
      {icon:"📄",title:"Terms and conditions",action:"terms"},
      {icon:"🛡️",title:"Privacy policy",action:"privacy-policy"}
    ];
    const dangerItems=[{icon:"↩️",title:"Sign out",action:"sign-out"},{icon:"🗑️",title:"Delete account",action:"delete-account",danger:true}];
    container.innerHTML=`<main class="trist-account-page"><div class="trist-account-wrap">
      <div class="trist-account-top"><div class="trist-account-logo">trist<span>.</span></div><button class="trist-public-btn" type="button" data-account-action="notifications" aria-label="Notifications">🔔</button></div>
      <h1 class="trist-account-title">Account</h1>
      <section class="trist-profile-card"><div class="trist-avatar-wrap"><div class="trist-avatar">${data.avatarUrl?`<img src="${esc(data.avatarUrl)}" alt="">`:esc(initials(displayName))}</div><button class="trist-camera-btn" type="button" data-account-action="change-photo" aria-label="Change profile photo">📷</button><input type="file" accept="image/jpeg,image/png,image/webp" hidden data-account-photo-input></div>
      <div class="trist-profile-main"><div class="trist-profile-name"><span>${esc(displayName)}</span>${data.isVerified?'<span class="trist-verified" title="Verified">✔</span>':""}</div><div class="trist-profile-meta">${esc(username)}${location?` · ${esc(location)}`:""}</div><button class="trist-public-btn" type="button" data-account-action="view-public-profile">${mode==="provider"?"Manage public profile":"Public profile preview"}</button></div></section>
      <div class="trist-mode-switch" role="tablist" aria-label="Account mode"><button type="button" data-account-mode="customer" class="${mode==="customer"?"active":""}">Customer</button><button type="button" data-account-mode="provider" class="${mode==="provider"?"active":""}">Provider</button></div>
      ${section("Account",accountItems)}${section("Provider",providerItems)}${section("Customer",customerItems)}${section("Preferences",preferenceItems)}${section("Support",supportItems)}${section("",dangerItems)}
      <p class="trist-account-note">TRIST account settings</p></div></main>`;
    const photoInput=container.querySelector("[data-account-photo-input]");
    container.querySelectorAll("[data-account-action]").forEach(button=>button.addEventListener("click",()=>{const action=button.dataset.accountAction;if(action==="change-photo"){photoInput?.click();return;}Promise.resolve(handlers.onAction?.(action)).catch(error=>window.TRISTUI?.toast?.(error.message||"This setting could not be opened.","error"));}));
    photoInput?.addEventListener("change",()=>{const file=photoInput.files?.[0];if(file)Promise.resolve(handlers.onPhotoSelected?.(file)).catch(error=>window.TRISTUI?.toast?.(error.message||"The profile photo could not be saved.","error"));photoInput.value="";});
    container.querySelectorAll("[data-account-mode]").forEach(button=>button.addEventListener("click",()=>Promise.resolve(handlers.onModeChange?.(button.dataset.accountMode)).catch(error=>window.TRISTUI?.toast?.(error.message||"Could not switch account mode.","error"))));
  }
  window.TRISTAccountSettings={renderAccountPage};
})();