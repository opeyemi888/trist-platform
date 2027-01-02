(function(){
  const customerRoutes={
    "personal-information":"?view=account-section&section=personal-information",
    "email-phone":"?view=account-section&section=email-phone",
    "verification":"?view=account-section&section=identity-verification",
    "wallet":"?view=wallet",
    "public-profile":"",
    "view-public-profile":"",
    "provider-profile":"",
    "my-services":"",
    "saved-providers":"?view=saved",
    "payment-history":"?view=wallet",
    "notifications":"",
    "privacy-safety":"",
    "support":"?view=support"
  };
  const providerRoutes={
    "personal-information":"?view=registration",
    "email-phone":"?view=registration",
    "verification":"?view=verification",
    "wallet":"",
    "public-profile":"?view=profile",
    "view-public-profile":"?view=profile",
    "provider-profile":"?view=profile",
    "my-services":"?view=services",
    "requirements":"?view=requirements",
    "registration":"?view=registration",
    "safety-centre":"?view=safety",
    "founder-verification":"?view=founder-verification",
    "earnings":"",
    "saved-providers":"",
    "payment-history":"",
    "notifications":"",
    "privacy-safety":"",
    "support":""
  };
  const notReadyActions=new Set(["hiring-preferences","terms","privacy-policy","delete-account","earnings"]);
  function navigate(mode,action,handlers={}){
    if(action==="sign-out"){handlers.onSignOut?.();return;}
    if(["notifications","privacy-safety","edit-public-name","availability"].includes(action)){handlers.onLocalAction?.(action);return;}
    if(notReadyActions.has(action)){handlers.onNotReady?.(action);return;}
    const route=(mode==="provider"?providerRoutes:customerRoutes)[action];
    if(!route){handlers.onNotReady?.(action);return;}
    if(mode==="provider"&&action==="provider-profile"||mode==="provider"&&action==="view-public-profile"||mode==="provider"&&action==="public-profile"){window.location.search=route;return;}
    if(route)window.location.search=route;else handlers.onNotReady?.(action);
  }
  window.TRISTAccountRoutes={navigate};
})();