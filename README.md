# AQbar 공식 웹사이트 (v5)

2026년 12월 개편 버전입니다. **아직 운영 사이트가 아닙니다.**
지금 https://aqbar.ai 는 `hjun116/aqbar-website-v4` 레포가 서비스하고 있습니다.

- 시안 원본: 디자인 시안 전달본 `aqbar_landing_1127` (2026-12-04)
- 배포 방식(전환 후): GitHub Pages (`main` 브랜치 기준 자동 배포)
- **`CNAME` 파일은 일부러 넣지 않았습니다.** 도메인 전환하는 날에만 추가합니다 (아래 "도메인 전환 절차")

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
├── assets/
│   ├── css/                    reset · base · layout · common · main.css
│   ├── js/                     common · ui · section-transition.js
│   │   └── lib/                gsap.min.js, ScrollTrigger.min.js
│   ├── fonts/                  PretendardVariable.woff2
│   ├── images/
│   │   ├── common/             새 로고 (logo_aqbar.svg, logo_aqbar_white.svg, logo_symbol.svg)
│   │   └── icon/               아이콘 묶음 (ico_sprite.svg)
│   ├── aqbar-logo*.svg         v4 로고 (개인정보 처리방침 페이지용)
│   ├── aqbar-symbol.svg        v4 심볼
│   └── og-main.png             카카오톡·링크 공유 미리보기 (1200×630)
│
├── privacy/index.html          개인정보 처리방침 v1.2 (v4 에서 그대로 가져옴)
├── privacy/v1-1/index.html     이전 버전 보관본
├── hiring/, diagnosis/         옛 주소 → 첫 화면으로 자동 이동
├── fonts/                      v4 글꼴 (개인정보 처리방침 페이지용)
│
├── contact-config.js           문의 폼 전송 주소 (Google Apps Script)
├── google-apps-script/         문의 접수 서버 코드 백업본 (여기서 고쳐도 반영 안 됨)
│
├── favicon.ico / favicon.svg / favicon-32.png / apple-touch-icon.png
├── robots.txt, sitemap.xml     검색엔진 설정
└── .nojekyll                   GitHub Pages 설정용 빈 파일 (지우지 마세요)
```

---

## 시안에서 바꾼 것 (기록 순서)

1. 디자인 시안 원본을 넣음 (`.git`, `.vscode`, `.DS_Store`, 쓰지 않는 제품 화면 캡처 제외 / 코드 메모의 참고 사이트 이름 삭제)
2. `html/main.html` → `index.html`, 경로 `../assets/` → `assets/`, 시안 확인용 목록 페이지·`include/` 삭제
3. v4 에서 필수 파일 복사 (개인정보 처리방침, 옛 주소 이동 페이지, 아이콘, 검색 설정 등)
4. 머리 정보 추가: Google Analytics(`G-YD8F18L7QG`, v4 와 동일), canonical, 공유 미리보기, 아이콘, 처리방침 링크

---

## 남은 일 (전환 전 필수)

- [ ] **문의 폼 전송 연동** — 시안은 화면 동작만 있고 전송은 막혀 있음
  - 새 항목(연락처, 문의 내용, 개인정보 동의)이 생겨서 Google Apps Script 도 수정·재배포 필요
- [ ] **개인정보 수집·이용 동의 문구 확인** — "보관 기간: 상담 종료 후 1년" 이 처리방침 v1.2 와 맞는지
- [ ] 서비스 영상 섹션 포함 여부 결정 (v4 에는 있고 시안에는 없음)
- [ ] 쓰지 않는 파일 정리 (`logo_symbol.svg`) — 시안 제작 측 확인 후
- [ ] 문의 접수 시 Google Analytics `generate_lead` 이벤트 기록 (v4 와 동일하게)
- [ ] PC·모바일 화면 최종 확인

---

## 로컬에서 미리보기

프로젝트 폴더에서 아래 명령어를 실행합니다.

```
python3 -m http.server 8000
```

브라우저에서 `http://localhost:8000` 으로 접속합니다. 끌 때는 `Ctrl + C`.

---

## 도메인 전환 절차 (v4 → v5)

1. 이 레포를 **공개(public)** 로 바꿉니다 (무료 요금제는 공개 레포만 GitHub Pages 가능)
   - Settings → 맨 아래 Danger Zone → Change visibility
2. 이 레포 Settings → Pages → Branch: `main` / `/ (root)` 로 켭니다
3. v4 레포 Settings → Pages 에서 Custom domain(`aqbar.ai`)을 지웁니다
4. 이 레포에 `CNAME` 파일(내용: `aqbar.ai`)을 추가하고, Settings → Pages 의 Custom domain 에 `aqbar.ai` 입력
5. Enforce HTTPS 체크 → https://aqbar.ai 접속 확인 (반영까지 몇 분 걸릴 수 있음)
6. 문의 폼에 이름 "테스트"로 한 번 제출해서 스프레드시트·알림 메일 확인

문제가 생기면 3~4번을 반대로 해서 v4 로 되돌립니다.
