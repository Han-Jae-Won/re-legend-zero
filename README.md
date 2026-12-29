# RE:LEGEND ZERO — 세종대왕 챕터

Next.js · React Three Fiber · Zustand · IndexedDB · JSON Static Export 기반 3D 경복궁 역사 RPG.

## 구현된 주요 기능

- **3D 경복궁 월드**: 근정전(2층 월대·계단·단청·중층 지붕), 집현전, 간의대(회전하는 혼천의·앙부일구·측우기), 경회루 연못 정원, 품계석, 석등, 소나무, 북악산 원경 및 챕터별 하늘 조명 전환
- **세종대왕 캐릭터 & NPC 4인**: 곤룡포·익선관의 세종대왕 보행 애니메이션 + 목공 김서방, 장영실, 정인지, 최만리 시선 추적 및 퀘스트 마커
- **GLB 3D 에셋 로더**: `public/models/manifest.json`에 `.glb` 경로를 지정하면 내장 프로시저럴 3D 메쉬를 자동 대체
- **충돌 판정 & 고저차**: 경복궁 담장·건물·연못·품계석·NPC 슬라이딩 충돌 판정 및 근정전 월대·간의대 돌계단 높이 보간
- **PC & 모바일 조작**: `WASD`/방향키 이동, `Shift` 빠른 걸음, 마우스 드래그 시점 회전·휠 줌, `E`/`Space` 대화·조사, 모바일 터치 D-Pad
- **스토리·퀘스트·엔딩 평가**: 세종대왕 4개 장면 + 분기 선택지(민심·학문·과학·왕권·역사 분기), 메인 4종 + 서브 3종 퀘스트, 5가지 멀티 엔딩(S/A/B/C 등급)
- **로컬 영속성**: 서버/유료 DB 없이 IndexedDB 자동 저장 + JSON 백업 다운로드 및 불러오기
- **정적 배포**: Next.js Static Export (`out/` 폴더 생성)

## 실행 방법

```bash
npm install
npm run dev
```

브라우저 접속: `http://localhost:3000`

정적 빌드 및 타입 검증:

```bash
npm run typecheck
npm run build
```
