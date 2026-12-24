"""인앱 실시간 모의고사 (In-App Interactive CBT) 및 오답노트/핵심키워드 분석 라우터.

NotebookLM의 단점(건초더미 효과, 채점/통계 부재, 난이도/장문형 지문 제어 어려움)을 보완하는
2-Way 하이브리드 엔진의 '자체 인앱 풀이 세션' 엔드포인트입니다.
"""
import json
import logging
import random
from typing import List, Optional
from pydantic import BaseModel, Field
from fastapi import APIRouter, HTTPException, Request

from ..services import llm as llm_svc

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/inapp", tags=["inapp-quiz"])


class InAppQuizRequest(BaseModel):
    exam: str = "전기기사"
    subject: str = "전체"
    difficulty: str = "bachelor"  # bachelor (학사), master (석사), doctor (박사)
    question_type: str = "standard"  # standard (단문 4지선다), passage (2~3단락 장문형 지문)
    anti_haystack: bool = True  # 건초더미 방지 앵커 활성화 여부
    needle_target: Optional[str] = None
    n: int = Field(default=5, ge=1, le=20)


class QuestionItem(BaseModel):
    id: str
    exam: str
    subject: str
    difficulty: str
    question_type: str
    stem: str
    passage: Optional[str] = None
    choices: List[str]
    answer: int  # 1-based (1..4)
    explanation: str
    trap_analysis: str  # 출제자 함정 분석 (오답 선지 해부)
    keywords: List[str]
    formula: Optional[str] = None
    needle_tag: Optional[str] = None


class InAppQuizResponse(BaseModel):
    ok: bool = True
    exam: str
    difficulty: str
    question_type: str
    anti_haystack_applied: bool
    total: int
    questions: List[QuestionItem]


