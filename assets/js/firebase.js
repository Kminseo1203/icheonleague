// Firebase 콘솔의 웹 앱 설정값을 아래에 붙여넣으세요.
const config={apiKey:"AIzaSyCOOyGaw6Qzw6BxBaeZcHubhmhqDtI5eSo",authDomain:"ichoenleague.firebaseapp.com",projectId:"ichoenleague",storageBucket:"ichoenleague.firebasestorage.app",messagingSenderId:"428192760427",appId:"1:428192760427:web:27d5ad1bb6b3d0dd28672e"};
export const ADMIN='kmimseo1203@gmail.com';
export const ready=!config.apiKey.startsWith('YOUR_');
export let fs,au,db,auth;
if(ready){
  const u=n=>`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}.js`;
  const {initializeApp}=await import(u('app'));
  fs=await import(u('firestore'));au=await import(u('auth'));
  const app=initializeApp(config);db=fs.getFirestore(app);auth=au.getAuth(app);
}
