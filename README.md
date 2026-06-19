# 매일습관 챌린지 - Habit Tracker

매일매일 더 나은 나를 만드는 심플한 습관 관리 앱입니다.

## 🚀 Firebase Hosting 배포 방법 (Spark 무료 플랜)

이 앱은 정적 수출(Static Export) 방식으로 구성되어 있어, Firebase의 무료 등급에서도 완벽하게 작동합니다.

### 1. 사전 준비
- [Firebase Console](https://console.firebase.google.com/)에서 새 프로젝트를 생성하세요.
- 이때 정하는 **Project ID**가 기본 URL(`https://<project-id>.web.app`)이 됩니다.

### 2. 빌드 및 배포
터미널에서 다음 명령어를 순서대로 실행하세요:

```bash
# 1. 정적 파일 생성 (out 폴더가 생성됩니다)
npm run build

# 2. Firebase CLI 설치 (이미 있다면 생략)
npm install -g firebase-tools

# 3. 로그인 및 초기화
firebase login
firebase init hosting
# ? What do you want to use as your public directory? (public) -> out 입력
# ? Configure as a single-page app (rewrite all urls to /index.html)? -> Yes

# 4. 배포
firebase deploy
```

### 3. 링크 이름(URL) 변경하기
- **도메인 연결**: 본인 소유의 도메인이 있다면 Firebase Console > Hosting > '커스텀 도메인 추가' 버튼을 통해 연결 가능합니다.
- **프로젝트 ID**: 기본 제공되는 `.web.app` 주소를 바꾸고 싶다면, 새로운 프로젝트 ID로 프로젝트를 다시 생성해야 합니다.

## 주요 기능
- **습관 관리**: 최대 10개까지 습관 등록 및 관리
- **다양한 뷰**: 일간, 주간, 월간 리포트 제공
- **스트릭(Streak)**: 연속 달성 일수 실시간 계산
- **백업 및 복원**: JSON 파일을 통한 데이터 안전 보관
- **챌린지 시작일 설정**: 나만의 시작 날짜 지정 가능