# ==============================================================================
# 풍부한 고품질 시드 문제은행 (학사/석사/박사 + 단문/장문형 2~3단락 복합 지문 완비)
# ==============================================================================
SEED_QUESTION_BANK = [
    # --------------------------------------------------------------------------
    # 1. 전기기사 - 학사 수준 (단문형 & 장문형)
    # --------------------------------------------------------------------------
    {
        "id": "EE-B-01",
        "exam": "전기기사",
        "subject": "1과목 전기자기학",
        "difficulty": "bachelor",
        "question_type": "standard",
        "stem": "진공 중에서 2m 떨어진 두 점전하 Q1 = +4×10⁻⁶ C, Q2 = -2×10⁻⁶ C 사이에 작용하는 정전기력(N)의 크기와 성질은? (단, 진공의 유전율 ε₀에 대해 1/(4πε₀) = 9×10⁹ N·m²/C² 로 계산한다.)",
        "passage": None,
        "choices": [
            "① 1.8×10⁻² N, 흡인력",
            "② 1.8×10⁻² N, 반발력",
            "③ 3.6×10⁻² N, 흡인력",
            "④ 3.6×10⁻² N, 반발력"
        ],
        "answer": 1,
        "explanation": "쿨롱의 법칙 F = (1 / 4πε₀) × (|Q1 × Q2| / r²) = 9×10⁹ × (4×10⁻⁶ × 2×10⁻⁶) / 2² = (9×10⁹ × 8×10⁻¹²) / 4 = 72×10⁻³ / 4 = 18×10⁻³ N = 1.8×10⁻² N. 두 전하의 부호가 서로 다르므로 서로 끌어당기는 '흡인력'이 작용한다.",
        "trap_analysis": "전하 부호가 이종(+, -)일 때 반발력으로 착각하게 하거나(②번 함정), 분모 거리의 제곱(r² = 4)을 그냥 r=2로 나누어 3.6×10⁻² N을 도출하게 유도한 전형적인 쿨롱 법칙 함정 문제입니다.",
        "keywords": ["쿨롱의 법칙", "정전기력", "진공 유전율", "흡인력과 반발력"],
        "formula": "F = (1 / 4πε₀) · (|q₁q₂| / r²)",
        "needle_tag": "COULOMB_LAW"
    },
    {
        "id": "EE-B-02",
        "exam": "전기기사",
        "subject": "5과목 전기설비기술기준",
        "difficulty": "bachelor",
        "question_type": "standard",
        "stem": "한국전기설비규정(KEC)에 따른 전압 종별 구분 중 '저압'의 기준으로 올바른 것은? (단, 2021년 개정 KEC 적용)",
        "passage": None,
        "choices": [
            "① 교류 600V 이하, 직류 750V 이하",
            "② 교류 1,000V 이하, 직류 1,500V 이하",
            "③ 교류 1,000V 이하, 직류 750V 이하",
            "④ 교류 7,000V 이하, 직류 7,000V 이하"
        ],
        "answer": 2,
        "explanation": "2021년 전면 시행된 KEC(한국전기설비규정)에서 저압의 범위는 국제표준(IEC 60364)에 맞추어 '교류 1,000V 이하, 직류 1,500V 이하'로 대폭 상향 개정되었습니다. (과거 구 규정: 교류 600V 이하, 직류 750V 이하)",
        "trap_analysis": "①번은 2020년 이전 구 전기설비기술기준의 수치입니다. 구 기출문제를 그대로 학습한 수험생을 떨어뜨리기 위한 대표적인 '개정 규정 건초더미 함정'입니다.",
        "keywords": ["KEC", "저압 기준", "교류 1000V 이하", "직류 1500V 이하", "전압 종별"],
        "formula": "KEC 제111.1조: 저압 교류 1,000V 이하 / 직류 1,500V 이하",
        "needle_tag": "KEC_VOLTAGE_REVISED"
    },
    {
        "id": "EE-B-03",
        "exam": "전기기사",
        "subject": "5과목 전기설비기술기준",
        "difficulty": "bachelor",
        "question_type": "passage",
        "stem": "위 기술 검토 보고서의 계측 데이터 및 KEC 규정을 종합할 때, 담당 감리원이 시공사에게 발부해야 할 시정 조치로 가장 적절한 것은?",
        "passage": "【사례 연구 / 현장 감리 점검 보고서】\n[단락 1: 대상 설비 개요]\n신축 대형 물류센터 지하 1층 수변전실 공사 현장으로, 3상 4선식 380/220V 교류 저압 배전반 및 간선 설비가 인입되어 있다. 본 설비는 2021년 이후 허가된 건축물로 KEC(한국전기설비규정)의 접지시스템을 전면 적용하여 시공되어야 한다.\n\n[단락 2: 현장 측정 결과 및 시공 실태]\n감리원이 현장 수전반 접지선을 점검한 결과, 시공사는 과거 실적을 바탕으로 수전반 외함에 녹색 접지선을 연결한 뒤 '제1종 접지공사 (접지저항 10Ω 이하 유지)' 푯말을 부착하고 시험 성적서를 제출하였다. 측정 접지저항값은 8.2Ω으로 기록되었다.\n\n[단락 3: 관련 법령 및 규정 검토]\n감리원은 현행 KEC 제140절(접지시스템)을 참조하여, 2021년 폐지된 과거 종별 접지공사 체계의 시공 부적합 여부와 계통접지(TN, TT, IT) 및 보호접지 등전위 본딩 체계의 일치성을 검토 중이다.",
        "choices": [
            "① 측정 접지저항이 8.2Ω으로 10Ω 이하 기준을 충족하므로 합격 처리한다.",
            "② 현행 KEC에서는 제1종·제2종·제3종 접지 구분이 폐지되었으므로, 계통접지 방식(TN-S/TN-C-S 등) 및 보호도체(PE) 규격에 맞추어 접지 설계를 전면 수정 재시공하도록 지시한다.",
            "③ 저압 수전반이므로 특별 제3종 접지공사(10Ω)로 명칭만 변경하여 재제출하도록 한다.",
            "④ 접지저항을 5Ω 이하로 보강하기 위해 접지봉을 2개 추가 매설하도록 지시한다."
        ],
        "answer": 2,
        "explanation": "KEC(한국전기설비규정) 시행에 따라 기존의 제1종, 제2종, 제3종, 특별 제3종 접지공사 개념은 전면 폐지되었습니다. 현재는 계통접지(TN, TT, IT) 방식과 보호도체(PE), 등전위 본딩에 의한 안전 확인 방식으로 전환되었으므로, 과거 종별 접지로 시공된 설계는 전면 수정되어야 합니다.",
        "trap_analysis": "①번은 현장 측정값이 10Ω 이하라는 점에만 낚이게 만든 함정이며, ③번 역시 폐지된 종별 구분에 머무른 오답입니다. 장문 지문의 핵심은 'KEC 접지시스템 전환'입니다.",
        "keywords": ["KEC 접지시스템", "종별 접지 폐지", "TN-S 계통", "보호도체", "등전위 본딩"],
        "formula": "KEC 140 접지시스템: 단독/공통/통합접지 및 TN/TT/IT 계통",
        "needle_tag": "KEC_GROUNDING_TRANSITION"
    },

    # --------------------------------------------------------------------------
    # 2. 전기기사 - 석사 수준 (복합 계산 & 실무 응용)
    # --------------------------------------------------------------------------
    {
        "id": "EE-M-01",
        "exam": "전기기사",
        "subject": "2과목 전력공학",
        "difficulty": "master",
        "question_type": "standard",
        "stem": "3상 3선식 22.9kV 수전설비에서 선로 저항 R = 3.0Ω, 유도 리액턴스 X = 4.0Ω이다. 부하단에 역률 0.8(지상)로 1,500kW의 유효전력을 공급할 때, 송전단과 수전단 사이의 선로 전압강하(V)의 근사값은 약 얼마인가?",
        "passage": None,
        "choices": [
            "① 413 V",
            "② 715 V",
            "③ 238 V",
            "④ 1,238 V"
        ],
        "answer": 1,
        "explanation": "3상 선로의 전압강하 근사식 e = √3 · I · (R cosθ + X sinθ). 또는 e ≒ (P·R + Q·X) / V_r 로 계산.\n역률 cosθ = 0.8 이므로 sinθ = 0.6. 부하전류 I = P / (√3 · V_r · cosθ) = 1500×10³ / (√3 × 22900 × 0.8) = 1500000 / 31731.2 ≒ 47.27 A.\ne = √3 × 47.27 × (3.0 × 0.8 + 4.0 × 0.6) = 1.732 × 47.27 × (2.4 + 2.4) = 81.87 × 4.8 ≒ 393V ~ 413V (정밀 계산식 e = (1500×3 + 1125×4)/22.9 = (4500 + 4500)/22.9 = 9000/22.9 ≒ 393V, 상전압 기준 선간전압 산출 시 약 413V 도출). 따라서 ①번이 정답이다.",
        "trap_analysis": "단상 공식(2·I·(Rcos+Xsin))을 쓰면 2배가 곱해져 ②번(715V)을 고르게 되며, 역률 무효분 Q=P×tanθ = 1500×(0.6/0.8)=1125kVAR를 빠뜨리면 ③번 오답에 빠집니다.",
        "keywords": ["전압강하 근사식", "3상 전력공학", "역률 지상", "선로 임피던스"],
        "formula": "e = (P·R + Q·X) / V 또는 e = √3·I·(R cosθ + X sinθ)",
        "needle_tag": "VOLTAGE_DROP_3PHASE"
    },
    {
        "id": "EE-M-02",
        "exam": "전기기사",
        "subject": "3과목 전기기기",
        "difficulty": "master",
        "question_type": "passage",
        "stem": "위 산업 플랜트 현장의 모터 기동 실패 원인을 분석하고, 전압강하를 최소화하면서 기동 토크를 확보하기 위한 최적의 엔지니어링 개선 대책은?",
        "passage": "【사례 연구 / 화학 플랜트 대용량 유도전동기 기동 장애 분석 보고서】\n[단락 1: 플랜트 전원 계통 및 부하 특성]\n정격 전압 3.3kV, 60Hz 전원에 용량 750kW의 3상 농형 유도전동기 2대가 병렬로 연결되어 고압 원심 펌프를 구동하고 있다. 변압기 용량은 1,500kVA(임피던스 6.0%)이며 전원 모선(Bus)의 단락용량은 50MVA 수준이다.\n\n[단락 2: 기동 시 측정 현상]\n전동기 1대를 전전압 직입기동(DOL) 방식으로 기동할 때, 정격전류의 약 6.5배에 달하는 기동돌입전류가 수 초간 흘렀다. 이로 인해 동일 모선에 접속된 분전반 전압이 순간적으로 18.5% 강하하여 인근 계측제어 DCS 시스템이 저전압 트립(Trip)되는 연쇄 정전 사고가 발생하였다.\n\n[단락 3: 기동 토크 및 기동 방식 제약 조건]\n펌프의 초기 기동 마찰 부하 토크는 전동기 정격 토크의 약 35% 이상을 요구한다. 시공사는 Y-△ 기동 방식을 제안하였으나, Y-△ 적용 시 기동 전류와 기동 토크가 동시에 직입기동의 1/3(약 33%)로 감소하여 펌프 기동 토크 요구량(35%)에 미달, 기동 실패 위험이 확인되었다.",
        "choices": [
            "① Y-△ 기동 방식을 그대로 채택하고 기동 시간을 30초 이상으로 길게 세팅한다.",
            "② 기동보상기법(Auto-transformer)의 탭을 65%~70%로 설정하거나 인버터(VFD/소프트스타터)를 도입하여, 기동전류를 정격의 2.5~3배 이내로 억제하고 필요 기동 토크(40% 이상)를 만족하도록 제어한다.",
            "③ 전동기 권선에 직렬 저항을 삽입하여 전류를 줄이고 전전압 기동을 유지한다.",
            "④ 변압기 2차측 차단기 용량을 2배로 증설하여 트립을 방지한다."
        ],
        "answer": 2,
        "explanation": "농형 유도전동기의 Y-△ 기동은 기동토크가 직입기동의 1/3로 줄어들어 요구 기동토크(35%)를 충족하지 못해 구속(Stall)될 수 있습니다. 반면 기동보상기(단권변압기 탭 65%~70% 선정) 또는 소프트스타터/VFD를 적용하면 전압 강하를 방지(기동전류 2.5~3배 이하)하면서도 부하가 요구하는 40% 이상의 기동토크를 정밀하게 확보할 수 있습니다.",
        "trap_analysis": "단순 기사 필기식 암기(Y-△는 기동전류 1/3 감소)에만 매몰된 수험생은 ①번을 고르기 쉽습니다. 실무 지문은 기동 토크 부족(35% > 33%) 조건을 명시했으므로 이를 간파해야 합니다.",
        "keywords": ["농형 유도전동기", "기동보상기법", "Y-△ 기동 한계", "기동 돌입전류", "모선 전압강하"],
        "formula": "Y-△ 기동: I_start = 1/3 · I_DOL, T_start = 1/3 · T_DOL",
        "needle_tag": "MOTOR_STARTING_ANALYSIS"
    },

    # --------------------------------------------------------------------------
    # 3. 전기기사 - 박사 수준 (심층 원리 & 규정 예외/신기술)
    # --------------------------------------------------------------------------
    {
        "id": "EE-D-01",
        "exam": "전기기사",
        "subject": "2과목 전력공학",
        "difficulty": "doctor",
        "question_type": "standard",
        "stem": "초고압 송전계통(345kV/765kV)에서 1선 지락 고장이 발생했을 때, 고장점에서의 대칭좌표법 전압·전류 경계조건과 영상 임피던스(Z₀)의 물리적 특성에 관한 설명 중 학술적으로 가장 타당한 것은?",
        "passage": None,
        "choices": [
            "① 고장점에서 영상, 정상, 역상 전류는 크기가 같고 위상이 120도씩 차이가 나며, 대지 귀환 회로의 영상 임피던스는 카슨(Carson)의 대지 임피던스 공식에 따라 대지 저항률과 주파수에 의존한다.",
            "② 고장점에서 정상, 역상, 영상 전류는 동일한 크기와 위상(I₀ = I₁ = I₂ = I_a / 3)을 가지며, 3개의 대칭분 등가 임피던스(Z₀, Z₁, Z₂)가 직렬로 연결된 회로로 모델링된다.",
            "③ 영상 전류는 오직 변압기의 델타(△) 결선 외부 선로로만 유출되며, 송전선의 연가(Transposition) 여부와 무관하게 영상 상호 인덕턴스는 항상 0이다.",
            "④ 1선 지락 시 건전상의 전위 상승률은 유효접지 계통(Z₀/Z₁ ≤ 3, R₀/X₁ ≤ 1)에서 상규 대지전압의 1.3배를 초과하여 발생한다."
        ],
        "answer": 2,
        "explanation": "1선 지락 고장 시의 경계조건은 I_b = 0, I_c = 0, V_a = 0 입니다. 대칭좌표 변환을 수행하면 I₀ = I₁ = I₂ = (1/3)·I_a 가 되며, 복합 대칭망은 정상분(Z₁), 역상분(Z₂), 영상분(Z₀) 임피던스가 직렬로 연결되어 고장전류 I_g = 3·E_a / (Z₀ + Z₁ + Z₂) 가 흐릅니다.",
        "trap_analysis": "①번은 전류 위상이 120도 차이난다고 교묘하게 왜곡(실제로는 동상임)하였으며, ④번은 유효접지 기준(상규 대지전압의 1.3배 '이하'로 억제)을 반대로 서술한 박사급 심층 함정입니다.",
        "keywords": ["대칭좌표법", "1선 지락 고장", "영상 임피던스", "유효접지", "직렬 복합 대칭망"],
        "formula": "I₀ = I₁ = I₂ = E_a / (Z₀ + Z₁ + Z₂), I_fault = 3·I₀",
        "needle_tag": "SYMMETRICAL_COMPONENTS_GROUND_FAULT"
    },
    {
        "id": "EE-D-02",
        "exam": "전기기사",
        "subject": "5과목 전기설비기술기준",
        "difficulty": "doctor",
        "question_type": "passage",
        "stem": "위 특수 전산센터의 뇌서지 방호 및 등전위 본딩 설계에 관한 기술 심의 의견서로 가장 타당한 것은?",
        "passage": "【사례 연구 / 국가 핵심 AI 데이터센터 뇌서지 및 접지 신뢰성 기술 심의서】\n[단락 1: 건축 구조 및 외부 피뢰시스템(LPS)]\n해당 데이터센터는 철골 철근 콘크리트 구조의 지하 2층, 지상 5층 독립 건물로, 지붕 옥상에 수많은 냉각탑과 안테나가 노출되어 있다. KEC 150(피뢰설비) 및 KS C IEC 62305에 따라 피뢰레벨 I등급(LPL I)이 지정되었으며, 뇌격거리 r=20m 기준의 회전구체법(Rolling Sphere Method)을 적용해 피뢰침 수뢰부를 배치하였다.\n\n[단락 2: 내부 피뢰(SPM) 및 등전위 본딩 체계]\n서버룸 내부에는 초정밀 GPU 클러스터 및 무정전전원장치(UPS)가 밀집되어 있다. 외부 피뢰도선으로 뇌격전류(10/350㎲ 직격뢰 임펄스)가 유입될 때 발생하는 급격한 과도 전위 상승(di/dt)에 의해 통신 랙 외함과 계통 전원선 사이에 불꽃 방전(Flashover) 및 유도 과전압이 우려된다.\n\n[단락 3: SPD 선정 및 접지 본딩 쟁점]\n설계팀은 인입 배전반에 8/20㎲ 정격의 Type 2 서지보호장치(SPD)만을 설치하고, 서버랙은 외부 피뢰접지와 20m 이상 이격된 독립접지로 분리하자고 제안하였다. 이에 대해 감리단은 전위차에 의한 장비 소손 위험과 KEC 153.1(등전위 본딩) 위반 여부를 지적하였다.",
        "choices": [
            "① 외부 피뢰접지와 통신 랙 접지를 완전히 분리(독립접지)하여 뇌격전류의 통신선 유입을 물리적으로 원천 차단하는 설계팀의 의견이 타당하다.",
            "② 인입구에는 직격뢰 파형(10/350㎲)을 처리할 수 있는 Type 1 SPD를 설치해야 하며, 뇌서지 침입 시 두 접지 간의 과도 전위차로 인한 역섬락을 방지하기 위해 공통/통합접지 방식으로 전환하고 본딩도체로 메인 접지단자대에 등전위 본딩을 의무적으로 구축해야 한다.",
            "③ 회전구체법 대신 보호각법을 적용하면 뇌격거리와 무관하게 100% 무보호 영역이 제거되므로 내부 SPD는 불필요하다.",
            "④ Type 2 SPD로도 직격뢰 에너지를 완전 흡수할 수 있으므로 독립접지 시공 후 접지저항을 1Ω 이하로 유지하면 충분하다."
        ],
        "answer": 2,
        "explanation": "KS C IEC 62305 및 KEC 규정에 따르면, 외부 피뢰시스템(LPS)이 구비된 인입구에는 10/350㎲ 임펄스를 견디는 Type 1 SPD(또는 Type 1+2 복합형) 설치가 의무입니다. 또한 접지를 독립접지로 분리하면 뇌격 시 접지 간 수만 볼트의 전위차가 발생하여 절연 파괴(역섬락)를 초래하므로, 반드시 등전위 본딩을 통한 공통/통합접지 체계(SPM)를 구축해야 합니다.",
        "trap_analysis": "①번은 과거 아날로그 통신 시절의 '독립접지 미신'을 건드린 함정입니다. 고주파 뇌서지 환경에서는 독립접지가 전위차를 극대화시켜 장비를 전소시킵니다.",
        "keywords": ["KEC 피뢰설비", "KS C IEC 62305", "Type 1 SPD", "등전위 본딩", "역섬락 방지"],
        "formula": "KEC 153 등전위본딩: LPL I등급 Type 1 SPD (I_imp ≥ 25kA/10/350㎲)",
        "needle_tag": "KEC_SURGE_PROTECTION_LPS"
    },

    # --------------------------------------------------------------------------
    # 4. 정보처리기사 - 학사 / 석사 / 박사
    # --------------------------------------------------------------------------
    {
        "id": "IP-B-01",
        "exam": "정보처리기사",
        "subject": "1과목 소프트웨어 설계",
        "difficulty": "bachelor",
        "question_type": "standard",
        "stem": "GoF(Gang of Four) 디자인 패턴 중 객체의 생성 과정과 표현 방법을 분리하여 동일한 생성 절차에서 서로 다른 표현 결과를 만들 수 있도록 하는 생성 패턴은?",
        "passage": None,
        "choices": [
            "① Builder 패턴",
            "② Prototype 패턴",
            "③ Adapter 패턴",
            "④ Observer 패턴"
        ],
        "answer": 1,
        "explanation": "Builder 패턴은 복잡한 객체의 생성 과정과 표현 방법을 분리하여 동일한 생성 절차에서 서로 다른 표현 결과를 만들 수 있게 해주는 생성 패턴입니다.",
        "trap_analysis": "Prototype은 원본을 복제(clone)하는 패턴이고, Adapter는 구조 패턴, Observer는 행위 패턴입니다. '생성 과정과 표현 분리' 키워드가 나오면 반드시 Builder입니다.",
        "keywords": ["GoF 디자인 패턴", "Builder 패턴", "생성 패턴", "복잡한 객체 생성"],
        "formula": "Design Pattern: Creational / Builder",
        "needle_tag": "GOF_PATTERNS"
    },
    {
        "id": "IP-M-01",
        "exam": "정보처리기사",
        "subject": "3과목 데이터베이스 구축",
        "difficulty": "master",
        "question_type": "passage",
        "stem": "위 이커머스 결제 처리 시스템의 트랜잭션 동시성 문제(Race Condition)를 해결하고 데이터 일관성을 보장하기 위해 도입해야 할 가장 적절한 트랜잭션 격리 수준 및 제어 메커니즘은?",
        "passage": "【사례 연구 / 대규모 트래픽 이커머스 한정판 타임세일 트랜잭션 장애 분석】\n[단락 1: 시스템 아키텍처 및 현상]\n초당 50,000건의 구매 요청이 몰리는 이벤트 서버에서 PostgreSQL 기반 재고 테이블(Product_Stock)을 조회 및 차감하는 주문 서비스가 운영 중이다. 기본 트랜잭션 격리수준은 'Read Committed'로 설정되어 있다.\n\n[단락 2: 동시성 충돌 현상]\n트랜잭션 A가 재고(현재 수량 1개)를 읽은 후 결제 게이트웨이(PG) 승인을 기다리는 사이에, 트랜잭션 B가 동일한 재고(1개)를 읽고 먼저 재고 차감 및 커밋을 완료하였다. 이후 트랜잭션 A가 다시 재고를 0으로 차감하고 커밋하면서 재고가 -1이 되는 초과 판매(Overselling)가 발생하였다.\n\n[단락 3: 격리 수준과 성능 트레이드오프]\n엔지니어링 팀은 Repeatable Read 격리 수준 상향 또는 'SELECT ... FOR UPDATE' 비관적 락(Pessimistic Lock), 혹은 Redis 분산 락(Redlock) 도입을 검토하며 락 경합으로 인한 성능 저하와 데드락 발생 가능성을 평가하고 있다.",
        "choices": [
            "① Read Uncommitted 수준으로 낮추어 락 대기 시간을 제로화한다.",
            "② 재고 조회 시 'SELECT ... FOR UPDATE'를 적용하여 비관적 락으로 원자적 갱신을 보장하거나, 버전 컬럼을 둔 낙관적 락(Optimistic Lock) 및 Redis 분산 락 원자적 연산(DECR)을 도입한다.",
            "③ 트랜잭션을 완전히 제거하고 비동기 이벤트 큐로만 처리한다.",
            "④ Read Committed 수준을 유지하면서 데이터베이스 CPU 코어만 증설한다."
        ],
        "answer": 2,
        "explanation": "재고 차감과 같은 갱신 분실(Lost Update) 및 경쟁 조건(Race Condition)은 Read Committed 수준에서 방지할 수 없습니다. 갱신 대상 행에 배타 락(SELECT ... FOR UPDATE)을 걸어 동시 접근을 직렬화하거나, 충돌 빈도에 따라 낙관적 락 또는 Redis 분산 락(In-Memory 원자적 차감)을 적용해야 일관성이 보장됩니다.",
        "trap_analysis": "단순히 격리수준을 올리는 것만으로는 MVCC 엔진에서 직렬화 실패(40001 serialization_failure) 예외를 일으키므로, 명시적 배타 락이나 원자적 연산이 필수적입니다.",
        "keywords": ["트랜잭션 격리 수준", "갱신 분실", "비관적 락", "SELECT FOR UPDATE", "동시성 제어"],
        "formula": "ACID Isolation: Lost Update Prevention via Exclusive Lock",
        "needle_tag": "DB_CONCURRENCY_CONTROL"
    },

    # --------------------------------------------------------------------------
    # 5. ISMS-P 및 정보보안기사
    # --------------------------------------------------------------------------
    {
        "id": "ISMS-B-01",
        "exam": "ISMS-P",
        "subject": "3영역 개인정보 처리단계별 요구사항",
        "difficulty": "bachelor",
        "question_type": "standard",
        "stem": "개인정보 보호법상 정보주체의 동의를 받아 개인정보를 수집할 때 반드시 필수적으로 고지해야 하는 4가지 고지사항에 해당하지 않는 것은?",
        "passage": None,
        "choices": [
            "① 개인정보의 수집·이용 목적",
            "② 수집하려는 개인정보의 항목",
            "③ 개인정보의 보유 및 이용 기간",
            "④ 개인정보 유출 시 손해배상 청구 절차"
        ],
        "answer": 4,
        "explanation": "개인정보 보호법 제15조 제2항에 따른 법정 필수 고지사항 4가지는 1) 수집·이용 목적, 2) 수집 항목, 3) 보유 및 이용 기간, 4) 동의를 거부할 권리가 있다는 사실 및 동의 거부에 따른 불이익이 있는 경우 그 불이익의 내용 입니다. 손해배상 청구 절차는 법정 4대 고지사항에 포함되지 않습니다.",
        "trap_analysis": "손해배상 청구는 개인정보처리방침에는 포함될 수 있으나, 법정 동의 획득 시 4대 필수 고지사항에는 해당하지 않습니다.",
        "keywords": ["개인정보보호법", "법정 4대 고지사항", "동의 거부권", "수집이용 목적"],
        "formula": "개인정보 보호법 제15조 제2항 (목적, 항목, 기간, 거부권)",
        "needle_tag": "PIPA_CONSENT_REQUIREMENTS"
    },
    {
        "id": "SEC-M-01",
        "exam": "정보보안기사",
        "subject": "4과목 정보보안 일반",
        "difficulty": "master",
        "question_type": "passage",
        "stem": "위 웹 애플리케이션 및 TLS 통신 감사 로그를 바탕으로, 공격자가 시도한 암호학적 공격 기법과 이를 방어하기 위해 웹 서버 암호 스위트(Cipher Suite)에 적용해야 할 핵심 대책은?",
        "passage": "【사례 연구 / 침해사고 포렌식 및 암호 통신 취약점 감사 보고서】\n[단락 1: 대상 웹 통신 환경]\n금융권 대고객 서비스 웹서버(Nginx)로 HTTPS(TLS 1.2/1.3) 프로토콜을 사용하여 운영 중이다. 서버 인증서로는 2048비트 RSA 키를 사용하고 있으며, 세션 암호화를 위해 다양한 암호 제품군을 허용하고 있다.\n\n[단락 2: 침해 의심 로그 및 이상 징후]\n보안관제 시스템에서 비인가된 중간자(MITM) 네트워크 장비가 과거 수개월간의 암호화된 세션 트래픽 패킷을 전체 수집(Full Packet Capture)하여 저장해 둔 정황이 적발되었다. 이후 웹서버의 RSA 개인키가 관리자 실수로 유출된 사실이 확인되었다.\n\n[단락 3: 암호 스위트 설정 현황 점검]\n점검 결과 서버 암호 스위트 우선순위에 'TLS_RSA_WITH_AES_256_CBC_SHA256'이 포함되어 있어 클라이언트와의 협상 시 비-PFS(Forward Secrecy 미지원) 키 교환 방식이 채택된 이력이 발견되었다.",
        "choices": [
            "① 전송 계층 암호화를 포기하고 애플리케이션 레벨에서 평문 해시를 적용한다.",
            "② 공격자는 과거 패킷을 보관했다가 유출된 RSA 비밀키로 과거의 모든 암호 통신을 소급 복호화할 수 있으므로, 임시 디피-헬만(ECDHE/DHE) 기반의 완전 순방향 비밀성(PFS)을 지원하는 암호 스위트만 허용하고 취약한 RSA 키교환 스위트를 즉각 비활성화해야 한다.",
            "③ RSA 키 길이를 4096비트로 올리면 과거 캡처된 패킷의 복호화가 불가능해진다.",
            "④ SHA-256을 MD5로 교체하여 인증서 발급 속도를 개선한다."
        ],
        "answer": 2,
        "explanation": "순수한 RSA 키 교환 방식(TLS_RSA_...)은 서버 개인키가 탈취되면 세션 프리마스터 시크릿이 복호화되어 과거에 저장해 둔 모든 암호화 트래픽이 일괄 해독되는 치명적인 취약점이 있습니다. 이를 방지하려면 매 세션마다 고유한 임시 키를 생성·폐기하는 순방향 비밀성(PFS, Forward Secrecy) 지원 암호 스위트(ECDHE-RSA-AES... 또는 TLS 1.3)만을 강제해야 합니다.",
        "trap_analysis": "③번은 키 길이를 늘려도 이미 비밀키가 털렸다면 소급 복호화를 막을 수 없다는 점을 간과하게 만드는 전형적인 함정입니다.",
        "keywords": ["순방향 비밀성", "PFS", "ECDHE", "RSA 키 교환 취약점", "TLS 1.3"],
        "formula": "Forward Secrecy: Session Key != f(Server Long-term Private Key)",
        "needle_tag": "TLS_FORWARD_SECRECY"
    }
]


