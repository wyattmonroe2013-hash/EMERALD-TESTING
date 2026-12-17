import {getMessaging,isSupported,getToken,onMessage,deleteToken} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging.js";
import {collection,query,where,getDocs,doc,updateDoc,arrayUnion,arrayRemove} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {app,db} from "./firebase.js";

const VAPID_KEY="BCDlkH0Kp2EWLGF3KA08a-FaGm9bMkPoIGWN9bPz5jdVOHAiyK5xg7Bfz1U236BHvG4l7QOKH2l_UI0DbwwTInI";
let messagingPromise;
let registrationPromise;
let foregroundListenerReady=false;

export function getPushNotificationStatus(){
 return {unsupported:typeof window==="undefined"||!("Notification" in window)||!("serviceWorker" in navigator),permission:("Notification" in window)?Notification.permission:"unsupported"};
}
async function getMessagingInstance(){
 if(!await isSupported())throw new Error("This browser does not support Firebase web push.");
 if(!messagingPromise)messagingPromise=Promise.resolve(getMessaging(app));
 return messagingPromise;
}
async function getServiceWorker(){
 if(!("serviceWorker" in navigator))throw new Error("Service workers are not supported by this browser.");
 if(!registrationPromise){
  const workerUrl=new URL("../firebase-messaging-sw.js",import.meta.url);
  const scopeUrl=new URL("../",import.meta.url);
  registrationPromise=navigator.serviceWorker.register(workerUrl.href,{scope:scopeUrl.href});
 }
 return registrationPromise;
}
async function saveToken(token){
 const username=localStorage.getItem("username");
 if(!username||localStorage.getItem("loggedIn")!=="true")throw new Error("Sign in to Emerald Games before enabling notifications.");
 const matches=await getDocs(query(collection(db,"users"),where("username","==",username)));
 if(matches.empty)throw new Error("Could not find your Emerald Games user record to register this device.");
 await updateDoc(doc(db,"users",matches.docs[0].id),{fcmTokens:arrayUnion(token)});
 localStorage.setItem("fcmToken",token);
}
async function removeTokenFromUser(token){
 const username=localStorage.getItem("username");
 if(!username||!token)return;
 const matches=await getDocs(query(collection(db,"users"),where("username","==",username)));
 await Promise.all(matches.docs.map(item=>updateDoc(doc(db,"users",item.id),{fcmTokens:arrayRemove(token)})));
}
export async function initPushNotifications({requestPermission=false}={}){
 if(!("Notification" in window))throw new Error("This browser does not support notifications.");
 if(requestPermission&&Notification.permission==="default"){
  const permission=await Notification.requestPermission();
  if(permission!=="granted")return null;
 }
 if(Notification.permission!=="granted")return null;
 const [messaging,registration]=await Promise.all([getMessagingInstance(),getServiceWorker()]);
 const token=await getToken(messaging,{vapidKey:VAPID_KEY,serviceWorkerRegistration:registration});
 if(!token)throw new Error("Firebase did not return a device token. Check the Firebase Web Push certificate and VAPID key.");
 await saveToken(token);
 if(!foregroundListenerReady){
  foregroundListenerReady=true;
  onMessage(messaging,async payload=>{
   const title=payload?.notification?.title||payload?.data?.title||"Emerald Games";
   const body=payload?.notification?.body||payload?.data?.body||"You have a new notification.";
   try{const activeRegistration=await getServiceWorker();await activeRegistration.showNotification(title,{body,icon:"/favicon.svg",badge:"/favicon.svg",data:{url:payload?.data?.url||"/social.html"}})}
   catch(error){console.warn("Could not display foreground push notification",error)}
  });
 }
 return token;
}
export async function disablePushNotifications(){
 const messaging=await getMessagingInstance();
 const token=localStorage.getItem("fcmToken");
 if(token)await removeTokenFromUser(token);
 await deleteToken(messaging);
 localStorage.removeItem("fcmToken");
 return true;
}
