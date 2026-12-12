// 빌드 후 검사 (postbuild): out/의 모든 HTML에서 화면에 보이는 글자에 코드 조각이 새어 나왔는지 본다.
// 2026-12-12 검토: 한국어 사례 말풍선에 "{v.aiQ}"·"{v.aiBadge}"가 그대로 보였다 — 사전 값에 자리표시자가 남은 것.
// <script>·<style>·주석과 태그 속성은 빼고, 글자 노드에서 {이름} · {이름.이름} 모양과 "undefined"·"NaN"·"[object Object]"를 찾는다.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "out");

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".html")) files.push(p);
  }
};
walk(out);

const PATTERNS = [
  [/\{[A-Za-z_$][\w$]*(?:\.[\w$]+)*\}/g, "중괄호 자리표시자"],
  [/\bundefined\b/g, "undefined"],
  [/\bNaN\b/g, "NaN"],
  [/\[object Object\]/g, "[object Object]"],
];

const problems = [];
for (const file of files) {
  const html = readFileSync(file, "utf8")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ");
  // 태그(속성 포함)를 지우고 글자만 남긴다
  const text = html.replace(/<[^>]+>/g, "\n");
  for (const [re, label] of PATTERNS) {
    for (const m of text.matchAll(re)) {
      problems.push(`${relative(out, file)} — ${label}: "${m[0]}"`);
    }
  }
}

if (problems.length) {
  console.error(`[check-output] 화면 글자에 코드 조각 ${problems.length}건:\n  ` + problems.slice(0, 30).join("\n  "));
  process.exit(1);
}
console.log(`[check-output] OK — HTML ${files.length}개, 화면 글자에 코드 조각 없음`);
