# PDF·팩스 → JPG 변환

https://insu-tools.github.io/pdf-jpg/

PDF와 팩스(TIF)를 올리면 페이지마다 JPG 한 장으로 바꾸고, 눌러서 크게 볼 수 있는 팀 공용 웹앱.

- 변환은 전부 브라우저 안에서 한다. PDF·TIF·이미지는 서버로 올라가지 않는다.
- PDF: 비밀번호 PDF, 글꼴이 안 들어간 한글 PDF(CMap) 지원.
- 팩스 TIF: 여러 장(멀티페이지), 팩스 압축(CCITT G3·G4)·LZW 등. 가로·세로 해상도가 다른 표준 팩스(204×98dpi)는 원래 비율로 맞춤.
- 사진(JPG·PNG·GIF·BMP·WEBP)도 열어서 보기·JPG 저장.
- 크게 보기: 썸네일 누르면 전체 화면 · ← → 넘기기 · 확대(+, 두 번 누르기, Ctrl+휠) · 돌리기(그 장 JPG에 반영).
- 화질 3단계(카톡용 · 표준 · 선명), 한 장 저장 · ZIP 저장 · PC 폴더 저장 · 휴대폰 공유(카톡 등).
- 홈 화면·바탕화면 설치(PWA). 설치한 안드로이드 앱은 다른 앱의 [공유]로 PDF·TIF를 받고, PC 앱은 PDF·TIF 연결 프로그램으로 쓸 수 있다(TIF 더블클릭 → 바로 크게 보기).

## 같은 저장소의 다른 앱
- `pptx/` — PPTX 열기·편집·변환 (https://insu-tools.github.io/pdf-jpg/pptx/). 따로 설치되는 앱이고, 위 `sw.js`는 `pptx/` 주소를 건드리지 않는다.

## 고칠 때
- 화면·기능: `index.html` 하나. 고친 뒤 `sw.js`의 `VER`를 바꿔야 설치한 폰·PC에 새 화면이 뜬다.
- 라이브러리: `vendor/` — pdf.js 3.11.174 (Apache-2.0, cmaps·standard_fonts 포함), JSZip 3.10.1 (MIT), UTIF.js 3.1.0 (MIT, TIF 읽기), pako 2.2.0 inflate (MIT AND Zlib, UTIF가 씀).
