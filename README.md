# HR System

조직과 직원 정보를 관리하는 인사관리 시스템

업무 기능부터 인증, 배포, 운영까지 직접 구축하는 개인 프로젝트

## 운영 목표

- 2026년 말까지 서비스 배포 및 운영
- 실제 운영 가능한 인사관리 시스템 구축

## 업무 기능

- 조직 트리 기반 부서 조회 및 선택
- 직원 조회 및 상세 정보 관리
- 부서·직원·기간별 검색

## 인증 고도화 계획

- OAuth2 기반 로그인 적용
- JWT Access Token과 Refresh Token 인증 흐름 완성
- Access Token 만료 시 자동 재발급
- 로그인 상태 유지
- Redis 기반 Refresh Token 저장 및 만료 관리

## 배포 및 운영 계획

- Docker 기반 애플리케이션 컨테이너화
- Kubernetes 기반 배포 및 실행 관리
- AWS EC2 기반 서비스 운영
- Amazon RDS 기반 PostgreSQL 운영

## 현재 진행 상태

- 직원·조직 조회 및 공통 검색 컴포넌트 개발 중
- JWT Access Token 인증 적용
- Refresh Token 생성 구현
- Refresh Token 자동 재발급 및 Redis 연동 예정

--------------------------------------------

## 초기 목표 화면

- 로그인
- 대시보드
  - 관리자 대시보드
  - 직원 대시보드
- 직원관리
- 조직관리
- 인사발령
- 근태관리
  - 근태현황
  - 출퇴근등록
- 휴가관리
- 결재관리
  - 결재함
  - 상신함
- 시스템관리
  - 역할관리
  - 권한관리
  - 메뉴관리
  - 공통코드관리

## 공개 범위

이 저장소는 포트폴리오용 소스 공개본입니다. DB 스키마와 초기 데이터는 포함하지 않습니다.

## JWT 설정

실행할 때 `JWT_SECRET` 환경변수를 직접 설정합니다. 

Docker Compose를 사용하는 경우 `hr-system-infra/.env`에 `JWT_SECRET` 값을 추가하고, `compose.yml`의 `api.environment`에 아래 설정을 추가해 API 컨테이너에 전달합니다.

Local 에서 사용하시는 경우 application-local.properties 에 app.jwt-secret 값으로 추가하여 진행합니다.

JWT 시크릿은 `hr-system-api`에서 `KeyMakerTest`의 `Base64keyMaker` 테스트를 실행해 생성할 수 있습니다. 출력된 Base64 문자열을 `JWT_SECRET` 값으로 설정합니다.
