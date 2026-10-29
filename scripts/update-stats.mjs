// 새 회차 데이터를 stats.json에 반영한다.
// 사용법: node scripts/update-stats.mjs <draws.json>
// draws.json 형식: { "latest": 1248, "draws": { "1248": { "m": [6개], "b": 보너스, "date": "YYYYMMDD" }, ... } }
// draws에는 (stats.last+1 ~ latest) 회차와 (latest-99 ~ latest) 회차가 모두 들어 있어야 한다.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const statsPath = fileURLToPath(new URL("../stats.json", import.meta.url));
const input = JSON.parse(readFileSync(process.argv[2], "utf8"));
const stats = JSON.parse(readFileSync(statsPath, "utf8"));
const fail = (msg) => { console.error("중단: " + msg); process.exit(1); };

const latest = Number(input.latest);
if (!Number.isInteger(latest)) fail("latest 값이 없어요.");
if (latest <= stats.last) { console.log(`새 회차 없음 (최신 ${stats.last}회)`); process.exit(0); }

const draw = (ep) => {
  const d = input.draws[ep];
  if (!d) fail(`${ep}회 데이터가 없어요.`);
  const m = d.m.map(Number), b = Number(d.b);
  const ok = m.length === 6 && new Set(m).size === 6 && [...m, b].every((n) => Number.isInteger(n) && n >= 1 && n <= 45) && !m.includes(b);
  if (!ok) fail(`${ep}회 번호가 이상해요: ${JSON.stringify(d)}`);
  return { m, b, date: String(d.date) };
};

for (let ep = stats.last + 1; ep <= latest; ep++) {
  const { m, b } = draw(ep);
  m.forEach((n) => stats.main[n - 1]++);
  stats.bonus[b - 1]++;
}
stats.recent100 = Array(45).fill(0);
for (let ep = latest - 99; ep <= latest; ep++) draw(ep).m.forEach((n) => stats.recent100[n - 1]++);

const L = draw(latest);
const iso = `${L.date.slice(0, 4)}-${L.date.slice(4, 6)}-${L.date.slice(6, 8)}`;
stats.last = latest;
stats.to = iso;
stats.latest = { round: latest, date: iso, nums: [...L.m].sort((a, b) => a - b), bonus: L.b };

const sum = (a) => a.reduce((s, v) => s + v, 0);
if (sum(stats.main) !== latest * 6) fail(`본번호 합계 ${sum(stats.main)} ≠ ${latest * 6}`);
if (sum(stats.bonus) !== latest) fail(`보너스 합계 ${sum(stats.bonus)} ≠ ${latest}`);
if (sum(stats.recent100) !== 600) fail(`최근 100회 합계 ${sum(stats.recent100)} ≠ 600`);

const json = JSON.stringify(stats, null, 2).replace(/\[\s+([\d,\s]+?)\s+\]/g, (_, xs) => "[" + xs.replace(/\s+/g, "") + "]");
writeFileSync(statsPath, json + "\n");

const E = latest * 6 / 45;
const chi = stats.main.reduce((s, c) => s + (c - E) ** 2 / E, 0);
const top = stats.main.map((c, i) => [i + 1, c]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 5);
console.log(`${latest}회까지 반영 (${iso}) · 당첨번호 ${stats.latest.nums.join(", ")} + ${L.b}`);
console.log(`상위 5개: ${top.map(([n, c]) => `${n}번 ${c}회`).join(", ")}`);
console.log(`χ² ${chi.toFixed(1)} (자유도 44, 5% 기준선 60.5 ${chi < 60.5 ? "미만" : "이상"})`);
