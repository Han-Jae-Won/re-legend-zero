#!/usr/bin/env node
/**
 * RE:LEGEND ZERO — 2nd-Round Contest Executable Prototype Packager
 *
 * Packages the Next.js static export (`out/`) into a self-contained,
 * zero-dependency offline executable bundle with one-click launchers
 * for Windows (Node / Python / built-in PowerShell fallback) and macOS/Linux.
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");
const DIST_ROOT = path.join(ROOT, "release", "2nd-round");
const BUNDLE_NAME = "RE-LEGEND-ZERO-Prototype-2ndRound";
const STAGE_DIR = path.join(DIST_ROOT, BUNDLE_NAME);
const ZIP_PATH = path.join(DIST_ROOT, `${BUNDLE_NAME}.zip`);

if (!fs.existsSync(OUT_DIR)) {
  console.error("[ERROR] `out/` directory not found. Run `npm run build` first.");
  process.exit(1);
}

fs.rmSync(STAGE_DIR, { recursive: true, force: true });
fs.mkdirSync(STAGE_DIR, { recursive: true });

// 1. Copy built static export into `game/`
const GAME_DIR = path.join(STAGE_DIR, "game");
fs.cpSync(OUT_DIR, GAME_DIR, { recursive: true });

// 2. Zero-dependency Node.js local static server
const serverJs = `#!/usr/bin/env node
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = Number(process.env.PORT || 4173);
const GAME_DIR = path.join(__dirname, "game");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
  let relPath = decodeURIComponent(reqUrl.pathname);
  if (relPath.endsWith("/")) relPath += "index.html";
  const safePath = path.normalize(relPath).replace(/^(\\.\\.(\\/|\\\\|$))+/, "");
  let filePath = path.join(GAME_DIR, safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    const fallback = path.join(filePath, "index.html");
    if (fs.existsSync(fallback)) {
      filePath = fallback;
    } else {
      filePath = path.join(GAME_DIR, "index.html");
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": "no-cache",
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("====================================================");
  console.log("  RE:LEGEND ZERO - Offline Prototype Server Running");
  console.log("  URL: http://127.0.0.1:" + PORT);
  console.log("  Press Ctrl+C to stop the server.");
  console.log("====================================================");
});
`;
fs.writeFileSync(path.join(STAGE_DIR, "server.js"), serverJs, "utf8");

// 3. Zero-dependency Windows PowerShell built-in .NET HttpListener fallback
const serverPs1 = `param([int]$Port = 4173)
$ErrorActionPreference = "Stop"
$GameDir = Join-Path $PSScriptRoot "game"
$Listener = New-Object System.Net.HttpListener
$Prefix = "http://127.0.0.1:$Port/"
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Host "===================================================="
Write-Host "  RE:LEGEND ZERO - Offline Prototype Server Running"
Write-Host "  URL: $Prefix"
Write-Host "  Close this window to stop the server."
Write-Host "===================================================="

$MimeMap = @{
  ".html" = "text/html; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".ico"  = "image/x-icon"
  ".mp3"  = "audio/mpeg"
  ".glb"  = "model/gltf-binary"
  ".woff2"= "font/woff2"
  ".txt"  = "text/plain; charset=utf-8"
}

Start-Process $Prefix

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $ReqPath = [System.Uri]::UnescapeDataString($Context.Request.Url.AbsolutePath)
    if ($ReqPath.EndsWith("/")) { $ReqPath += "index.html" }
    $RelPath = $ReqPath.TrimStart("/").Replace("/", "\\")
    $FilePath = Join-Path $GameDir $RelPath
    if (-not (Test-Path $FilePath -PathType Leaf)) {
      $FilePath = Join-Path $GameDir "index.html"
    }
    $Ext = [System.IO.Path]::GetExtension($FilePath).ToLower()
    $ContentType = if ($MimeMap.ContainsKey($Ext)) { $MimeMap[$Ext] } else { "application/octet-stream" }
    $Bytes = [System.IO.File]::ReadAllBytes($FilePath)
    $Context.Response.ContentType = $ContentType
    $Context.Response.ContentLength64 = $Bytes.Length
    $Context.Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
    $Context.Response.OutputStream.Close()
  }
} finally {
  $Listener.Stop()
}
`;
fs.writeFileSync(path.join(STAGE_DIR, "server.ps1"), serverPs1, "utf8");

// 4. Windows one-click launcher (CRLF)
const playWindowsBat = [
  "@echo off",
  "chcp 65001 >nul",
  "title RE:LEGEND ZERO - 2nd Round Executable Prototype",
  "cd /d \"%~dp0\"",
  "set PORT=4173",
  "echo.",
  "echo ============================================================",
  "echo   RE:LEGEND ZERO - 2nd Round Contest Executable Prototype",
  "echo ============================================================",
  "echo   Starting local offline server on http://127.0.0.1:%PORT% ...",
  "echo.",
  "where node >nul 2>nul",
  "if %ERRORLEVEL%==0 (",
  "  start \"\" http://127.0.0.1:%PORT%",
  "  node server.js",
  "  goto :eof",
  ")",
  "where python >nul 2>nul",
  "if %ERRORLEVEL%==0 (",
  "  start \"\" http://127.0.0.1:%PORT%",
  "  python -m http.server %PORT% --bind 127.0.0.1 --directory game",
  "  goto :eof",
  ")",
  "echo [INFO] Node/Python not found. Launching built-in Windows PowerShell server...",
  "powershell -NoProfile -ExecutionPolicy Bypass -File \"%~dp0server.ps1\" -Port %PORT%",
  "pause",
].join("\r\n");
fs.writeFileSync(path.join(STAGE_DIR, "PLAY_WINDOWS.bat"), playWindowsBat, "utf8");

// 5. macOS / Linux one-click launcher
const playUnix = `#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"
PORT="\${PORT:-4173}"
URL="http://127.0.0.1:\${PORT}"

echo "============================================================"
echo "  RE:LEGEND ZERO - 2nd Round Contest Executable Prototype"
echo "  URL: \${URL}"
echo "============================================================"

(sleep 1 && (open "\${URL}" 2>/dev/null || xdg-open "\${URL}" 2>/dev/null || true)) &

if command -v node >/dev/null 2>&1; then
  PORT="\${PORT}" node server.js
elif command -v python3 >/dev/null 2>&1; then
  python3 -m http.server "\${PORT}" --bind 127.0.0.1 --directory game
else
  echo "[ERROR] Please install Python 3 or Node.js, or open https://han-jae-won.github.io/re-legend-zero/"
  exit 1
fi
`;
const unixPath = path.join(STAGE_DIR, "PLAY_MAC_LINUX.command");
fs.writeFileSync(unixPath, playUnix, "utf8");
fs.chmodSync(unixPath, 0o755);

// 6. Judge Execution Guide (Korean)
const readmeTxt = `================================================================
  RE:LEGEND ZERO — 2차 심사 제출용 실행 가능 프로토타입 안내
================================================================

1. 작품 정보
   - 작품명: RE:LEGEND ZERO (리 레전드 제로)
   - 장르: 3D 한국사 위인 회귀 액션·어드벤처 RPG (웹 · 오프라인 PWA)
   - 온라인 즉시 체험 URL: https://han-jae-won.github.io/re-legend-zero/

2. 오프라인 실행 방법 (인터넷 없이 즉시 구동)
   [Windows PC]
   - 본 폴더의 "PLAY_WINDOWS.bat" 파일을 더블 클릭하세요.
   - 별도 프로그램 설치 없이 자동으로 로컬 서버가 열리고 브라우저가 실행됩니다.
     (Node.js / Python / Windows 내장 PowerShell 순으로 자동 실행)

   [macOS / Linux]
   - 본 폴더의 "PLAY_MAC_LINUX.command" 파일을 실행하거나 터미널에서:
     bash PLAY_MAC_LINUX.command

   * 권장 브라우저: Chrome / Edge / Safari 최신 버전 (WebGL2 지원)
   * 사운드: 인트로 화면에서 [음향·음성 켜기] 클릭 시 147개 한국어 신경망 성우 음성이 재생됩니다.

3. 핵심 조작법
   - 3D 이동: WASD / 방향키 / 바닥 마우스 클릭 이동 (더블 클릭 시 질주) / 모바일 D-Pad
   - 질주(대시): Shift 또는 HUD [질주] 버튼
   - 3D 시간 균열 정화(필드 전투): Space / F (균열 근처에서 시공 파동 발동)
   - 5대 위인 시공 계승 스킬: 숫자키 1 ~ 5 또는 하단 스킬바 클릭
   - NPC 대화 / 유물 조사: E 또는 화면 [상호작용] 버튼
   - 카메라 회전: 마우스 우클릭 드래그 또는 Q / R

4. 심사위원 3분 빠른 체험 가이드 (내장 시연 퀵패널)
   - 게임 진입 후 우측 상단 [🏆 업적 / 시연] 버튼을 누르면
     [공모전 3분 심사 시연 · 핵심 기능 원클릭 퀵 점프] 패널이 열립니다.
   - 원클릭 이동 지원:
     1) 남해 거북선 3D / 고구려 설원 3D / 1919 벚꽃 장터 즉시 전환
     2) 5대 시대 계승 능력(1~5) 전체 즉시 해금
     3) 5대 위인 시그니처 액션 미니게임 즉시 플레이
     4) 360° 3D 국보 유물 감상실 (+ 성우 해설)
     5) 나의 회귀 위인 찾기 (30초 성향 테스트)
     6) 2026 나비효과 신문 1면 엔딩 & 고해상도 옥새 인증서 PNG 저장
`;
fs.writeFileSync(path.join(STAGE_DIR, "README_실행안내.txt"), readmeTxt, "utf8");

// 7. Create ZIP archive
fs.rmSync(ZIP_PATH, { force: true });
execSync(`zip -rq "${ZIP_PATH}" "${BUNDLE_NAME}"`, { cwd: DIST_ROOT });

const zipStat = fs.statSync(ZIP_PATH);
const mb = (zipStat.size / (1024 * 1024)).toFixed(2);
console.log(`[OK] Packaged executable prototype: ${ZIP_PATH} (${mb} MB)`);
