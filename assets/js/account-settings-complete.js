(function(){
  const firstValue=(...values)=>values.find(v=>v!==undefined&&v!==null&&String(v).trim()!=="")||"";
  const verified=s=>["verified","approved","complete","completed"].includes(String(s||"").toLowerCase());
  const esc=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("\'","&#039;");
  function mapAccountData({mode,prefs={},account={},providerProfile={},avatarUrl="",verificationStatus=""}){
    const activeMode=mode==="provider"?"provider":"customer",status=verificationStatus||providerProfile.verification_status||"";
    return{activeMode,displayName:firstValue(activeMode==="provider"?providerProfile.display_name:"",prefs.trist_display_name,account.name,"TRIST user"),
      username:firstValue(providerProfile.username,prefs.trist_username,prefs.username),city:firstValue(providerProfile.city,prefs.trist_city),
      country:firstValue(providerProfile.country,prefs.trist_country),avatarUrl,isVerified:verified(status),
      verificationLabel:verified(status)?"Verified":(["pending","in_review","submitted"].includes(String(status).toLowerCase())?"In review":status?"Action needed":""),
      availabilityLabel:({available:"Available",busy:"Busy",offline:"Not available",away:"Away"})[String(providerProfile.availability||"").toLowerCase()]||"",profileVisibility:providerProfile.published===false?"limited":(prefs.trist_profile_visibility||"public"),isFounder:String(account.email||"").toLowerCase()==="opeyemirufai884@gmail.com",isYoungProvider:["13_15","16_17"].includes(prefs.trist_age_band)};
  }
  function dialog({title,message,confirmText="Save",danger=false,fields=[],previewUrl=""}){
    return new Promise(resolve=>{
      const back=document.createElement("div");back.className="trist-dialog-backdrop";
      const fieldHtml=fields.map(f=>`<div class="trist-account-field"><label for="trist-dialog-${f.name}">${f.label}</label>${f.type==="select"?`<select id="trist-dialog-${f.name}" name="${f.name}">${f.options.map(o=>`<option value="${esc(o.value)}" ${o.value===f.value?"selected":""}>${esc(o.label)}</option>`).join("")}</select>`:`<input id="trist-dialog-${f.name}" name="${f.name}" type="${f.type||"text"}" maxlength="${f.maxLength||160}" value="${esc(f.value||"")}">`}</div>`).join("");
      back.innerHTML=`<div class="trist-dialog" role="dialog" aria-modal="true"><h2></h2><p></p>${previewUrl?`<img class="trist-photo-preview" src="${previewUrl}" alt="Selected profile photo">`:""}${fieldHtml}<div class="trist-dialog-actions"><button class="trist-dialog-btn ${danger?"danger":"primary"}" data-confirm></button><button class="trist-dialog-btn" data-cancel>Cancel</button></div></div>`;
      back.querySelector("h2").textContent=title;back.querySelector("p").textContent=message;back.querySelector("[data-confirm]").textContent=confirmText;
      const close=v=>{back.remove();resolve(v);};back.querySelector("[data-confirm]").onclick=()=>{const values={};fields.forEach(f=>values[f.name]=back.querySelector('[name="'+f.name+'"]').value);close(values);};
      back.querySelector("[data-cancel]").onclick=()=>close(null);back.onclick=e=>{if(e.target===back)close(null);};document.body.append(back);
    });
  }
  async function mountAccountPage(container,options){
    const {mode,prefs={},account={},providerProfile={},avatarUrl="",verificationStatus="",onModeChange,onPhotoUpload,onRemovePhoto,onSignOut,onDeleteAccount,onProviderSetupRequired,onSavePublicName,onSaveAvailability,onSavePreferences}=options;
    const data=mapAccountData({mode,prefs,account,providerProfile,avatarUrl,verificationStatus});
    window.TRISTAccountSettings.renderAccountPage(container,data,{
      async onAction(action){
        if(action==="delete-account"){const ok=await dialog({title:"Delete your TRIST account?",message:"This is a warning only. Account deletion is not enabled here. Active projects, funds and records must be resolved through a secure process.",confirmText:"I understand",danger:true});if(ok)window.TRISTUI?.toast?.("Account deletion is not available yet. Your account has not been changed.");return;}
        if(action==="remove-photo"){const ok=await dialog({title:"Remove your profile picture?",message:"Your current profile photo will be removed from your TRIST account and supported public profile surfaces.",confirmText:"Remove photo",danger:true});if(ok)await onRemovePhoto?.();return;}
        if(action==="edit-public-name"){const v=await dialog({title:"Public display name",message:"This is the name other people see on your TRIST profile and conversations.",fields:[{name:"name",label:"Public name",value:data.displayName,maxLength:120}],confirmText:"Save name"});if(!v)return;if(!v.name.trim()){window.TRISTUI?.toast?.("Enter a public name.","error");return;}await onSavePublicName?.(v.name.trim());return;}
        if(action==="availability"){const v=await dialog({title:"Your availability",message:"Choose how customers should understand your current availability.",fields:[{name:"availability",label:"Availability",type:"select",value:providerProfile.availability||"offline",options:[{value:"available",label:"Available"},{value:"busy",label:"Busy"},{value:"offline",label:"Not available"}]}],confirmText:"Save availability"});if(v)await onSaveAvailability?.(v.availability);return;}
        if(action==="notifications"||action==="privacy-safety"){
          const notifications=action==="notifications";
          const fields=notifications?[
            {name:"messages",label:"Message notifications",type:"select",value:prefs.trist_notification_messages===false?"off":"on",options:[{value:"on",label:"On"},{value:"off",label:"Off"}]},
            {name:"projects",label:"Project updates",type:"select",value:prefs.trist_notification_project_updates===false?"off":"on",options:[{value:"on",label:"On"},{value:"off",label:"Off"}]},
            {name:"updates",label:"Product updates",type:"select",value:prefs.trist_product_updates===true?"on":"off",options:[{value:"on",label:"On"},{value:"off",label:"Off"}]}
          ]:[
            {name:"visibility",label:"Public profile visibility",type:"select",value:data.profileVisibility,options:[{value:"public",label:"Public"},{value:"limited",label:"Hidden from discovery"}]},
            {name:"safety",label:"Safety and account notices",type:"select",value:prefs.trist_safety_notices===false?"off":"on",options:[{value:"on",label:"Enabled"},{value:"off",label:"Disabled"}]}
          ];
          const v=await dialog({title:notifications?"Notification preferences":"Privacy and safety",message:"Changes are saved to your existing TRIST account preferences.",fields,confirmText:"Save preferences"});if(v)await onSavePreferences?.(action,v);return;
        }
        if(action==="security"){window.TRISTUI?.toast?.("Password and sign-in management is not connected in this workspace yet.");return;}
        window.TRISTAccountRoutes.navigate(data.activeMode,action,{
          onSignOut:async()=>{const ok=await dialog({title:"Sign out of TRIST?",message:"You will need to sign in again to access your account.",confirmText:"Sign out"});if(ok)await onSignOut?.();},
          onNotReady:()=>window.TRISTUI?.toast?.("This section is not available yet."),
          onLocalAction:()=>window.TRISTUI?.toast?.("This setting is not available yet.")
        });
      },
      async onModeChange(nextMode){if(nextMode===data.activeMode)return;await onModeChange?.(nextMode);},
      async onPhotoSelected(file){
        if(!file.type.startsWith("image/")||!["image/jpeg","image/png","image/webp"].includes(file.type)){window.TRISTUI?.toast?.("Choose a JPG, PNG or WEBP image.","error");return;}
        if(file.size>5*1024*1024){window.TRISTUI?.toast?.("Profile photo must be 5MB or smaller.","error");return;}
        const url=URL.createObjectURL(file);try{const ok=await dialog({title:"Use this profile photo?",message:"This photo will be used on your TRIST profile and other supported public surfaces.",confirmText:"Save photo",previewUrl:url});if(ok)await onPhotoUpload?.(file);}finally{URL.revokeObjectURL(url);}
      }
    });
  }
  window.TRISTAccountComplete={mapAccountData,mountAccountPage};
})();