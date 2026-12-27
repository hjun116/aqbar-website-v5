# AQbar 공식 웹사이트 (v5)

2026년 12월 개편 버전입니다. **2026-12-04 부터 https://aqbar.ai 운영 사이트입니다.**
(이전 v4 는 `hjun116/aqbar-website-v4` 레포에 보관 — 문제가 생기면 아래 "도메인 전환 절차"를 반대로 해서 되돌림)

- 시안 원본: 디자인 시안 전달본 `aqbar_landing_1127` (2026-12-04)
- 배포 방식: GitHub Pages (`main` 브랜치 기준 자동 배포)
- `CNAME` 파일(내용 `aqbar.ai`)은 도메인 연결용입니다. **지우지 마세요** (지우면 aqbar.ai 연결이 풀립니다)

---

## 기술 구성

빌드 도구가 **없습니다.** HTML·CSS·JavaScript 파일이 그대로 서비스됩니다.

- 디자인(CSS)과 동작(JS)이 파일별로 나뉘어 있습니다
- 스크롤 연출에 GSAP + ScrollTrigger 를 씁니다 (`assets/js/lib/`, 외부 CDN 없이 직접 포함)
- 글꼴: Pretendard Variable 통파일 (`assets/fonts/`)

---

## 폴더 구조

```
.
├── index.html                  메인 페이지 (/) ← 시안 html/main.html
├── en/index.html               영문 페이지 (/en/) — 한국어 페이지와 CSS·JS 를 같이 씀
├── assets/
│   ├── css/                    reset · base · layout · common · main.css, en.css(영문 전용)
│   ├── js/                     common · ui · section-transition.js
│   │   └── lib/                gsap.min.js, ScrollTrigger.min.js
│   ├── fonts/                  PretendardVariable.woff2
│   ├── images/
│   │   ├── common/             새 로고 (logo_aqbar.svg, logo_aqbar_white.svg, logo_symbol.svg)
│   │   └── icon/               아이콘 묶음 (ico_sprite.svg)
│   ├── aqbar-logo*.svg         v4 로고 (개인정보 처리방침 페이지용)
│   ├── aqbar-symbol.svg        v4 심볼
│   └── og-main.png             카카오톡·링크 공유 미리보기 (2400×1260, 1200×630 의 2배 고화질)
│                               og-main-en.png 는 영문 페이지용
│
├── privacy/index.html          개인정보 처리방침 v1.4 (2026-12-08 시행)
├── privacy/v1-3/index.html     이전 버전 보관본 (v1.3, 검색 제외)
├── privacy/v1-2/index.html     이전 버전 보관본 (v1.2, 검색 제외)
├── privacy/v1-1/index.html     이전 버전 보관본 (v1.1, 검색 제외)
├── hiring/, diagnosis/         옛 주소 → 첫 화면으로 자동 이동
├── fonts/                      v4 글꼴 (개인정보 처리방침 페이지용)
│
├── contact-config.js           문의 폼 전송 주소 (Google Apps Script, v4 와 같은 주소)
├── google-apps-script/         문의 접수 서버 코드 백업본 (여기서 고쳐도 반영 안 됨)
│
├── favicon.ico / favicon.svg / favicon-32.png / apple-touch-icon.png
├── robots.txt, sitemap.xml     검색엔진 설정
└── .nojekyll                   GitHub Pages 설정용 빈 파일 (지우지 마세요)
```

---

## 영문 페이지 (/en/)

- **한국어 문구를 고치면 `en/index.html` 도 같이 고쳐야 합니다** (자동으로 바뀌지 않음)
- 투자자·파트너에게 서비스를 소개하는 용도라 FAQ, 면접 준비 시간 40% 수치, 답변 기한 안내는 일부러 뺐습니다
- 줄바꿈·글자 크기 등 영문만의 조정은 `assets/css/en.css` 에만 적습니다 (한국어 페이지에 영향 없음)
- 메뉴 열기, FAQ 더보기, 문의 폼 안내 문구는 `assets/js/common.js`, `assets/js/ui.js` 안에 한국어·영어가 같이 있습니다
- 영문 페이지에서 온 문의는 관심 항목 맨 앞에 `[EN]` 이 붙습니다

---

## 시안에서 바꾼 것 (기록 순서)

1. 디자인 시안 원본을 넣음 (`.git`, `.vscode`, `.DS_Store`, 쓰지 않는 제품 화면 캡처 제외 / 코드 메모의 참고 사이트 이름 삭제)
2. `html/main.html` → `index.html`, 경로 `../assets/` → `assets/`, 시안 확인용 목록 페이지·`include/` 삭제
3. v4 에서 필수 파일 복사 (개인정보 처리방침, 옛 주소 이동 페이지, 아이콘, 검색 설정 등)
4. 머리 정보 추가: Google Analytics(`G-YD8F18L7QG`, v4 와 동일), canonical, 공유 미리보기, 아이콘, 처리방침 링크

