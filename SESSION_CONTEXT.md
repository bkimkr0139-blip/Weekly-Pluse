# Weekly Pulse - 프로젝트 환경 정보

## 📌 새 세션 시작 시 확인할 내용

### 1. 로컬 환경
- **위치**: `C:\Users\User\Weekly-Pulse`
- **Git 저장소**: https://github.com/bkimkr0139-blip/Weekly-Pluse
- **SSH 키**: `C:\Users\User\OneDrive - (주)위즈베이스\앱\문서\카카오톡 받은 파일\AI_Department.key`

### 2. 서버 환경 (OCI)
- **서버**: ubuntu@193.122.107.159
- **프로젝트 위치**: `/home/ubuntu/`
- **백업 위치**: `/home/ubuntu/backups/`
- **허용 포트**: 3000-3010

### 3. 실행 중인 서비스 (PM2)
```bash
pm2 list
```
- **api-server** (id: 0) - 포트 3001
- **email-server** (id: 2) - 포트 3006  
- **vite-dev** (id: 1) - 포트 3004 (HMR 지원)

### 4. 주요 파일 위치

#### 서버
- API 서버: `/home/ubuntu/api-server.cjs`
- 이메일 서버: `/home/ubuntu/email-server/server.js`
- 데이터: `/home/ubuntu/data.json`
- 프론트엔드: `/home/ubuntu/src/`

#### 로컬
- 백업 파일: `./backups/`
- 임시 작업 파일: `./api-server-backup.cjs`, `./Registration-new.jsx` 등

## 🔧 프로젝트 기술 스택

### Backend
- Node.js + Express
- JSON 파일 기반 데이터 저장
- Nodemailer (이메일)

### Frontend
- React + Vite
- Tailwind CSS
- React Router
- Lucide React (아이콘)

## 📊 데이터 구조

### Users
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "password": "string",
  "role": "admin|manager|user",
  "teamId": "string",
  "organizationId": "string",
  "position": "string",
  "phone": "string",
  "status": "active|pending"
}
```

### Reports
```json
{
  "id": "string",
  "title": "string",
  "templateId": "string",
  "status": "draft|submitted|confirmed|archived",
  "authorId": "string",
  "authorName": "string",  // 최근 추가됨
  "data": {
    "completed": "string",
    "planned": "string",
    "notes": "string",
    "team": "string"
  },
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

## 📝 남은 작업

### 1. 같은 조직 내 확정 보고서 공유 기능
**목표**: 같은 조직의 멤버들이 확정(confirmed) 상태의 보고서를 볼 수 있도록 구현

**구현 방향**:
- MyReports 또는 별도 페이지에 "팀 보고서" 탭 추가
- API에서 조직 기반 보고서 필터링 추가
- 권한 확인: 같은 organizationId + status === 'confirmed'

**관련 파일**:
- `/home/ubuntu/src/pages/MyReports.jsx` (또는 `.js`)
- `/home/ubuntu/src/api/localEntities.js`
- `/home/ubuntu/api-server.cjs`

### 2. 이메일 발송 시 조직 멤버 자동 입력
**목표**: 확정 보고서 이메일 발송 시 조직 관리자와 멤버의 이메일을 자동으로 수신자 목록에 추가

**구현 방향**:
- EmailReportModal 컴포넌트 수정
- 현재 사용자의 조직 정보 가져오기
- 같은 조직의 모든 활성 사용자 이메일 수집
- 수신자 입력란에 기본값으로 설정

**관련 파일**:
- `/home/ubuntu/src/components/EmailReportModal.jsx`
- API: `/api/users`, `/api/organizations`

## 🚀 새 세션 시작 명령어

### 환경 확인
```bash
# 서버 연결 테스트
ssh -i "C:\Users\User\OneDrive - (주)위즈베이스\앱\문서\카카오톡 받은 파일\AI_Department.key" ubuntu@193.122.107.159 "pm2 list"

# 서비스 상태 확인
ssh -i "C:\Users\User\OneDrive - (주)위즈베이스\앱\문서\카카오톡 받은 파일\AI_Department.key" ubuntu@193.122.107.159 "curl -s http://localhost:3001/api/users | head -c 200"

# Git 상태 확인
git status
git log --oneline -5
```

### 파일 다운로드 (필요 시)
```bash
# 최신 백업 다운로드
scp -i "C:\Users\User\OneDrive - (주)위즈베이스\앱\문서\카카오톡 받은 파일\AI_Department.key" ubuntu@193.122.107.159:/home/ubuntu/backups/weekly-pulse-backup-20251006-135916.tar.gz ./

# 주요 파일 다운로드
scp -i "C:\Users\User\OneDrive - (주)위즈베이스\앱\문서\카카오톡 받은 파일\AI_Department.key" ubuntu@193.122.107.159:/home/ubuntu/src/pages/MyReports.jsx ./
scp -i "C:\Users\User\OneDrive - (주)위즈베이스\앱\문서\카카오톡 받은 파일\AI_Department.key" ubuntu@193.122.107.159:/home/ubuntu/src/components/EmailReportModal.jsx ./
```

## ✅ 완료된 작업 (2025-10-06)

1. ✅ 회원가입 간소화 (이메일 + 비밀번호 + 이름 + 이메일 인증)
2. ✅ 비밀번호 재설정 기능 (이메일로 임시 비밀번호)
3. ✅ 로그인한 사용자 이름으로 보고서 작성자 표시
4. ✅ 관리자 보고서 삭제 기능 오류 수정

## 🔗 접속 정보

- **웹 인터페이스**: http://193.122.107.159:3004
- **API 서버**: http://193.122.107.159:3001/api
- **GitHub**: https://github.com/bkimkr0139-blip/Weekly-Pluse

## 📦 최신 백업

- **날짜**: 2025-10-06 13:59:16
- **로컬**: `./backups/server-backup-20251006-135916.tar.gz`
- **서버**: `/home/ubuntu/backups/weekly-pulse-backup-20251006-135916.tar.gz`
- **GitHub**: 커밋 416d55c
