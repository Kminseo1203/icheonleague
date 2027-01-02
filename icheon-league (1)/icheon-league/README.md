# 이천 리그 ICHEON LEAGUE

## 설정 (필수)
1. Firebase 프로젝트에서 웹 앱을 등록하고 설정값을 `assets/js/firebase.js`에 붙여넣기
2. Authentication > 로그인 방법 > Google 사용 설정
3. Authentication > 설정 > 승인된 도메인에 사이트 주소 추가
4. Firestore를 만들고 규칙 탭에 `firestore.rules` 내용을 붙여넣고 게시

## 배포
`npx wrangler deploy`
