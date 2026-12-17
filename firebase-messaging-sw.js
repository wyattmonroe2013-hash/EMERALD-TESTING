importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
 apiKey:"AIzaSyBLghWLth0syJhARDMWiJ7xNwyJAh7MWjQ",
 authDomain:"securly-plans-main.firebaseapp.com",
 projectId:"securly-plans-main",
 storageBucket:"securly-plans-main.firebasestorage.app",
 messagingSenderId:"613499545769",
 appId:"1:613499545769:web:baa071714434c4814de1b8"
});
const messaging=firebase.messaging();
messaging.onBackgroundMessage(payload=>{
 const title=payload?.notification?.title||payload?.data?.title||"Emerald Games";
 const options={
  body:payload?.notification?.body||payload?.data?.body||"You have a new notification.",
  icon:new URL("./favicon.svg",self.registration.scope).href,
  badge:new URL("./favicon.svg",self.registration.scope).href,
  data:{url:payload?.data?.url||new URL("social.html",self.registration.scope).href}
 };
 return self.registration.showNotification(title,options);
});
self.addEventListener("notificationclick",event=>{
 event.notification.close();
 const target=event.notification?.data?.url||new URL("social.html",self.registration.scope).href;
 event.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(windows=>{
  for(const client of windows){if("focus" in client){client.navigate(target);return client.focus()}}
  return clients.openWindow(target);
 }));
});
