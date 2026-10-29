# 로또 6/45

로또 6/45 번호 생성기와 역대 출현 통계를 보여 주는 웹앱(PWA)이에요. 폰 홈 화면에 설치해서 쓸 수 있어요.

- `index.html`: 앱 화면 (번호 생성, 고정수·제외수, 최신 당첨번호, 출현 통계)
- `stats.json`: 동행복권 공식 추첨결과로 집계한 번호별 출현 횟수
- `sw.js`: 오프라인 캐시
- `scripts/update-stats.mjs`: 새 회차를 `stats.json`에 반영하는 스크립트

## 통계 갱신

새 회차 데이터를 아래 형식의 JSON으로 저장한 뒤 실행해요. 검증(번호 범위·중복·합계)을 통과해야 `stats.json`이 바뀌어요.

```json
{ "latest": 1248, "draws": { "1248": { "m": [1, 2, 3, 4, 5, 6], "b": 7, "date": "20261031" } } }
```

`draws`에는 `stats.json`의 `last` 다음 회차부터 최신 회차까지, 그리고 최근 100회가 모두 들어 있어야 해요.

```bash
node scripts/update-stats.mjs draws.json
```