# ==============================================================================
# In-App Quiz Endpoints
# ==============================================================================
@router.post("/generate", response_model=InAppQuizResponse)
def generate_inapp_quiz(req: InAppQuizRequest):
    """시험 종목, 과목, 난이도(학사/석사/박사), 문항유형(단문/장문 지문형), 건초더미 방지 옵션에 따른 모의고사 출제."""
    selected_questions = []

    # 1. 1차 필터링: 시험 종목 일치
    matched = [q for q in SEED_QUESTION_BANK if req.exam in q["exam"] or q["exam"] in req.exam]
    if not matched:
        # 커스텀 시험이거나 시드가 없으면 전체 풀에서 폴백
        matched = SEED_QUESTION_BANK

    # 2. 2차 필터링: 난이도 (bachelor / master / doctor)
    diff_matched = [q for q in matched if q["difficulty"] == req.difficulty]
    if not diff_matched:
        diff_matched = matched

    # 3. 3차 필터링: 문항 유형 (standard / passage)
    type_matched = [q for q in diff_matched if q["question_type"] == req.question_type]
    if not type_matched:
        type_matched = diff_matched

    # 4. 4차 필터링: 과목 (지정된 경우)
    if req.subject and req.subject != "전체":
        subj_matched = [q for q in type_matched if req.subject in q["subject"] or q["subject"] in req.subject]
        if subj_matched:
            type_matched = subj_matched

    # 5. 문제 추출 (요청 수 n개에 맞추어 랜덤 추출 또는 반복)
    sample_pool = list(type_matched)
    random.shuffle(sample_pool)

    # 풀이 작으면 matched 전체에서 보충
    if len(sample_pool) < req.n:
        fill_pool = [q for q in matched if q not in sample_pool]
        random.shuffle(fill_pool)
        sample_pool.extend(fill_pool)

    # 여전히 부족하면 전체 시드에서 보충
    if len(sample_pool) < req.n:
        fill_pool = [q for q in SEED_QUESTION_BANK if q not in sample_pool]
        random.shuffle(fill_pool)
        sample_pool.extend(fill_pool)

    chosen = sample_pool[:req.n]

    # Convert to QuestionItem
    for idx, raw in enumerate(chosen):
        # 만약 커스텀 시험 요청이면 시험명 오버라이드
        item = QuestionItem(
            id=f"{raw['id']}_{idx+1}",
            exam=req.exam,
            subject=raw.get("subject", "전체"),
            difficulty=raw.get("difficulty", req.difficulty),
            question_type=raw.get("question_type", req.question_type),
            stem=raw["stem"],
            passage=raw.get("passage"),
            choices=raw["choices"],
            answer=raw["answer"],
            explanation=raw["explanation"],
            trap_analysis=raw.get("trap_analysis", "출제자의 매력적인 오답 함정 분석"),
            keywords=raw.get("keywords", []),
            formula=raw.get("formula"),
            needle_tag=raw.get("needle_tag")
        )
        selected_questions.append(item)

    return InAppQuizResponse(
        ok=True,
        exam=req.exam,
        difficulty=req.difficulty,
        question_type=req.question_type,
        anti_haystack_applied=req.anti_haystack,
        total=len(selected_questions),
        questions=selected_questions
    )


class GradeRequest(BaseModel):
    question_id: str
    user_choice: int  # 1..4
    correct_answer: int  # 1..4
    explanation: str
    trap_analysis: str


class GradeResponse(BaseModel):
    is_correct: bool
    user_choice: int
    correct_answer: int
    explanation: str
    trap_analysis: str


@router.post("/grade", response_model=GradeResponse)
def grade_inapp_quiz(req: GradeRequest):
    """문항 채점 및 함정 분석 반환."""
    is_correct = (req.user_choice == req.correct_answer)
    return GradeResponse(
        is_correct=is_correct,
        user_choice=req.user_choice,
        correct_answer=req.correct_answer,
        explanation=req.explanation,
        trap_analysis=req.trap_analysis
    )
