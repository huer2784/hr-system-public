# HR System

## 프로젝트 개요

React 학습하기 위해 시작한 개인 인사관리 프로젝트.
조직·직원 관리 화면을 시작으로 인사발령, 근태, 휴가, 결재 기능을 구현하고, Spring Boot 기반 API와 인증, AWS 배포 환경까지 구축.

## 운영 목표

- 2026년 말까지 AWS에 첫 버전 배포 및 운영 시작
- 실제 인사 업무에 활용할 수 있는 시스템 구축

## 업무 화면

| 메뉴 | 주요 기능 | 상태 |
| --- | --- | --- |
| 로그인 | 사용자 로그인 | 완료 |
| 대시보드 | 대시보드 | 완료 |
| 직원관리 | 직원 목록 조회, 등록 및 상세 정보 관리 | 완료 |
| 조직관리 | 조직 트리 기반 부서 조회·선택 및 상세 정보 관리 | 완료 |
| 인사발령 | 발령 내역 조회 및 등록 | 완료 |
| 근태관리 | 근태 현황 조회, 출퇴근 등록 및 근무시간 표시 | 완료 |
| 휴가관리 | 휴가 현황 조회 및 등록 | 완료 |
| 결재관리 | 결재 목록, 상신함, 결재선 관리 | 완료 |
| 시스템관리 | 역할·권한·메뉴·공통코드 관리 | 완료 |

## 인증

- Spring Security와 JWT Access Token 기반 인증
- 로그인 시 Refresh Token 발급
- Redis 기반 Refresh Token 저장 및 TTL을 통한 만료 관리

## 배포 및 운영

- Docker Compose 기반 로컬 실행 환경 구성
- Nginx 리버스 프록시 구성
- 프론트엔드, 백엔드, Redis 간 Docker 네트워크 분리
- AWS EC2에 Docker와 Docker Compose 설치
- EC2에서 애플리케이션 빌드 및 컨테이너 기동 완료
- EC2에서 실행 중인 애플리케이션과 Amazon RDS PostgreSQL 연동 확인
- EC2 공인 IP를 통한 외부 접속 및 화면·API 동작 확인
- 도메인 연결 및 HTTPS 적용
- GitHub Actions 기반 배포 자동화

## 남은 배포 작업
- 

## 향후 과제

- OAuth2 로그인 연동
- Kubernetes 기반 컨테이너 배포 및 운영 구성

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| Frontend | React, TypeScript, Vite, MUI, TanStack Query, Axios |
| Backend | Java 17, Spring Boot, Spring Security, Spring Data JPA, JWT |
| Data | PostgreSQL, Redis |
| Infrastructure | Docker, Docker Compose, Nginx, AWS EC2, Amazon RDS |


## 공개 범위

이 저장소는 포트폴리오용 소스 공개본입니다. DB 스키마와 초기 데이터는 포함하지 않습니다.

## JWT 설정

실행할 때 `JWT_SECRET` 환경변수를 직접 설정합니다. 

Docker Compose를 사용하는 경우 `hr-system-infra/.env`에 `JWT_SECRET` 값을 추가하고, `compose.yml`의 `api.environment`에 아래 설정을 추가해 API 컨테이너에 전달합니다.

Local 에서 사용하시는 경우 application-local.properties 에 app.jwt-secret 값으로 추가하여 진행합니다.

JWT 시크릿은 `hr-system-api`에서 `KeyMakerTest`의 `Base64keyMaker` 테스트를 실행해 생성할 수 있습니다. 출력된 Base64 문자열을 `JWT_SECRET` 값으로 설정합니다.
