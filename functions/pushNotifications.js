const {onDocumentCreated}=require("firebase-functions/v2/firestore");
const {getFirestore}=require("firebase-admin/firestore");
const {getMessaging}=require("firebase-admin/messaging");
const {logger}=require("firebase-functions");

const db=getFirestore();

/**
 * Sends a browser push for each new in-app notification.
 * Device tokens are stored on the matching users/{uid} record in fcmTokens.
 */
exports.sendEmeraldPushNotification=onDocumentCreated("notifications/{notificationId}",async event=>{
 const notification=event.data?.data();
 if(!notification)return;
 const recipient=String(notification.recipient||"").trim();
 if(!recipient)return;
 const users=await db.collection("users").where("username","==",recipient).get();
 if(users.empty){logger.info("No user record found for push recipient",recipient);return;}
 const targets=[];
 for(const user of users.docs){
  const tokens=Array.isArray(user.data().fcmTokens)?user.data().fcmTokens:[];
  for(const token of tokens)if(typeof token==="string"&&token&&!targets.some(t=>t.token===token))targets.push({token,userRef:user.ref});
 }
 if(!targets.length){logger.info("No registered push devices for",recipient);return;}
 const chunks=[];
 for(let i=0;i<targets.length;i+=500)chunks.push(targets.slice(i,i+500));
 for(const chunk of chunks){
  const response=await getMessaging().sendEachForMulticast({
   tokens:chunk.map(t=>t.token),
   notification:{title:String(notification.title||"Emerald Games"),body:String(notification.body||"You have a new notification.")},
   data:{url:"/social.html",notificationId:String(event.params.notificationId)},
   webpush:{fcmOptions:{link:"https://securly-plans.monroecorp.org/social.html"},notification:{icon:"/favicon.svg",badge:"/favicon.svg"}}
  });
  const removals=[];
  response.responses.forEach((result,index)=>{
   if(!result.success){
    const code=result.error?.code||"";
    if(code.includes("registration-token-not-registered")||code.includes("invalid-registration-token")){
     const target=chunk[index];
     removals.push(updateDocSafe(target.userRef,target.token));
    }else logger.warn("Push delivery failed",code);
   }
  });
  await Promise.all(removals);
 }
});

async function updateDocSafe(userRef,token){
 const {FieldValue}=require("firebase-admin/firestore");
 return userRef.update({fcmTokens:FieldValue.arrayRemove(token)});
}
