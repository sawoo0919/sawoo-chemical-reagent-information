# QR로 만나는 화학 (웹 교과서)

시약과 교과서 분자의 3D 구조 · 안전카드를 QR로 보는 정적 웹사이트예요. 서버나 빌드가 필요 없어요.

## 파일
- `index.html` : 화면 틀과 디자인
- `app.js` : 화면을 그리는 코드 (보통 수정 불필요)
- `data.js` : **물질 내용(원고) — 여기만 고치면 돼요**

## GitHub Pages로 공개하기
1. 새 **Public** 레포지토리를 만들어요. (무료 계정은 공개 레포에서만 Pages를 쓸 수 있어요.)
2. 이 폴더의 파일 4개(`index.html`, `app.js`, `data.js`, `README.md`)를 레포 맨 위(루트)에 올려요. (Add file → Upload files)
3. 레포 Settings → Pages → Source를 "Deploy from a branch", Branch를 `main` / `(root)`로 정하고 Save. (메뉴 이름은 조금 다를 수 있어요.)
4. 1~2분 뒤 `https://계정이름.github.io/레포이름/` 주소가 나와요.
5. 폰에서 열어서 목차와 `?s=h2o2` 페이지가 뜨는지 확인해요.

## QR 주소 규칙
- 목차: `https://계정이름.github.io/레포이름/`
- 물질: `https://계정이름.github.io/레포이름/?s=물질id`
- QR을 인쇄한 뒤에는 레포 이름·계정 이름·물질 id를 바꾸지 않아요.

## 주의
- 공개 레포예요. 이름·학번·학교 위치·사람 얼굴 사진은 넣지 않아요.
- 안전 정보는 구입한 제품의 제조사 MSDS를 기준으로 쓰고, 선생님 검수 후 `status`를 `"checked"`로 바꿔요.
- `data.js`는 쉼표와 따옴표가 하나만 빠져도 페이지 전체가 비어 보여요. 수정한 뒤 꼭 폰으로 확인해요.
