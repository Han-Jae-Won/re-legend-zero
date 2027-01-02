#!/usr/bin/env python3
"""
RE:LEGEND ZERO — 2차 심사 PT 발표 자료 (.pptx) 자동 생성 스크립트
16:9 와이드스크린 (13.333 x 7.5 in) · 조선 왕실 다크 네이비 & 금박 테마
실제 게임 아트워크(경복궁 배경 + 5대 위인 초상화) 및 발표자 노트(Speaker Notes) 내장
"""

import os
from pathlib import Path
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "public" / "images"
PORTRAIT_DIR = IMG_DIR / "portraits"
OUT_DIR = ROOT / "docs" / "2nd-round"
OUT_DIR.mkdir(parents=True, exist_ok=True)
OUT_PPTX = OUT_DIR / "RE-LEGEND-ZERO_2차심사_PT발표자료.pptx"

# Color Palette (Royal Joseon Obsidian & Gold)
BG_DARK = RGBColor(0x0B, 0x11, 0x1E)
BG_PANEL = RGBColor(0x13, 0x1D, 0x31)
BG_PANEL_ALT = RGBColor(0x19, 0x26, 0x3F)
GOLD = RGBColor(0xE0, 0xB4, 0x5C)
GOLD_LIGHT = RGBColor(0xFF, 0xE5, 0xA3)
HANJI = RGBColor(0xF5, 0xEF, 0xE2)
MUTED = RGBColor(0xA6, 0xB4, 0xCC)
TEAL = RGBColor(0x52, 0xD1, 0xB8)
BLUE = RGBColor(0x54, 0xB2, 0xE8)
CRIMSON = RGBColor(0xD9, 0x55, 0x50)
ORANGE = RGBColor(0xE8, 0x92, 0x48)
PINK = RGBColor(0xF0, 0x75, 0x96)
BORDER_SUBTLE = RGBColor(0x2A, 0x3A, 0x58)
BORDER_GOLD = RGBColor(0x9E, 0x7B, 0x36)

FONT_KR = "맑은 고딕"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
blank_layout = prs.slide_layouts[6]


def set_bg(slide, color=BG_DARK):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, x, y, w, h, fill_color=BG_PANEL, border_color=BORDER_SUBTLE, border_pt=1.0, rounded=True):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if rounded:
        try:
            shp.adjustments[0] = 0.04
        except Exception:
            pass
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill_color
    if border_color:
        shp.line.color.rgb = border_color
        shp.line.width = Pt(border_pt)
    else:
        shp.line.fill.background()
    return shp


def add_text(slide, x, y, w, h, text, size=14, color=HANJI, bold=False, align=PP_ALIGN.LEFT, valign=MSO_ANCHOR.TOP):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.05)
    tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.03)
    tf.margin_bottom = Inches(0.03)
    lines = text.split("\n")
    for idx, line in enumerate(lines):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.text = line
        p.alignment = align
        p.font.name = FONT_KR
        p.font.size = Pt(size)
        p.font.bold = bold
        p.font.color.rgb = color
        p.space_after = Pt(3)
    return tb


def add_bullets(slide, x, y, w, h, items, size=13, color=HANJI, bullet_color=GOLD):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.05)
    tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.04)
    tf.margin_bottom = Inches(0.04)
    for idx, (lead, body) in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(7)
        r0 = p.add_run()
        r0.text = "▪ "
        r0.font.name = FONT_KR
        r0.font.size = Pt(size)
        r0.font.bold = True
        r0.font.color.rgb = bullet_color

        if lead:
            r1 = p.add_run()
            r1.text = lead + " "
            r1.font.name = FONT_KR
            r1.font.size = Pt(size)
            r1.font.bold = True
            r1.font.color.rgb = GOLD_LIGHT

        r2 = p.add_run()
        r2.text = body
        r2.font.name = FONT_KR
        r2.font.size = Pt(size)
        r2.font.color.rgb = color
    return tb


def add_header(slide, kicker, title, slide_num, total=13):
    # Top accent bar
    add_rect(slide, 0, 0, 13.333, 0.08, fill_color=GOLD, border_color=None, rounded=False)
    add_text(slide, 0.65, 0.28, 9.0, 0.32, kicker.upper(), size=11, color=GOLD, bold=True)
    add_text(slide, 0.65, 0.56, 10.8, 0.55, title, size=26, color=HANJI, bold=True)
    # Divider line
    add_rect(slide, 0.65, 1.18, 12.03, 0.02, fill_color=BORDER_GOLD, border_color=None, rounded=False)
    # Slide number & footer
    add_text(slide, 0.65, 7.08, 8.5, 0.3, "RE:LEGEND ZERO  |  2차 심사 PT 발표 (실행 가능한 프로토타입 빌드 · 라이브 시연)", size=9.5, color=MUTED)
    add_text(slide, 11.4, 7.08, 1.3, 0.3, f"{slide_num:02d} / {total:02d}", size=10, color=GOLD, bold=True, align=PP_ALIGN.RIGHT)


def add_notes(slide, note_text):
    notes_slide = slide.notes_slide
    tf = notes_slide.notes_text_frame
    tf.text = note_text


