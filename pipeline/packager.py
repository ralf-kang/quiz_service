"""
NotebookLM용 소스 패키징 번들러

NotebookLM의 50개 소스 제한 및 최적 RAG 컨텍스트를 고려하여,
기출문제들을 고효율 소스 번들(KEC 최신기출, 연도별 해설집, 마크다운 가이드)로 패키징합니다.
"""

import os
import re
import json
import fitz  # PyMuPDF

DEFAULT_SRC = r'E:\Claude\data\문제은행\전기기사'

def create_notebooklm_bundles(bank_dir=DEFAULT_SRC, output_dir=None):
    if output_dir is None:
        output_dir = os.path.join(bank_dir, 'notebooklm_packages')
    os.makedirs(output_dir, exist_ok=True)
    
    idx_path = os.path.join(bank_dir, 'index.json')
    if not os.path.exists(idx_path):
        print(f"[에러] index.json 파일을 찾을 수 없습니다: {idx_path}")
        return []

    with open(idx_path, 'r', encoding='utf-8') as f:
        meta = json.load(f)

    sessions = meta.get('sessions', [])
    print(f"총 {len(sessions)}개 회차 메타데이터 확인.")

    # 1. KEC 최신기출 번들 (2021 ~ 2022년)
    kec_sessions = [s for s in sessions if s.get('is_kec_compliant')]
    kec_bundle_path = os.path.join(output_dir, '01_전기기사_KEC적용_최신기출_2021-2022_해설집.pdf')
    _merge_session_pdfs(bank_dir, kec_sessions, kec_bundle_path, role_priority=['해설집', '교사용'])

    # 2. 2018 ~ 2020년 기출 번들 (3개년 9회차)
    mid_sessions = [s for s in sessions if 2018 <= s.get('year', 0) <= 2020]
    mid_bundle_path = os.path.join(output_dir, '02_전기기사_기출문제_2018-2020_해설집.pdf')
    _merge_session_pdfs(bank_dir, mid_sessions, mid_bundle_path, role_priority=['해설집', '교사용'])

    # 3. 2015 ~ 2017년 기출 번들 (3개년 8회차)
    old_sessions = [s for s in sessions if 2015 <= s.get('year', 0) <= 2017]
    old_bundle_path = os.path.join(output_dir, '03_전기기사_기출문제_2015-2017_해설집.pdf')
    _merge_session_pdfs(bank_dir, old_sessions, old_bundle_path, role_priority=['해설집', '교사용'])

    # 4. 실전 모의고사용 학생용 최신 번들 (2021 ~ 2022년, 정답 미체크)
    student_bundle_path = os.path.join(output_dir, '04_전기기사_실전모의고사_학생용_2021-2022.pdf')
    _merge_session_pdfs(bank_dir, kec_sessions, student_bundle_path, role_priority=['학생용'])

    # 5. NotebookLM 맞춤형 프롬프트 & 스터디 가이드 생성
    guide_path = os.path.join(output_dir, '00_NotebookLM_전기기사_학습가이드_및_프롬프트.md')
    _generate_notebooklm_guide(guide_path, kec_sessions)

    bundles = [
        kec_bundle_path,
        mid_bundle_path,
        old_bundle_path,
        student_bundle_path,
        guide_path
    ]
    print(f"\nNotebookLM 최적화 번들 총 {len(bundles)}개 생성 완료 -> {output_dir}")
    return bundles

def _merge_session_pdfs(bank_dir, sessions, output_path, role_priority=['해설집', '교사용']):
    merged = fitz.open()
    total_added = 0
    
    for s in sessions:
        folder = s.get('folder', '')
        sess_dir = os.path.join(bank_dir, folder)
        if not os.path.exists(sess_dir):
            continue
            
        selected_file = None
        for role in role_priority:
            for f in os.listdir(sess_dir):
                if role in f and f.endswith('.pdf'):
                    selected_file = os.path.join(sess_dir, f)
                    break
            if selected_file:
                break
                
        if selected_file and os.path.exists(selected_file):
            try:
                with fitz.open(selected_file) as doc:
                    merged.insert_pdf(doc)
                    total_added += 1
            except Exception as e:
                print(f"  [오류] PDF 병합 실패 ({selected_file}): {e}")
                
    if total_added > 0:
        merged.save(output_path)
        print(f"  [번들 생성 완료] {os.path.basename(output_path)}: {total_added}개 회차 병합 ({len(merged)}페이지, {os.path.getsize(output_path):,} bytes)")
    merged.close()

def _generate_notebooklm_guide(output_path, kec_sessions):
    with open(output_path, 'w', encoding='utf-8') as f:
        f.write("# ⚡ Google NotebookLM 전기기사 학습 마스터 가이드\n\n")
        f.write("> 본 문서는 Google NotebookLM에 소스로 추가하여 즉각적으로 학습 분석, 오답노트, 모의고사, 오디오 팟캐스트를 생성할 수 있는 마스터 프롬프트 및 가이드입니다.\n\n")
        f.write("## 📌 추천 노트북 구성 (NotebookLM에 업로드할 소스)\n")
        f.write("1. `01_전기기사_KEC적용_최신기출_2021-2022_해설집.pdf` (최우선 필수 소스)\n")
        f.write("2. `02_전기기사_기출문제_2018-2020_해설집.pdf` (다빈출 개념 확인용)\n")
        f.write("3. `00_NotebookLM_전기기사_학습가이드_및_프롬프트.md` (본 가이드)\n\n")
        f.write("## 🎯 NotebookLM 복사-붙여넣기 추천 프롬프트 모음\n\n")
        f.write("### 1. KEC 개정 규정 집중 모의 출제\n")
        f.write("```text\n")
        f.write("업로드된 2021-2022년 기출문제 중 '제5과목 전기설비기술기준'에서 KEC(한국전기설비규정) 개정으로 인해 가장 빈출된 핵심 주제(계통접지, 전선색상, 절연저항)를 바탕으로, 실전 스타일의 4지선다형 모의문제 5문항을 출제하고 정답과 상세 해설을 제시해줘.\n")
        f.write("```\n\n")
        f.write("### 2. 과목별 핵심 공식 및 오답 함정 정리\n")
        f.write("```text\n")
        f.write("전기자기학과 전력공학 기출문제에서 수험생들이 가장 자주 틀리는 계산 공식 10가지를 표로 정리하고, 각 공식마다 적용되는 단위(Unit)와 계산 시 주의해야 할 함정 포인트를 짚어줘.\n")
        f.write("```\n\n")
        f.write("### 3. 나만의 취약점 강화 스터디 가이드 생성\n")
        f.write("```text\n")
        f.write("기출문제 전체를 분석하여, 비전공자 또는 단기 합격을 목표로 하는 수험생이 반드시 40점 과락을 넘기고 60점 이상을 획득하기 위한 '과목별 우선순위 암기 토픽 목록'을 작성해줘.\n")
        f.write("```\n\n")
        f.write("### 4. 오디오 개요(Deep Dive Podcast) 생성 팁\n")
        f.write("- NotebookLM 상단의 **[Audio Overview (오디오 개요)] -> [Generate]** 버튼을 클릭하면, 두 명의 AI 진행자가 2021~2022 최신 기출의 핵심 논점과 전기기사 합격 전략을 10~15분 분량의 영어 대화형 팟캐스트로 자동 생성해 줍니다.\n")
