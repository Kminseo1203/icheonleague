// Firebase 콘솔의 웹 앱 설정값을 아래에 붙여넣으세요.
const config={apiKey:"YOUR_API_KEY",authDomain:"YOUR_PROJECT_ID.firebaseapp.com",projectId:"YOUR_PROJECT_ID",appId:"YOUR_APP_ID"};
export const ADMIN='kmimseo1203@gmail.com';
export const ready=!config.apiKey.startsWith('YOUR_');
export let fs,au,db,auth;
if(ready){
  const u=n=>`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}.js`;
  const {initializeApp}=await import(u('app'));
  fs=await import(u('firestore'));au=await import(u('auth'));
  const app=initializeApp(config);db=fs.getFirestore(app);auth=au.getAuth(app);
}
