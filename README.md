# Weekly Pulse

조직 내 주간 보고서 관리 시스템

## 주요 기능

- 이메일 인증을 통한 회원가입
- 조직별 사용자 관리
- 주간 보고서 작성 및 제출
- 매니저 대시보드
  - 팀원 보고서 조회 및 편집
  - AI를 활용한 보고서 병합
  - 상위 조직장 제출 기능

## 기술 스택

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: JSON 파일 기반 (개발용)

## 설치 및 실행

1. 의존성 설치
```bash
npm install
```

2. 개발 서버 실행
```bash
# Frontend (Vite)
npm run dev

# Backend (API Server)
node api-server.cjs
```

## API 엔드포인트

### 인증
- POST /api/register: 회원가입
- POST /api/auth/send-verification: 이메일 인증 코드 발송
- POST /api/auth/verify-email: 이메일 인증 코드 확인
- POST /api/login: 로그인

### 보고서
- GET /api/reports: 보고서 목록 조회
- POST /api/reports: 보고서 생성
- GET /api/reports/:id: 보고서 상세 조회
- PUT /api/reports/:id: 보고서 수정

### 매니저 기능
- GET /api/manager/team-members/:managerId: 팀원 목록 조회
- GET /api/manager/team-reports/:managerId: 팀 보고서 목록 조회
- POST /api/manager/report/:reportId/comment: 보고서에 코멘트 추가
- PUT /api/manager/report/:reportId/edit: 보고서 내용 수정
- POST /api/manager/merge-reports: 보고서 병합
- POST /api/manager/submit-merged-report: 병합된 보고서 제출