def add_badge(slide, x, y, w, h, text, bg=BG_PANEL_ALT, fg=GOLD_LIGHT, border=BORDER_GOLD, size=10.5):
    shp = add_rect(slide, x, y, w, h, fill_color=bg, border_color=border, border_pt=1.0, rounded=True)
    add_text(slide, x, y + 0.02, w, h - 0.04, text, size=size, color=fg, bold=True, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
    return shp


# ============================================================================
# SLIDE 1: COVER
# ============================================================================
s1 = prs.slides.add_slide(blank_layout)
set_bg(s1, BG_DARK)

title_bg_img = IMG_DIR / "gyeongbokgung-title.jpg"
if title_bg_img.exists():
    # Right side atmospheric artwork framed
    s1.shapes.add_picture(str(title_bg_img), Inches(6.6), Inches(0.0), width=Inches(6.733), height=Inches(7.5))
    # Dark gradient-style overlay panel on left & middle
    add_rect(s1, 0.0, 0.0, 7.35, 7.5, fill_color=BG_DARK, border_color=None, rounded=False)
    add_rect(s1, 7.35, 0.0, 0.06, 7.5, fill_color=GOLD, border_color=None, rounded=False)

add_rect(s1, 0, 0, 13.333, 0.09, fill_color=GOLD, border_color=None, rounded=False)
add_badge(s1, 0.7, 0.72, 3.6, 0.42, "2차 심사 PT 발표 · 실행 가능 프로토타입", bg=BG_PANEL_ALT, fg=GOLD_LIGHT, border=GOLD, size=11)

add_text(s1, 0.7, 1.42, 6.4, 0.9, "RE:LEGEND ZERO", size=46, color=GOLD_LIGHT, bold=True)
add_text(s1, 0.7, 2.32, 6.4, 0.55, "5대 한국사 위인 회귀 3D 액션·어드벤처 RPG", size=20, color=HANJI, bold=True)
add_text(s1, 0.7, 2.95, 6.3, 0.65, "“어느 날, 당신은 역사 속 위인의 몸으로 회귀한다.”\n서버비 0원 무설치 웹 3D · 147개 신경망 성우 · 오프라인 PWA", size=13.5, color=MUTED)

# 5 hero mini portraits row on cover
cover_heroes = [
    ("sejong.jpg", "세종대왕"),
    ("yisunsin.jpg", "이순신"),
    ("jeongjo.jpg", "정조대왕"),
    ("gwanggaeto.jpg", "광개토"),
    ("yugwansun.jpg", "유관순"),
]
for i, (fname, label) in enumerate(cover_heroes):
    px = 0.7 + i * 1.26
    add_rect(s1, px - 0.03, 3.87, 1.14, 1.48, fill_color=BG_PANEL, border_color=BORDER_GOLD, border_pt=1.2)
    pimg = PORTRAIT_DIR / fname
    if pimg.exists():
        s1.shapes.add_picture(str(pimg), Inches(px), Inches(3.90), width=Inches(1.08), height=Inches(1.08))
    add_text(s1, px - 0.02, 5.02, 1.12, 0.3, label, size=10, color=GOLD_LIGHT, bold=True, align=PP_ALIGN.CENTER)

# Live URL & Build info box
add_rect(s1, 0.7, 5.68, 6.2, 1.25, fill_color=BG_PANEL, border_color=BORDER_SUBTLE, border_pt=1.0)
add_text(s1, 0.9, 5.80, 5.8, 0.32, "라이브 체험 URL :  https://han-jae-won.github.io/re-legend-zero/", size=12, color=TEAL, bold=True)
add_text(s1, 0.9, 6.15, 5.8, 0.32, "제출 빌드 :  오프라인 즉시 실행 ZIP (19.89 MB) + GitHub Pages 라이브 배포 완료", size=11.5, color=HANJI)
add_text(s1, 0.9, 6.48, 5.8, 0.32, "기술 스택 :  Next.js 16 Static Export · Three.js / R3F · Web Audio · IndexedDB · PWA", size=10.5, color=MUTED)

add_notes(s1, "[0:00~0:20] 안녕하십니까. 5대 한국사 위인 회귀 3D 액션·어드벤처 RPG 'RE:LEGEND ZERO' 발표를 시작하겠습니다. 오늘 발표는 5분 핵심 브리핑 후, 즉시 실행 가능한 실제 빌드에서 3분 라이브 시연으로 직접 검증해 드리겠습니다.")


# ============================================================================
# SLIDE 2: PROBLEM & OPPORTUNITY
# ============================================================================
s2 = prs.slides.add_slide(blank_layout)
set_bg(s2)
add_header(s2, "01 · 기획 의도 및 차별화 전략", "왜 지금 '회귀 × 3D 한국사 액션 RPG'인가?", 2)

# Left card: Existing Problems
add_rect(s2, 0.65, 1.48, 5.75, 5.25, fill_color=BG_PANEL, border_color=CRIMSON, border_pt=1.2)
add_badge(s2, 0.9, 1.70, 2.5, 0.36, "기존 역사 게임·콘텐츠의 한계", bg=RGBColor(0x33, 0x18, 0x1D), fg=RGBColor(0xFF, 0x9C, 0x96), border=CRIMSON, size=10.5)
add_bullets(s2, 0.9, 2.25, 5.25, 4.2, [
    ("수동적 퀴즈·텍스트 나열 :", "교과서식 객관식과 정적 일러스트에 머물러 젊은 세대의 몰입도와 재플레이 동기가 극히 낮음"),
    ("높은 진입장벽과 서버 유지비 :", "대용량 앱 설치 요구, 백엔드·클라우드 API 과금 구조로 인디 팀이나 교육·전시 현장의 장기 운영이 어려움"),
    ("부족한 시청각 완성도 :", "기계음 기본 TTS와 단조로운 2D UI로 '역사 속 주인공이 된다'는 감정적 전율이 부재"),
    ("역사 고증 vs 재미의 충돌 :", "사실만 나열하면 지루하고, 마음대로 바꾸면 역사 왜곡 비판에 직면하는 딜레마"),
], size=13, bullet_color=CRIMSON)

# Arrow between cards
add_text(s2, 6.45, 3.7, 0.45, 0.6, "➜", size=28, color=GOLD, bold=True, align=PP_ALIGN.CENTER)

# Right card: RE:LEGEND ZERO Solution
add_rect(s2, 6.95, 1.48, 5.73, 5.25, fill_color=BG_PANEL_ALT, border_color=GOLD, border_pt=1.5)
add_badge(s2, 7.2, 1.70, 2.9, 0.36, "RE:LEGEND ZERO의 4대 돌파구", bg=RGBColor(0x2E, 0x25, 0x14), fg=GOLD_LIGHT, border=GOLD, size=10.5)
add_bullets(s2, 7.2, 2.25, 5.23, 4.2, [
    ("트렌디한 '회귀(Regression)' 액션 서사 :", "2026년 현대인이 5대 위인의 몸으로 직접 회귀해 3D 월드를 달리고, 시간 균열을 격파하며 역사를 재선택"),
    ("서버비 0원 · 무설치 크로스플랫폼 :", "23MB 정적 빌드 + IndexedDB + 오프라인 PWA로 PC·모바일·전시 키오스크 어디서나 1초 만에 구동"),
    ("147개 한국어 신경망 성우 + 3D 게임필 :", "기계음 TTS 대신 다역 성우 MP3(9.4MB)와 지형별 발소리·시네마틱 줌인·카메라 쉐이크 탑재"),
    ("2026 나비효과 특보 × 정사 사료 병렬 비교 :", "대체역사의 쾌감은 살리되, 실제 사료 박스를 나란히 배치해 창작과 정사를 투명하게 구분"),
], size=13, bullet_color=TEAL)

add_notes(s2, "[0:20~0:55] 기존 역사 게임들은 지루한 퀴즈형이거나 서버·설치 장벽이 높았습니다. RE:LEGEND ZERO는 대중에게 가장 친숙한 '회귀물' 서사에 3D 오픈 필드 액션, 5종 미니게임, 147개 신경망 성우 음성을 담아내면서도 월 운영비 0원 아키텍처를 완성했습니다.")


# ============================================================================
# SLIDE 3: 5 PLAYABLE HEROES & 5 BIOMES
# ============================================================================
s3 = prs.slides.add_slide(blank_layout)
set_bg(s3)
add_header(s3, "02 · 5대 플레이어블 위인 & 3D 월드", "5개의 완전히 다른 시대, 5개의 3D 바이옴, 5개의 액션 장르", 3)

heroes_data = [
    ("1장 · 1443", "세종대왕", "sejong.jpg", GOLD,
     "경복궁 근정전·집현전\n간의대·경회루",
     "훈민정음 활자 조판\n(퍼즐 · 콤보)",
     "혼천의 & 앙부일구"),
    ("2장 · 1592", "충무공 이순신", "yisunsin.jpg", BLUE,
     "한산도 통제영·파도치는\n남해 바다·철갑 거북선",
     "한산도 거북선 해전\n(60fps 해전 슈팅)",
     "철갑 거북선 (귀선)"),
    ("3장 · 1794", "정조대왕", "jeongjo.jpg", ORANGE,
     "단풍 든 수원 화성\n움직이는 거중기·규장각",
     "수원 화성 거중기 축성\n(정밀 타이밍 액션)",
     "정약용 거중기"),
    ("4장 · 391", "광개토대왕", "gwanggaeto.jpg", CRIMSON,
     "설원 국내성·현무암 성채\n화로·6.4m 능비",
     "요동성 개마무사 돌격\n(3레인 돌격 러너)",
     "광개토대왕릉비"),
    ("5장 · 1919", "유관순 열사", "yugwansun.jpg", PINK,
     "봄 벚꽃 날리는 아우내\n장터·태극기 물결",
     "아우내 장터 만세 웨이브\n(4패드 리듬 액션)",
     "1919 아우내 태극기"),
]

card_w = 2.26
gap = 0.18
start_x = 0.65
for idx, (era, name, img_file, accent, world, mini, relic) in enumerate(heroes_data):
    cx = start_x + idx * (card_w + gap)
    add_rect(s3, cx, 1.45, card_w, 5.42, fill_color=BG_PANEL, border_color=accent, border_pt=1.3)
    add_rect(s3, cx, 1.45, card_w, 0.36, fill_color=accent, border_color=None, rounded=False)
    add_text(s3, cx, 1.48, card_w, 0.3, era, size=10.5, color=BG_DARK, bold=True, align=PP_ALIGN.CENTER)

    pimg = PORTRAIT_DIR / img_file
    if pimg.exists():
        s3.shapes.add_picture(str(pimg), Inches(cx + 0.28), Inches(1.92), width=Inches(1.70), height=Inches(1.70))

    add_text(s3, cx + 0.08, 3.70, card_w - 0.16, 0.36, name, size=15, color=GOLD_LIGHT, bold=True, align=PP_ALIGN.CENTER)

    # Info sections
    add_text(s3, cx + 0.12, 4.10, card_w - 0.24, 0.24, "3D 고유 바이옴", size=9.5, color=accent, bold=True)
    add_text(s3, cx + 0.12, 4.32, card_w - 0.24, 0.65, world, size=10.5, color=HANJI)

    add_text(s3, cx + 0.12, 5.02, card_w - 0.24, 0.24, "시그니처 미니게임", size=9.5, color=TEAL, bold=True)
    add_text(s3, cx + 0.12, 5.24, card_w - 0.24, 0.65, mini, size=10.5, color=HANJI)

    add_text(s3, cx + 0.12, 5.95, card_w - 0.24, 0.24, "3D 국보 감상실", size=9.5, color=GOLD, bold=True)
    add_text(s3, cx + 0.12, 6.17, card_w - 0.24, 0.45, relic, size=10.5, color=MUTED)

add_notes(s3, "[0:55~1:30] 프로토타입 단계지만 1개 챕터 데모에 그치지 않고, 세종·이순신·정조·광개토·유관순 5대 위인 전체를 완전히 다른 3D 환경과 5종 액션 미니게임, 5대 3D 국보까지 모두 플레이 가능하도록 구현했습니다.")


# ============================================================================
# SLIDE 4: CORE GAMEPLAY LOOP & 3D CHRONO-RIFT ACTION
# ============================================================================
s4 = prs.slides.add_slide(blank_layout)
set_bg(s4)
add_header(s4, "03 · 코어 게임플레이 & 최신 3D 액션 시스템", "걷고 읽기만 하는 3D를 넘어 — 실시간 시간 균열 전투 & 황금 진결단", 4)

# 4-Step Loop horizontal cards
loop_steps = [
    ("STEP 1", "자유로운 3D 탐험", BLUE,
     "• WASD / 방향키 + 마우스 클릭 이동\n• 더블클릭 질주 & 황금 도착 링\n• 모바일 반투명 D-Pad + 질주 버튼\n• 화강암·나무갑판·눈·흙 지형별\n  프로시저럴 발소리 & 발자국 파티클"),
    ("STEP 2", "3D 시간 균열 전투", CRIMSON,
     "• 시대별 3개(총 15개) 3D 시간 균열\n  필드 실시간 스폰 및 미니맵 추적\n• Space / F 시공 파동으로 균열 격파\n• 정화 시 4대 국정 스탯 즉시 보상\n• 클리어 후 균열 재소환 무한 연습"),
    ("STEP 3", "서사 결단 & 황금 분기", GOLD,
     "• NPC 대화 시 어깨 너머 3D 줌인\n• 147개 신경망 성우 풀보이스 연기\n• 3D 단서 조사 + 미니게임 성취 시\n  ★ [시공 계승 진결단] 황금 선택지 해금\n• 결단 시 카메라 쉐이크 & 빛기둥 FX"),
    ("STEP 4", "미니게임 & 나비효과", TEAL,
     "• 위인별 시그니처 액션 미니게임\n  (S/A/B 랭크 평가 & 12종 업적)\n• 5대 위인 시공 계승 스킬 영구 해금\n• 2026 나비효과 신문 1면 특보\n• 1080×1350 옥새 인증서 PNG 소장"),
]

lw = 2.86
lgap = 0.19
for i, (st, heading, acc, desc) in enumerate(loop_steps):
    lx = 0.65 + i * (lw + lgap)
    add_rect(s4, lx, 1.48, lw, 3.85, fill_color=BG_PANEL, border_color=acc, border_pt=1.3)
    add_badge(s4, lx + 0.18, 1.66, 1.0, 0.30, st, bg=acc, fg=BG_DARK, border=None, size=9.5)
    add_text(s4, lx + 0.18, 2.06, lw - 0.36, 0.4, heading, size=15.5, color=GOLD_LIGHT, bold=True)
    add_text(s4, lx + 0.16, 2.52, lw - 0.32, 2.65, desc, size=11.5, color=HANJI)

# Bottom highlight bar: 2nd-round polish highlights
add_rect(s4, 0.65, 5.56, 12.03, 1.32, fill_color=BG_PANEL_ALT, border_color=GOLD, border_pt=1.2)
add_text(s4, 0.9, 5.68, 11.5, 0.34, "★ 2차 심사 대비 핵심 게임필(Game Feel) 고도화 포인트", size=13, color=GOLD_LIGHT, bold=True)
add_text(
    s4, 0.9, 6.06, 11.5, 0.72,
    "① Living Hero Portrait 2.5D 호흡·시대 파티클 초상화   ② 3D PBR 화강암·단청·목재·설원 텍스처 & 전통 한복/갑옷 드레이핑\n"
    "③ 카드 선택/HUD 겹침 0건 정밀 레이아웃 검증 완료   ④ 마우스 클릭 이동 + 키보드 + 모바일 터치 3중 크로스 조작 완벽 지원",
    size=11.5, color=HANJI
)

add_notes(s4, "[1:30~2:05] 이번 2차심 빌드에서 가장 크게 진화한 부분은 '3D 액션 RPG로서의 손맛'입니다. 단순 이동을 넘어 마우스 클릭 이동·더블클릭 질주, 각 시대 필드에 출현하는 15개의 3D 시간 균열 실시간 전투, 그리고 탐험과 시련을 달성해야만 열리는 '황금 시공 계승 진결단' 분기를 완성했습니다.")


# ============================================================================
# SLIDE 5: CHRONO-LEGACY CROSS-HERO SKILL SYSTEM
# ============================================================================
s5 = prs.slides.add_slide(blank_layout)
set_bg(s5)
add_header(s5, "04 · 차별화 시스템 ① — 5대 위인 시공 계승(Chrono-Legacy)", "한 위인의 업적이 다른 시대의 무기가 되는 크로스-히어로 메타 성장", 5)

skills_data = [
    ("1", "👁️", "훈민의 눈", "세종대왕", GOLD,
     "모든 미니게임 제한시간 +4초 연장",
     "황금 훈민 파동 · 숨겨진 단서 감지 & 황금 진결단 해금"),
    ("2", "🛡️", "학익진의 기개", "충무공 이순신", BLUE,
     "미니게임 첫 실수/충돌 1회 자동 방어 (콤보 유지)",
     "남해 학익진 파동 · 3D 월드 6초 고속 질주 가속"),
    ("3", "⚙️", "실학의 정밀", "정조대왕", ORANGE,
     "거중기·리듬 PERFECT 판정 & 화포 명중 반경 +35%",
     "화성 실학 공명 파동 · 정밀 탐색 시야 확장"),
    ("4", "🐎", "영락의 기상", "광개토대왕", CRIMSON,
     "모든 미니게임 콤보 가산점 +25% 증폭",
     "고구려 개마 돌격 파동 · 3D 상시 이동속도 +18%"),
    ("5", "🌸", "만세의 연대", "유관순 열사", PINK,
     "모든 미니게임 최종 점수 +15% 연대 보너스",
     "3·1 벚꽃 연대 파동 · 스토리 결단 민심/연대 +6"),
]

for idx, (knum, icon, sname, hero, acc, mini_fx, world_fx) in enumerate(skills_data):
    ry = 1.46 + idx * 0.96
    add_rect(s5, 0.65, ry, 12.03, 0.84, fill_color=BG_PANEL, border_color=acc, border_pt=1.2)
    add_badge(s5, 0.82, ry + 0.17, 0.56, 0.50, f"[{knum}]", bg=acc, fg=BG_DARK, border=None, size=13)
    add_text(s5, 1.50, ry + 0.14, 2.35, 0.34, f"{icon} {sname}", size=14.5, color=GOLD_LIGHT, bold=True)
    add_text(s5, 1.50, ry + 0.48, 2.35, 0.28, f"{hero} 계승 능력", size=10.5, color=MUTED)

    add_text(s5, 4.05, ry + 0.12, 4.1, 0.24, "아케이드 미니게임 패시브 효과", size=9.5, color=TEAL, bold=True)
    add_text(s5, 4.05, ry + 0.37, 4.1, 0.38, mini_fx, size=11.5, color=HANJI)

    add_text(s5, 8.35, ry + 0.12, 4.15, 0.24, "3D 오픈 월드 액티브 파동 (단축키 1~5)", size=9.5, color=acc, bold=True)
    add_text(s5, 8.35, ry + 0.37, 4.15, 0.38, world_fx, size=11.5, color=HANJI)

# Bottom design rationale box
add_rect(s5, 0.65, 6.32, 12.03, 0.62, fill_color=BG_PANEL_ALT, border_color=TEAL, border_pt=1.0)
add_text(
    s5, 0.85, 6.44, 11.6, 0.40,
    "💡 설계 의도 : 개별 위인 챕터를 독립 에피소드로 끝내지 않고, 5인의 계승 스킬을 조합해 S등급 · 히든 올클리어 진엔딩에 도전하는 로그라이트형 리플레이 구조를 완성했습니다.",
    size=11.5, color=TEAL, bold=True
)

add_notes(s5, "[2:05~2:35] 5대 위인 시공 계승 시스템은 5개 시대를 하나의 RPG로 묶어주는 핵심 장치입니다. 예를 들어 이순신의 '학익진의 기개'를 얻으면 유관순 리듬 게임에서 실수를 1회 방어해 주고, 정조의 '실학의 정밀'은 거북선 화포 명중 판정을 35% 넓혀 줍니다.")


# ============================================================================
# SLIDE 6: 5 SIGNATURE ACTION MINI-GAMES
# ============================================================================
s6 = prs.slides.add_slide(blank_layout)
set_bg(s6)
add_header(s6, "05 · 차별화 시스템 ② — 5종 시그니처 액션 미니게임", "각 위인의 역사적 절정을 5가지 서로 다른 게임 메커니즘으로 체험", 6)

# Table-like clean rows
headers = [("위인 / 미니게임", 0.65, 3.05), ("장르 메커니즘", 3.75, 1.85), ("PC / 모바일 조작계", 5.65, 3.55), ("S랭크 목표 & 국정 보상", 9.25, 3.43)]
for htxt, hx, hw in headers:
    add_rect(s6, hx, 1.48, hw, 0.46, fill_color=BG_PANEL_ALT, border_color=BORDER_GOLD, border_pt=1.0, rounded=False)
    add_text(s6, hx + 0.1, 1.54, hw - 0.2, 0.34, htxt, size=11.5, color=GOLD_LIGHT, bold=True)

mg_rows = [
    ("🖋️ 세종 · 훈민정음 활자 조판", "퍼즐 · 콤보", "1~9 / 방향키+Space / QWE·ASD·ZXC / 터치", "S등급 900점+  |  학문·민심 대폭 상승", GOLD),
    ("🐢 이순신 · 한산도 거북선 해전", "60fps 슈팅", "←/→(A/D) 조타 · Space 발포 · X 일제사격", "S등급 1,100점+ |  수군 위세·사기 상승", BLUE),
    ("🏯 정조 · 수원 화성 거중기 축성", "정밀 타이밍", "중앙 정렬 순간 Space / ↓ / Enter / 터치", "S등급 950점+  |  실학 기술·민심 상승", ORANGE),
    ("🐎 광개토 · 요동성 개마무사 돌격", "3레인 러너", "←/→(A/D) · 1/2/3 차선 · Space 가속 돌격", "S등급 1,050점+ |  기마 위세·영토 확장", CRIMSON),
    ("🇰🇷 유관순 · 아우내 만세 웨이브", "4패드 리듬", "원 교차 타이밍 D·F·J·K / 1~4 / 4패드 터치", "S등급 1,050점+ |  독립 열기·민족 연대", PINK),
]

for idx, (title, genre, ctrl, reward, acc) in enumerate(mg_rows):
    ry = 2.02 + idx * 0.86
    bgc = BG_PANEL if idx % 2 == 0 else RGBColor(0x10, 0x18, 0x29)
    add_rect(s6, 0.65, ry, 12.03, 0.78, fill_color=bgc, border_color=BORDER_SUBTLE, border_pt=0.8)
    add_rect(s6, 0.65, ry, 0.08, 0.78, fill_color=acc, border_color=None, rounded=False)
    add_text(s6, 0.82, ry + 0.18, 2.88, 0.42, title, size=12, color=HANJI, bold=True)
    add_badge(s6, 3.82, ry + 0.18, 1.70, 0.40, genre, bg=BG_PANEL_ALT, fg=acc, border=acc, size=10.5)
    add_text(s6, 5.72, ry + 0.18, 3.45, 0.44, ctrl, size=11, color=HANJI)
    add_text(s6, 9.32, ry + 0.18, 3.25, 0.44, reward, size=11, color=TEAL, bold=True)

# Bottom callout
add_rect(s6, 0.65, 6.38, 12.03, 0.56, fill_color=BG_PANEL_ALT, border_color=GOLD, border_pt=1.0)
add_text(
    s6, 0.85, 6.48, 11.6, 0.36,
    "🏆 12종 업적 트로피 연동 : 미니게임 클리어·S등급·3인 아케이드 마스터·5대 위인 올클리어 달성 시 실시간 배너 팝업 & IndexedDB 영구 기록",
    size=11.5, color=GOLD_LIGHT, bold=True
)

add_notes(s6, "[2:35~3:00] 5명의 위인마다 전혀 다른 5가지 장르의 미니게임을 직접 구현했습니다. 모든 미니게임은 키보드·마우스·모바일 터치를 동시 지원하며, 앞서 설명한 5대 계승 스킬이 실시간으로 패시브 보너스를 제공합니다.")


# ============================================================================
# SLIDE 7: 2026 BUTTERFLY EFFECT + 3D RELIC MUSEUM + QUIZ
# ============================================================================
s7 = prs.slides.add_slide(blank_layout)
set_bg(s7)
add_header(s7, "06 · 차별화 시스템 ③ — 고증 · 바이럴 · 에듀테인먼트", "2026 나비효과 신문 1면 · 옥새 인증서 PNG · 360° 3D 국보 유물실", 7)

# Left Card: 2026 Butterfly Newspaper + Seal PNG
add_rect(s7, 0.65, 1.48, 5.9, 5.38, fill_color=BG_PANEL, border_color=GOLD, border_pt=1.4)
add_badge(s7, 0.9, 1.68, 3.2, 0.36, "📰 2026 대한 회귀 특보 & 옥새 인증서", bg=RGBColor(0x2E, 0x25, 0x14), fg=GOLD_LIGHT, border=GOLD, size=10.5)
add_bullets(s7, 0.9, 2.22, 5.4, 4.4, [
    ("3가지 타임라인 분기 :", "정사 계승 / 개혁 나비효과 / 강권 대체역사 타임라인과 역사 분기율(%)을 실시간 산출"),
    ("실제 정사 사료 병렬 대조 :", "《세종실록》·《난중일기》·《화성성역의궤》·《광개토대왕릉비》·1919 공판 기록 원문 요약을 신문 바로 아래 배치해 역사 왜곡 우려 해소"),
    ("고해상도 1080×1350 옥새 인증서 PNG :", "HTML5 Canvas로 4대 능력치 레이더 차트·등급·전통 옥새 직인이 찍힌 SNS 공유용 결과 카드를 서버 없이 즉시 생성·저장"),
], size=12.5, bullet_color=GOLD)

# Right Top Card: 360 3D National Treasure Museum
add_rect(s7, 6.80, 1.48, 5.88, 2.60, fill_color=BG_PANEL, border_color=TEAL, border_pt=1.3)
add_badge(s7, 7.05, 1.68, 3.0, 0.36, "🏺 360° 3D 국보 유물 감상실", bg=RGBColor(0x13, 0x2B, 0x2B), fg=TEAL, border=TEAL, size=10.5)
add_bullets(s7, 7.05, 2.18, 5.4, 1.75, [
    ("5대 핵심 국보 실시간 인터랙티브 3D :", "혼천의·철갑 거북선·정약용 거중기·광개토대왕릉비·1919 태극기를 마우스/터치로 360° 자유 회전·확대"),
    ("성우 도슨트 해설 연동 :", "[🔊 성우 해설 듣기] 클릭 시 신경망 한국어 성우가 유물의 과학·역사적 의의를 직접 낭독"),
], size=12, bullet_color=TEAL)

# Right Bottom Card: 30s Hero Regression Quiz + Global KO/EN
add_rect(s7, 6.80, 4.26, 5.88, 2.60, fill_color=BG_PANEL, border_color=BLUE, border_pt=1.3)
add_badge(s7, 7.05, 4.46, 3.4, 0.36, "✨ 30초 위인 성향 테스트 & 글로벌 KO/EN", bg=RGBColor(0x12, 0x25, 0x38), fg=BLUE, border=BLUE, size=10.5)
add_bullets(s7, 7.05, 4.96, 5.4, 1.75, [
    ("전시 부스·초심자 맞춤 온보딩 :", "4문항 30초 테스트로 나와 닮은 위인을 추천하고 클릭 한 번으로 해당 위인 3D 월드에 즉시 회귀"),
    ("실시간 한국어 / English 전환 :", "타이틀·HUD·위인 소개·주요 UI를 새로고침 없이 영문 모드로 전환해 글로벌 K-컬처 심사·해외 유저 대응"),
], size=12, bullet_color=BLUE)

add_notes(s7, "[3:00~3:30] 엔딩에서는 플레이어의 선택이 2026년 대한민국을 어떻게 바꿨는지 가상 신문 1면으로 보여주고, 바로 아래에 실제 사료를 병기해 역사적 정확성을 지켰습니다. 여기에 1080×1350 옥새 인증서 PNG와 360도 3D 국보 유물실로 바이럴과 교육적 가치까지 확보했습니다.")


# ============================================================================
# SLIDE 8: 10 DESIGN POLISH ELEMENTS & 2.5D + LOW-SPEC 3D + CINEMATIC COMBO
# ============================================================================
s8_art = prs.slides.add_slide(blank_layout)
set_bg(s8_art)
add_header(s8_art, "07 · 아트 디렉션 & 완성도 10대 디자인 요소", "추천 조합 「2.5D + 저사양 3D + 시네마틱 연출」 실구현 매트릭스", 8)

# Top Hero Combo Banner (3 pillars: 2.5D + Low-Spec 3D + Cinematic)
combo_cards = [
    ("2.5D 리빙 아트워크", GOLD, "5대 위인 2.5D 호흡·시대 파티클 포트레이트 + Ken Burns 패럴랙스 배경으로 감성 극대화"),
    ("저사양 3D 최적화 모드", TEAL, "실시간 DPR(0.85~1.15)·경량 그림자·파티클 절감 토글로 학교 PC·모바일에서도 60fps 유지"),
    ("영화형 시네마틱 연출", PINK, "2.35:1 와이드 레터박스 역사 사건 컷신 + 어깨 너머 대화 줌인 + 카메라 쉐이크·빛기둥 FX"),
]
for idx, (ct, cc, cd) in enumerate(combo_cards):
    cx = 0.65 + idx * 4.08
    add_rect(s8_art, cx, 1.42, 3.88, 1.24, fill_color=BG_PANEL_ALT, border_color=cc, border_pt=1.3)
    add_text(s8_art, cx + 0.16, 1.52, 3.56, 0.32, f"★ {ct}", size=13, color=cc, bold=True)
    add_text(s8_art, cx + 0.16, 1.88, 3.56, 0.72, cd, size=10.5, color=HANJI)

# 10 Design Elements 2x5 Grid
design_10 = [
    ("캐릭터 디자인", "세종대왕·신하·학자·백성 5대 위인 + 20명 NPC"),
    ("의상 디자인", "곤룡포·관복·갑옷·평민 복식 3D PBR 드레이핑"),
    ("환경 디자인", "경복궁·집현전·한양 저잣거리 + 4개 시대 3D 월드"),
    ("조명 디자인", "새벽 햇살·낮·황금 노을·야간 흔들리는 촛불/등롱"),
    ("날씨 효과", "실시간 3D 비·눈·짙은 안개·바람결 4종 전환"),
    ("애니메이션", "걷기/질주·NPC 근접 공수 인사·대화 제스처·궁궐 문 열기"),
    ("이펙트", "결단 빛기둥·시간 균열 격파·5대 시공 계승 파동"),
    ("UI 디자인", "4대 능력치·대화창·SVG 미니맵·퀘스트·전승 스킬바"),
    ("사운드", "국악 5음계 궁중음악·지형 발소리·문소리·147 성우 MP3"),
    ("컷신", "역사적 사건 2.35:1 영화형 시네마틱 컷신 + 성우 나레이션"),
]
for idx, (dk, dv) in enumerate(design_10):
    col = idx % 2
    row = idx // 2
    dx = 0.65 + col * 6.12
    dy = 2.84 + row * 0.80
    add_rect(s8_art, dx, dy, 5.90, 0.70, fill_color=BG_PANEL, border_color=BORDER_SUBTLE, border_pt=0.9)
    add_badge(s8_art, dx + 0.12, dy + 0.15, 1.48, 0.40, dk, bg=BG_PANEL_ALT, fg=GOLD_LIGHT, border=BORDER_GOLD, size=10)
    add_text(s8_art, dx + 1.72, dy + 0.17, 4.05, 0.38, dv, size=10.8, color=HANJI)

add_notes(s8_art, "[3:25~3:50] 그래픽 방향성으로 '2.5D + 저사양 3D + 시네마틱 연출' 조합을 채택하고, 캐릭터·의상·궁궐과 한양 거리·새벽 햇살과 야간 촛불 조명·비/눈/안개/바람 4종 날씨·걷기/인사/대화/궁궐 문 열기 애니메이션·영화형 역사 컷신까지 10대 완성도 요소를 프로토타입에 빠짐없이 구현했습니다.")


# ============================================================================
# SLIDE 9: TECHNICAL ARCHITECTURE & ZERO-COST INNOVATION
# ============================================================================
s8 = prs.slides.add_slide(blank_layout)
set_bg(s8)
add_header(s8, "08 · 기술 아키텍처 & 서버비 0원 엔지니어링", "클라이언트 완결형 3D 엔진 · 147 신경망 성우 · 월 운영비 0원 구조", 9)

# 4 Architectural Layers (Left 7.7 in)
layers = [
    ("3D 렌더링 & 게임필 레이어", "React Three Fiber 9 · Three.js 0.188 · 5대 바이옴 + 한양 거리 · 저사양 3D 모드 · 4종 날씨/촛불 조명 · OptionalGlbModel", BLUE),
    ("오디오 & 신경망 성우 레이어", "사전 제작 한국어 신경망 성우 MP3 147개 (9.4MB, 3인 배역) + Web Audio API 지형별 발소리·문 여닫는 소리·국악 5음계 합성", GOLD),
    ("상태 관리 & 로컬 영속성 레이어", "Zustand 5 상태 스토어 · 위인별 IndexedDB 자동 저장 · JSON 백업 내보내기/불러오기 · 12종 업적·전승 스킬 영구 저장", TEAL),
    ("무설치 배포 & 오프라인 PWA 레이어", "Next.js 16 Static Export (out/ 23MB) · GitHub Pages 글로벌 CDN(HTTPS) · Service Worker(sw.js) 오프라인 캐시 · 원클릭 실행 번들", ORANGE),
]
for idx, (ltitle, ldesc, lcol) in enumerate(layers):
    ly = 1.48 + idx * 1.32
    add_rect(s8, 0.65, ly, 7.85, 1.16, fill_color=BG_PANEL, border_color=lcol, border_pt=1.2)
    add_rect(s8, 0.65, ly, 0.12, 1.16, fill_color=lcol, border_color=None, rounded=False)
    add_text(s8, 0.92, ly + 0.10, 7.4, 0.34, ltitle, size=13.5, color=lcol, bold=True)
    add_text(s8, 0.92, ly + 0.46, 7.4, 0.62, ldesc, size=11, color=HANJI)

# Right KPI Cards (2x2 grid)
kpis = [
    ("0원 / 월", "서버 · DB · 유료 API 비용", "GitHub Pages 정적 CDN\n무제한 트래픽 대응", TEAL),
    ("147개 MP3", "한국어 신경망 성우 보이스", "기계음 TTS 완전 대체\n총 9.4MB 경량 최적화", GOLD),
    ("26,400+ LOC", "자체 구현 TypeScript/3D 코드", "외부 게임엔진 라이선스 0\n웹 표준 100% 오픈 아키텍처", BLUE),
    ("~19.9 MB", "오프라인 실행 ZIP 패키지", "인터넷 없이 PC 더블클릭 구동\n저사양 3D + PWA 완벽 지원", ORANGE),
]
for idx, (num, sub, detail, col) in enumerate(kpis):
    col_i = idx % 2
    row_i = idx // 2
    kx = 8.78 + col_i * 1.98
    ky = 1.48 + row_i * 2.66
    add_rect(s8, kx, ky, 1.88, 2.48, fill_color=BG_PANEL_ALT, border_color=col, border_pt=1.3)
    add_text(s8, kx + 0.08, ky + 0.28, 1.72, 0.52, num, size=21, color=col, bold=True, align=PP_ALIGN.CENTER)
    add_text(s8, kx + 0.08, ky + 0.92, 1.72, 0.48, sub, size=11, color=GOLD_LIGHT, bold=True, align=PP_ALIGN.CENTER)
    add_text(s8, kx + 0.08, ky + 1.48, 1.72, 0.85, detail, size=10, color=MUTED, align=PP_ALIGN.CENTER)

add_notes(s8, "[3:50~4:10] 기술적으로는 Next.js 16 정적 빌드와 Three.js, Web Audio 프로시저럴 사운드, 그리고 9.4MB로 경량화한 147개 신경망 성우 MP3를 결합해 월 서버 운영비 0원을 달성했습니다.")


# ============================================================================
# SLIDE 10: 2ND-ROUND PROTOTYPE QA & PACKAGING VERIFICATION
# ============================================================================
s9 = prs.slides.add_slide(blank_layout)
set_bg(s9)
add_header(s9, "09 · 2차 심사 실행 가능 프로토타입 검증 및 패키징", "정적 검증 · 실구동 E2E QA · 오프라인 무설치 번들 패키징 완료", 10)

# Left: Automated Verification Results
add_rect(s9, 0.65, 1.48, 6.15, 5.36, fill_color=BG_PANEL, border_color=TEAL, border_pt=1.3)
add_badge(s9, 0.9, 1.68, 3.3, 0.36, "✅ 프로토타입 품질 검증 리포트", bg=RGBColor(0x13, 0x2B, 0x2B), fg=TEAL, border=TEAL, size=10.5)

qa_items = [
    ("TypeScript 정적 타입 검증 (tsc --noEmit)", "PASS · 0 Errors"),
    ("ESLint 코드 품질 검사 (npm run lint)", "PASS · 0 Errors"),
    ("Next.js 16 정적 프로덕션 빌드 (out/)", "PASS · 23 MB (4/4 routes)"),
    ("오프라인 HTTP 에셋 서빙 (HTML/JPG/MP3/SW)", "PASS · 전 경로 200 OK"),
    ("실구동 핵심 시나리오 E2E (조명/날씨/컷신 포함)", "PASS · 전 항목 통과"),
    ("런타임 JS 예외 및 HUD UI 겹침 검증", "PASS · 예외 0건 · 겹침 0건"),
]
for idx, (label, status) in enumerate(qa_items):
    qy = 2.22 + idx * 0.72
    add_rect(s9, 0.9, qy, 5.65, 0.58, fill_color=BG_PANEL_ALT, border_color=BORDER_SUBTLE, border_pt=0.8)
    add_text(s9, 1.05, qy + 0.14, 3.55, 0.32, label, size=11, color=HANJI)
    add_text(s9, 4.60, qy + 0.14, 1.85, 0.32, status, size=11, color=TEAL, bold=True, align=PP_ALIGN.RIGHT)

# Right: Offline Executable Submission Package
add_rect(s9, 7.05, 1.48, 5.63, 5.36, fill_color=BG_PANEL, border_color=GOLD, border_pt=1.3)
add_badge(s9, 7.3, 1.68, 3.6, 0.36, "📦 심사위원 제출용 오프라인 실행 패키지", bg=RGBColor(0x2E, 0x25, 0x14), fg=GOLD_LIGHT, border=GOLD, size=10.5)

add_text(s9, 7.3, 2.20, 5.15, 0.45, "RE-LEGEND-ZERO-Prototype-2ndRound.zip (~19.9 MB)", size=12.5, color=GOLD_LIGHT, bold=True)
add_bullets(s9, 7.3, 2.72, 5.15, 3.9, [
    ("Windows 원클릭 실행 (PLAY_WINDOWS.bat) :", "Node.js → Python → Windows 기본 내장 PowerShell(.NET HttpListener) 3중 자동 폴백! 어떤 심사 PC에서도 프로그램 설치 없이 더블클릭 즉시 실행"),
    ("macOS / Linux 원클릭 실행 (PLAY_MAC_LINUX.command) :", "로컬 정적 서버 자동 구동 후 기본 브라우저 즉시 오픈"),
    ("인터넷 연결 불필요 :", "147개 성우 MP3, 3D 엔진, 초상화, PWA 캐시 전량 내장"),
    ("온라인 라이브 백업 URL 동시 제공 :", "GitHub Actions CI/CD 자동 배포 완료 (han-jae-won.github.io/re-legend-zero)"),
], size=11.8, bullet_color=GOLD)

add_notes(s9, "[4:10~4:30] 심사위원분들께서 별도 개발 환경이나 인터넷 없이도 검증하실 수 있도록, Node나 Python이 없는 윈도우 PC에서도 내장 PowerShell로 자동 실행되는 오프라인 패키지와 라이브 URL을 동시에 준비했고, 실구동 QA에서 런타임 예외와 HUD 겹침 0건을 검증했습니다.")


# ============================================================================
# SLIDE 11: 3-MINUTE LIVE DEMO ROADMAP
# ============================================================================
s10 = prs.slides.add_slide(blank_layout)
set_bg(s10)
add_header(s10, "10 · 현장 3분 라이브 시연 동선", "내장 [🏆 시연·업적] 퀵패널을 활용한 무중단 3분 라이브 시연 시나리오", 11)

demo_steps = [
    ("0:00 – 0:25", "① 인트로 · 성우 · 한/영 전환", "음향·음성 켜기 → 147 신경망 성우 음질 확인 → 건너뛰기 → KO/EN 실시간 전환", GOLD),
    ("0:25 – 0:55", "② 30초 위인 테스트 → 3D 궁궐·문 열기", "[나의 위인 찾기] 4문항 선택 → 경복궁 3D 진입 · NPC 인사(배례) · 남문 자동 개폐", TEAL),
    ("0:55 – 1:30", "③ 조명·날씨·저사양 3D & 시네마 컷신", "퀵패널에서 🕯️야간 촛불·🌧️비·🍃바람·⚡저사양 3D 전환 → 🎬영화형 역사 컷신 시연", CRIMSON),
    ("1:30 – 2:05", "④ 시간 균열 전투 · 계승 스킬 · 거북선 해전", "[5대 계승 해금] → Space 균열 격파 → [🌊 남해 거북선 3D] & 해전 슈팅 적함 격침", BLUE),
    ("2:05 – 2:35", "⑤ 360° 3D 국보 유물 감상실", "퀵패널 [🏺 3D 국보 유물실] → 거북선·혼천의 360° 회전 + [🔊 성우 해설 듣기]", ORANGE),
    ("2:35 – 3:00", "⑥ 2026 나비효과 & 옥새 PNG", "퀵패널 [📰 2026 나비효과 엔딩] → 정사 사료 비교 확인 → [옥새 인증서 PNG 저장]", PINK),
]

for idx, (ts, title, desc, acc) in enumerate(demo_steps):
    col = idx % 2
    row = idx // 2
    dx = 0.65 + col * 6.12
    dy = 1.48 + row * 1.82
    add_rect(s10, dx, dy, 5.90, 1.62, fill_color=BG_PANEL, border_color=acc, border_pt=1.3)
    add_badge(s10, dx + 0.18, dy + 0.18, 1.55, 0.34, ts, bg=acc, fg=BG_DARK, border=None, size=10.5)
    add_text(s10, dx + 1.85, dy + 0.17, 3.85, 0.36, title, size=13.5, color=GOLD_LIGHT, bold=True)
    add_text(s10, dx + 0.18, dy + 0.66, 5.54, 0.84, desc, size=11.5, color=HANJI)

add_notes(s10, "[4:30~4:45] 잠시 뒤 이어질 3분 라이브 시연은 내장 원클릭 퀵패널을 통해 야간 촛불 조명·비/눈/안개/바람 날씨·저사양 3D·영화형 역사 컷신·3D 시간 균열 전투·거북선 해전·3D 국보 감상실·2026 나비효과 엔딩까지 끊김 없이 보여드리겠습니다.")


# ============================================================================
# SLIDE 12: SCALABILITY, BUSINESS MODEL & ROADMAP
# ============================================================================
s11 = prs.slides.add_slide(blank_layout)
set_bg(s11)
add_header(s11, "11 · 확장성 · 사업화 모델 · 고도화 로드맵", "데이터 주도형 확장 아키텍처 × B2C·B2G·글로벌 K-History 비즈니스", 12)

# Top 3 Business Pillars
pillars = [
    ("B2C · 크로스플랫폼 출시", BLUE,
     "• 웹·모바일 PWA 무료 본편(세종·이순신)으로 바이럴 유입\n• 프리미엄 시즌 챕터(신규 위인 팩) · 특별 의복/국보 도감\n• Google Play(TWA) / App Store(Capacitor) / Steam 래퍼 확장"),
    ("B2G · 박물관·교육 체험 납품", TEAL,
     "• 오프라인 PWA + 저사양 3D 모드로 학교 PC·전시관 키오스크 완벽 대응\n• 지자체 문화유산(수원 화성·통영·천안 등) 맞춤형 3D 체험 키오스크\n• 360° 국보 감상실 & 사료 비교 리포트 교육 커리큘럼 연계"),
    ("Global · K-History IP 확장", GOLD,
     "• 실시간 KO/EN 모드 기반 글로벌 K-컬처 팬덤 타겟\n• 다국어 신경망 성우(EN·JA·ES) 및 영어/일본어 자막 확장\n• OptionalGlbModel 로더로 외주 고품질 3D 캐릭터·모션 즉각 교체"),
]
for idx, (pt, acc, pdesc) in enumerate(pillars):
    px = 0.65 + idx * 4.08
    add_rect(s11, px, 1.48, 3.88, 3.15, fill_color=BG_PANEL, border_color=acc, border_pt=1.3)
    add_text(s11, px + 0.2, 1.68, 3.48, 0.38, pt, size=14.5, color=acc, bold=True)
    add_text(s11, px + 0.2, 2.16, 3.48, 2.35, pdesc, size=11.5, color=HANJI)

# Bottom Roadmap Timeline
add_rect(s11, 0.65, 4.86, 12.03, 2.00, fill_color=BG_PANEL_ALT, border_color=BORDER_GOLD, border_pt=1.2)
add_text(s11, 0.9, 5.00, 6.0, 0.34, "🚀 향후 개발 및 출시 마일스톤", size=13.5, color=GOLD_LIGHT, bold=True)

milestones = [
    ("현재 (2차심)", "5대 위인 완성 프로토타입\n2.5D+저사양3D·날씨·컷신", TEAL),
    ("Phase 2 (+2개월)", "고폴리곤 GLB 캐릭터 교체\n3D 보스전·애니메이션 고도화", GOLD),
    ("Phase 3 (+4개월)", "모바일 앱스토어/Steam 출시\nEN/JA 다국어 성우 풀보이스", BLUE),
    ("Phase 4 (+6개월)", "시즌2 신규 5대 위인 DLC\n박물관·교육기관 B2G 파일럿", ORANGE),
]
for idx, (mphase, mdesc, mcol) in enumerate(milestones):
    mx = 0.9 + idx * 2.94
    add_rect(s11, mx, 5.44, 2.74, 1.24, fill_color=BG_PANEL, border_color=mcol, border_pt=1.1)
    add_text(s11, mx + 0.12, 5.54, 2.5, 0.32, mphase, size=11.5, color=mcol, bold=True)
    add_text(s11, mx + 0.12, 5.88, 2.5, 0.72, mdesc, size=10.5, color=HANJI)

add_notes(s11, "[4:45~5:00] 코드 변경 없이 신규 위인과 3D GLB 에셋을 추가할 수 있는 데이터 주도형 설계를 완료해, B2C 앱/스팀 출시는 물론 저사양 3D와 오프라인 구동의 강점을 살린 박물관·지자체·교육 현장 B2G 사업화까지 명확한 로드맵을 갖추고 있습니다.")


# ============================================================================
# SLIDE 12: CLOSING & LIVE DEMO START
# ============================================================================
s12 = prs.slides.add_slide(blank_layout)
set_bg(s12, BG_DARK)
add_rect(s12, 0, 0, 13.333, 0.10, fill_color=GOLD, border_color=None, rounded=False)
add_rect(s12, 0, 7.40, 13.333, 0.10, fill_color=GOLD, border_color=None, rounded=False)

add_badge(s12, 4.75, 1.15, 3.83, 0.44, "THANK YOU · LIVE DEMO & Q&A", bg=BG_PANEL_ALT, fg=GOLD_LIGHT, border=GOLD, size=12)
add_text(s12, 1.0, 1.95, 11.33, 0.9, "RE:LEGEND ZERO", size=48, color=GOLD_LIGHT, bold=True, align=PP_ALIGN.CENTER)
add_text(
    s12, 1.2, 2.95, 10.93, 0.85,
    "서버비 0원으로 구현한, 지금 바로 플레이할 수 있는 3D 한국사 회귀 액션 RPG\n이제 실제 프로토타입 라이브 시연으로 직접 보여드리겠습니다.",
    size=17, color=HANJI, align=PP_ALIGN.CENTER
)

# Summary Pill Row
closing_stats = [
    ("5대 위인 · 5대 3D 월드", "세종·이순신·정조·광개토·유관순"),
    ("5종 미니게임 · 15개 균열", "퍼즐·슈팅·타이밍·러너·리듬 + 3D 전투"),
    ("147 신경망 성우 · 0원 운영", "무설치 웹 + 19.89MB 오프라인 패키지"),
]
for idx, (ct, cs) in enumerate(closing_stats):
    cx = 1.15 + idx * 3.72
    add_rect(s12, cx, 4.25, 3.50, 1.18, fill_color=BG_PANEL, border_color=BORDER_GOLD, border_pt=1.2)
    add_text(s12, cx + 0.1, 4.44, 3.3, 0.38, ct, size=14, color=GOLD_LIGHT, bold=True, align=PP_ALIGN.CENTER)
    add_text(s12, cx + 0.1, 4.86, 3.3, 0.42, cs, size=11, color=MUTED, align=PP_ALIGN.CENTER)

add_rect(s12, 2.65, 5.82, 8.03, 0.92, fill_color=BG_PANEL_ALT, border_color=TEAL, border_pt=1.2)
add_text(s12, 2.8, 5.95, 7.73, 0.34, "🌐 라이브 즉시 체험 : https://han-jae-won.github.io/re-legend-zero/", size=13.5, color=TEAL, bold=True, align=PP_ALIGN.CENTER)
add_text(s12, 2.8, 6.32, 7.73, 0.32, "💻 GitHub : https://github.com/Han-Jae-Won/re-legend-zero", size=11.5, color=MUTED, align=PP_ALIGN.CENTER)

add_notes(s12, "[5:00] 이상으로 PT 발표를 마치고, 바로 브라우저 화면으로 전환해 3분 라이브 시연을 시작하겠습니다. 경청해 주셔서 감사합니다!")

prs.save(str(OUT_PPTX))
print(f"[OK] Generated PowerPoint presentation: {OUT_PPTX} ({OUT_PPTX.stat().st_size / (1024*1024):.2f} MB)")
