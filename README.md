# QR로 만나는 화학 (웹 교과서)

시약과 교과서 분자의 3D 구조 · 안전카드를 QR로 보는 웹사이트입니다. 서버나 빌드가 필요 없습니다.

## 파일
- `index.html` : 화면 틀과 디자인
- `app.js` : 화면을 그리는 코드 (보통 수정 불필요)
- `data.js` : **물질 내용(원고)과 단원 목록 — 여기만 고치면 돼요**
- `equilibrium.html` : 교과서 단원 「3-1. 가역 반응과 화학 평형」 시뮬레이션

## QR 주소 규칙
- 목차: `https://sawoo0919.github.io/sawoo-chemical-reagent-information/`
- 물질: `https://sawoo0919.github.io/sawoo-chemical-reagent-information/?s=물질id`
  - `glycerin`, `ki`, `riboflavin`, `znso4`, `cuso4`
- 단원: `https://sawoo0919.github.io/sawoo-chemical-reagent-information/equilibrium.html`
- QR을 인쇄한 뒤에는 레포 이름·계정 이름·물질 id를 바꾸면 안 됩니다.

## 주의
- 공개 레포입니다. 이름·학번·학교 위치·사람 얼굴 사진은 넣지 않습니다.
- 안전 정보는 구입한 제품의 제조사 MSDS를 기준으로 쓰고, 선생님 검수 후 `status`를 `"checked"`로 바꿉니다.
- `data.js`는 쉼표와 따옴표가 하나만 빠져도 페이지 전체가 비어 보입니다. 수정한 뒤 꼭 폰으로 확인합니다.
