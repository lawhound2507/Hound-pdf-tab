# Hound-pdf-tab (하운드 PDF 탭판) 작업 안내

자세한 기능, 판별 변경: README.md

## 하는 일
- 갤럭시 탭에서 인터넷 없이 기록철 통합기록 PDF를 보고 S펜으로 표시하는 웹앱(PWA). 정적 파일만(`app/`).
- 사용자는 한국어로 말하는 코딩 비전문가(팀장님). 하운드 공통 규칙(hound-rules) 따름.

## 꼭 지킬 것
- 바깥으로 보내는 요청 없음(서버, 분석, 글꼴 CDN 모두 금지). 파일은 탭 안에서만, 최근 파일 사본은 이 탭 IndexedDB에만.
- 의뢰인, 사건 자료(이름, 사건번호, 기록 내용)를 코드, 커밋, 시험 자료에 넣지 않는다. 시험은 `tests/make_fake.py`가 만든 가짜 통합기록.
- 원본을 잃지 않는다: [저장]으로 원래 파일을 덮기 전, 그 파일의 지금 내용을 IndexedDB `backups`에 옛 판으로(파일 이름마다 최근 3개, app.js backupBeforeOverwrite). 옛 판을 못 남기면 덮지 않고 내려받기로(2026-11-06 점검).
- 증거번호 규칙은 PC 기록철 app/evidence.py와 같게(`app/evidence.js`, 시험 `python tests/evidence_parity.py`).
- 화면 모양이 바뀌는 것은 시안 먼저.

## 하운드 공통 디자인 (2026-12-19 1단계)
- `app/hound-base.css`는 `C:\Hound\_공통디자인\hound-base.css`를 그대로 복사한 것(고치지 말고 원본을 고친 뒤 다시 복사), index.html에서 app.css보다 먼저. 값은 변수(--h-...)로. 남색은 #14213D 하나. 점검 `python -X utf8 C:\Hound\_공통디자인\check_design.py app`.
- 3단계(판 17): app/hound-ui.js는 C:\Hound\_공통디자인\hound-ui.js를 그대로 복사(고치지 않음, 고칠 것은 총괄에). alert, confirm, prompt를 쓰지 않는다: 알림은 toast()(HUI.toast), 되돌릴 수 없는 일은 HUI.confirm(ok에 하는 일 이름), 입력은 HUI.ask. 머리 줄 로고는 icons/logo-h-white.png.
- 2단계(판 16, 색은 데일리만 빼고 남색 + 하늘색): 맨 위 줄(#bar)은 남색 머리 줄, 고른 것(.tb.on, [저장], .st.on, 고른 책갈피)은 --h-sky + 남색 글자. 새 색은 hound-base.css 변수만 쓴다. 쪽 바탕 회색과 펜 색은 그대로.

## 판 올리기
- 앱 파일을 고치면 `app/app.js` APP_VER와 `app/sw.js` VERSION(houndpdf-tab-N)을 같이 올린다(탭이 새 판을 받음).
- 이 저장소 작업 세션은 로컬 master 커밋까지. main push와 gh-pages 공개는 총괄 세션이 한다. 다 만들면 총괄에 커밋 해시와 판 번호.
- 커밋은 한국어, 작성자 `lawhound2507 <336872960+lawhound2507@users.noreply.github.com>`. 강제 push 금지.

## 시험(PC)
- `python -m http.server 47410 --bind 127.0.0.1 --directory C:\Hound\Hound-pdf-tab` 뒤 `http://localhost:47410/app/`.
- 화면이 숨겨지면 pdf.js 그리기와 requestAnimationFrame이 멈추니 시험 전 브라우저 탭을 앞으로.
- 저장 시험은 가짜 파일 핸들(getFile, createWritable)로 save(false)를 불러 덮어쓰기와 옛 판을 확인.

## 로딩이 느려지지 않게 (원칙, 2026-12-11)
- 켜기, 화면 열기, 단추 반응이 느려지면 안 된다. 무거운 일(대량 읽기, N: 파일 여럿 열기, 네트워크, 빌드, 사진 처리, 검사)은 켤 때나 화면을 그릴 때 기다리게 하지 말고 뒤에서 돌리거나 필요할 때 하고, 한 번 한 것은 저장해 두고 다시 쓴다.
- 고친 뒤에는 켜는 시간과 화면 여는 시간을 전과 비교해 재고 보고에 적는다.
- 팀장님 2026-12-11 「프로그램 짤 때 항상 로딩 느려지지 않도록 신경쓰는 거 모든 곳에 저장해놔. 이건 원칙이야.」