---

## 남은 일 (전환 전 필수)

- [x] **문의 폼 전송 연동** — `assets/js/ui.js` 의 `initContactForm` 에서 전송 (v4 와 같은 Apps Script 주소)
- [x] **Google Apps Script 새 버전 재배포** (2026-12-04 완료, 미리보기 주소에서 테스트 제출로 시트·메일·연락처 확인)
  - 코드를 다시 고칠 때도 배포 관리 → 연필 → 새 버전 (**'새 배포' 를 누르면 주소가 바뀌니 주의**)
- [x] **개인정보 안내** — 동의 체크박스 대신 안내 문구 + 처리방침 링크 (처리방침 v1.3 과 항목·목적·보유기간 일치)
- [ ] 서비스 영상 섹션 포함 여부 결정 (v4 에는 있고 시안에는 없음)
- [ ] 쓰지 않는 파일 정리 (`logo_symbol.svg`) — 시안 제작 측 확인 후
- [x] 문의 접수 시 Google Analytics `generate_lead` 이벤트 기록 (v4 와 동일)
- [ ] PC·모바일 화면 최종 확인

---

## 로컬에서 미리보기

프로젝트 폴더에서 아래 명령어를 실행합니다.

```
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000` 으로 접속합니다. 끌 때는 `Ctrl + C`.

---

## 도메인 전환 절차 (v4 → v5) — 2026-12-04 완료

1. 이 레포를 **공개(public)** 로 바꿉니다 (무료 요금제는 공개 레포만 GitHub Pages 가능)
   - Settings → 맨 아래 Danger Zone → Change visibility
2. 이 레포 Settings → Pages → Branch: `main` / `/ (root)` 로 켭니다
3. v4 레포 Settings → Pages 에서 Custom domain(`aqbar.ai`)을 지웁니다
4. 이 레포에 `CNAME` 파일(내용: `aqbar.ai`)을 추가하고, Settings → Pages 의 Custom domain 에 `aqbar.ai` 입력
5. Enforce HTTPS 체크 → https://aqbar.ai 접속 확인 (반영까지 몇 분 걸릴 수 있음)
6. 문의 폼에 이름 "테스트"로 한 번 제출해서 스프레드시트·알림 메일 확인

문제가 생기면 3~4번을 반대로 해서 v4 로 되돌립니다.

---

## 문의 폼이 동작하는 구조

```
방문자가 관심 항목·이름·회사명·이메일(필수)·연락처·문의 내용(선택) 입력 → [신청하기]
      ↓
assets/js/ui.js (initContactForm) ← 입력 확인 후 전송
      ↓
contact-config.js 의 Google Apps Script 주소로 POST
      ↓
스프레드시트 '문의' 시트에 한 줄 기록 (A~F: 기존 칸, G: 연락처, H: 문의 내용) + 알림 메일
```

- 관심 항목은 화면에 보이는 이름 그대로 기록됩니다 (`Free Trial, 채용 평가` 등)
- 접수되면 Google Analytics 에 `generate_lead` 이벤트가 기록됩니다
- 테스트로 제출하면 실제 시트에 쌓이고 메일도 갑니다. **이름 칸에 "테스트"** 라고 적어 주세요

---

## 개인정보 처리방침 개정 절차 (v1.4 부터)

1. 현재 `privacy/index.html` 을 `privacy/vX-Y/index.html` 로 복사해 보관합니다.
   본문은 그대로 두고 `noindex`, 제목의 버전 표기, 상단 안내(적용 기간과 현행 방침 링크), 경로(`../` → `../../`)만 바꿉니다
2. `privacy/index.html` 을 새 버전으로 수정하고 버전·고지일·시행일, 제14조 변경 이력을 갱신합니다
3. 고지 시점 (제14조, v1.4 부터) : 홈페이지에 게시하고 변경 이력에 남기면 게시와 함께 시행할 수 있습니다
   - 처리 목적 변경, 실제 제3자 제공·국외이전 추가처럼 큰 변경은 법무 검토 후 필요하면 미리 알린 뒤 시행합니다
4. `sitemap.xml` 의 `/privacy/` `lastmod` 를 게시일로 바꿉니다
5. **문의 폼 항목을 바꾸면** 처리방침 제2조·제4조·제7조(국외이전 표)의 도입 문의 항목도 같이 맞춥니다
