# TAESAN

TAESAN은 `티끌모아 태산`이라는 의미를 담은 소비 분석형 가계부 서비스입니다.  
수입과 지출을 기록하고, 돈의 흐름을 한눈에 확인해 더 나은 소비 습관을 만드는 것을 목표로 했습니다.

## 1. 프로젝트 개요

- 서비스명: `TAESAN`
- 한 줄 소개: 소비 흐름을 기록하고 분석해 작은 지출을 관리 습관으로 바꿔주는 가계부 서비스
- 핵심 가치: 기록, 흐름 파악, 소비 패턴 확인, 꾸준한 관리

## 2. 기술 스택

- Frontend: `Next.js App Router`, `React`, `TypeScript`, `Tailwind CSS`
- Backend: `Next.js Route Handlers`
- Database: `MariaDB`, `mysql2/promise`
- Auth: `bcrypt`, `jose`
- Deploy/Test: `GCP`, `Cloudflare Tunnel`

## 3. 주요 기능

- 회원가입 / 로그인 / 로그아웃
- JWT + HttpOnly 쿠키 기반 인증
- 수입 / 지출 거래 등록
- 거래 내역 조회
- 거래 수정 / 삭제
- 대시보드 요약 카드
- 카테고리별 지출 비율 확인
- 마이페이지에서 회원 정보 및 누적 기록 확인

## 4. 주요 페이지

- `/` : 랜딩 페이지
- `/login` : 로그인
- `/signup` : 회원가입
- `/dashboard` : 대시보드
- `/transactions` : 거래 내역
- `/transactions/new` : 거래 입력
- `/transactions/[id]` : 거래 수정
- `/mypage` : 마이페이지

## 5. API 구성

- `POST /api/auth/signup` : 회원가입
- `POST /api/auth/login` : 로그인
- `POST /api/auth/logout` : 로그아웃
- `GET /api/auth/me` : 현재 로그인 사용자 조회
- `GET /api/categories` : 카테고리 조회
- `GET /api/dashboard/summary` : 대시보드 요약 조회
- `GET /api/transactions` : 거래 목록 조회
- `POST /api/transactions` : 거래 등록
- `GET /api/transactions/[id]` : 거래 상세 조회
- `PATCH /api/transactions/[id]` : 거래 수정
- `DELETE /api/transactions/[id]` : 거래 삭제

## 6. 데이터베이스 및 SQL 구성

사용 테이블과 컬럼 정보

```bash
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(50) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    category_id INT NOT NULL,
    type ENUM('income', 'expense') NOT NULL,
    amount INT NOT NULL,
    memo VARCHAR(255),
    transaction_date DATE NOT NULL,
    payment_method VARCHAR(50),
    is_fixed BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);
```

기본 카테고리 데이터 예시

```bash
INSERT INTO categories (name, type) VALUES
('월급', 'income'),
('용돈', 'income'),
('부업', 'income'),
('기타수입', 'income'),
('식비', 'expense'),
('카페/간식', 'expense'),
('교통', 'expense'),
('쇼핑', 'expense'),
('고정지출', 'expense'),
('취미/여가', 'expense'),
('의료', 'expense'),
('기타지출', 'expense');
```

주요 SQL

1. 회원가입 시 사용자 저장

```bash
INSERT INTO users (email, password, name, role)
VALUES (?, ?, ?, 'user');
```

2. 로그인 시 사용자 조회

```bash
SELECT id, email, password, name, role
FROM users
WHERE email = ?
LIMIT 1;
```

3. 거래 등록

```bash
INSERT INTO transactions (
  user_id,
  category_id,
  type,
  amount,
  memo,
  transaction_date,
  payment_method,
  is_fixed
)
VALUES (?, ?, ?, ?, ?, ?, ?, ?);
```

4. 거래 목록 조회

```bash
SELECT
  t.id,
  t.user_id,
  t.category_id,
  c.name AS category_name,
  t.type,
  t.amount,
  t.memo,
  t.transaction_date,
  t.payment_method,
  t.is_fixed,
  t.created_at
FROM transactions t
INNER JOIN categories c ON c.id = t.category_id
WHERE t.user_id = ?
  AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
ORDER BY t.transaction_date DESC, t.id DESC;
```

5. 거래 수정

```bash
UPDATE transactions
SET
  category_id = ?,
  type = ?,
  amount = ?,
  memo = ?,
  transaction_date = ?,
  payment_method = ?,
  is_fixed = ?
WHERE id = ? AND user_id = ?;
```

6. 거래 삭제

```bash
DELETE FROM transactions
WHERE id = ? AND user_id = ?;
```

7. 대시보드 요약 집계

```bash
SELECT
  COALESCE(SUM(CASE WHEN type = 'income' THEN amount END), 0) AS total_income,
  COALESCE(SUM(CASE WHEN type = 'expense' THEN amount END), 0) AS total_expense,
  COALESCE(SUM(CASE WHEN type = 'expense' AND is_fixed = TRUE THEN amount END), 0) AS fixed_expense
FROM transactions
WHERE user_id = ?
  AND DATE_FORMAT(transaction_date, '%Y-%m') = ?;
```

8. 카테고리별 지출 비율 집계

```bash
SELECT
  c.id AS category_id,
  c.name AS category_name,
  SUM(t.amount) AS total_amount
FROM transactions t
INNER JOIN categories c ON c.id = t.category_id
WHERE t.user_id = ?
  AND t.type = 'expense'
  AND DATE_FORMAT(t.transaction_date, '%Y-%m') = ?
GROUP BY c.id, c.name
ORDER BY total_amount DESC
LIMIT 5;
```

## 7. 프론트엔드 구성 방식

- App Router 기반 페이지 구성
- 공통 레이아웃과 UI 컴포넌트 분리
- 클라이언트 API 요청은 `lib/api.ts`에서 관리
- 반복되는 클라이언트 로직은 `hooks`로 분리
- 주요 페이지는 서버 컴포넌트에서 DB를 조회해 안정적으로 렌더링
- 조회성 SQL은 `lib/services` 계층으로 분리해 페이지와 API가 함께 재사용

## 8. 인증 방식

- 회원가입 시 `bcrypt`로 비밀번호 해시 저장
- 로그인 시 `jose`로 JWT 발급
- JWT를 `HttpOnly Cookie`에 저장
- 보호 페이지는 쿠키를 검증해 로그인 여부를 확인

## 9. 트러블슈팅

### 1. Cloudflare Tunnel 환경에서 개발 서버 리소스 차단

- 문제: 외부 주소로 접속했을 때 Next.js dev 리소스가 차단되어 폼이 정상 동작하지 않았음
- 해결: next.config 파일을 수정해서 해결

### 2. DB 연결 설정 혼선

- 문제: 로컬 환경에서 먼저 테스트하고 이후 GCP로 배포했을 때 회원가입하면 DB에 저장되지 않았었음
- 해결: `lib/db.ts` 기준으로 실제 연결 정보를 통일해서 확인

### 3. 중복 SQL 정리

- 문제: 페이지와 API에 같은 SQL이 중복되어 유지보수 시 수정 지점이 늘어났음
- 해결: `lib/services` 계층을 추가해 조회성 SQL을 재사용 구조로 정리

## 10. 실행 방법

```bash
npm install
npm run dev
```

브라우저 접속

```bash
[http://localhost:3000](https://phases-transition-ports-package.trycloudflare.com/)
```
