/**
 * 기출 스튜디오 v3.0 — 자격증 문제은행 & Google NotebookLM 보조 파트너
 */

function dataUrl(...parts) {
  return "/data/" + parts.map(p => encodeURIComponent(p)).join("/");
}

const EXAMS_DATA = {
  "전기기사": {
    name: "전기기사",
    agency: "한국산업인력공단 (Q-Net)",
    indexUrl: dataUrl("문제은행", "전기기사", "index.json"),
    hasKecFilter: true,
    subjects: [
      "전과목 종합",
      "1과목 전기자기학",
      "2과목 전력공학",
      "3과목 전기기기",
      "4과목 회로이론 및 제어공학",
      "5과목 전기설비기술기준(KEC)"
    ],
    antiHaystackAnchor: "2021+ KEC 개정 규정 엄격 적용 (구 1·2·3종/특3종 접지 배제, TN/TT/IT 계통접지 및 저압 AC 1,000V 이하 기준)",
    bundles: [
      {
        title: "KEC 최신기출 2021–2022 해설집 통합본",
        filename: "01_전기기사_KEC적용_최신기출_2021-2022_해설집.pdf",
        meta: "66페이지 · 5회차 · 1.8MB",
        badge: "KEC 최우선",
        ext: "PDF",
        desc: "2021년 KEC 전면 개정 이후 기출문제와 상세 해설을 하나로 묶은 최우선 학습 번들입니다.",
        url: dataUrl("문제은행", "전기기사", "notebooklm_packages", "01_전기기사_KEC적용_최신기출_2021-2022_해설집.pdf")
      },
      {
        title: "기출문제 2018–2020 해설집 통합본",
        filename: "02_전기기사_기출문제_2018-2020_해설집.pdf",
        meta: "101페이지 · 9회차 · 2.7MB",
        badge: "3개년 집중",
        ext: "PDF",
        desc: "전기자기학·전력공학·전기기기·회로이론 핵심 계산과 빈출 이론이 수록된 통합 해설집입니다.",
        url: dataUrl("문제은행", "전기기사", "notebooklm_packages", "02_전기기사_기출문제_2018-2020_해설집.pdf")
      },
      {
        title: "기출문제 2015–2017 해설집 통합본",
        filename: "03_전기기사_기출문제_2015-2017_해설집.pdf",
        meta: "77페이지 · 8회차 · 2.4MB",
        badge: "기출 심화",
        ext: "PDF",
        desc: "반복 출제 유형과 과락 방지 필수 이론을 보강하기 위한 과거 기출 묶음입니다.",
        url: dataUrl("문제은행", "전기기사", "notebooklm_packages", "03_전기기사_기출문제_2015-2017_해설집.pdf")
      },
      {
        title: "실전 모의고사 학생용 2021–2022",
        filename: "04_전기기사_실전모의고사_학생용_2021-2022.pdf",
        meta: "43페이지 · 문제 전용 · 1.6MB",
        badge: "실전용",
        ext: "PDF",
        desc: "정답과 해설을 제외한 학생용 시험지 통합본으로 실전 자가 테스트에 적합합니다.",
        url: dataUrl("문제은행", "전기기사", "notebooklm_packages", "04_전기기사_실전모의고사_학생용_2021-2022.pdf")
      },
      {
        title: "NotebookLM 전기기사 학습 가이드",
        filename: "00_NotebookLM_전기기사_학습가이드_및_프롬프트.md",
        meta: "Markdown · 가이드",
        badge: "가이드",
        ext: "MD",
        desc: "NotebookLM 노트북 구성 방법과 과목별 추천 프롬프트 템플릿을 정리한 문서입니다.",
        url: dataUrl("문제은행", "전기기사", "notebooklm_packages", "00_NotebookLM_전기기사_학습가이드_및_프롬프트.md")
      }
    ],
    sessions: [],
    fileCount: 98,
    loaded: false
  },
  "정보처리기사": {
    name: "정보처리기사",
    agency: "한국산업인력공단 (Q-Net)",
    indexUrl: dataUrl("문제은행", "정보처리기사", "index.json"),
    hasKecFilter: false,
    subjects: [
      "전과목 종합",
      "1과목 소프트웨어 설계",
      "2과목 소프트웨어 개발",
      "3과목 데이터베이스 구축",
      "4과목 프로그래밍 언어 활용",
      "5과목 정보시스템 구축 관리"
    ],
    antiHaystackAnchor: "NCS 개정 출제기준 적용 (GoF 디자인 패턴, 트랜잭션 격리수준/락, C·Java·Python 실행 추적, 시큐어코딩)",
    bundles: [
      {
        title: "NotebookLM 정보처리기사 학습 가이드",
        filename: "00_NotebookLM_정보처리기사_학습가이드_및_프롬프트.md",
        meta: "Markdown · 가이드",
        badge: "학습 가이드",
        ext: "MD",
        desc: "NCS 개정 과목 체계에 맞춘 NotebookLM 소스 구성 및 프롬프트 가이드입니다.",
        url: dataUrl("문제은행", "정보처리기사", "notebooklm_packages", "00_NotebookLM_정보처리기사_학습가이드_및_프롬프트.md")
      }
    ],
    sessions: [],
    fileCount: 0,
    loaded: false
  },
  "정보보안기사": {
    name: "정보보안기사",
    agency: "한국방송통신전파진흥원 (KCA)",
    indexUrl: dataUrl("문제은행", "정보보안기사", "index.json"),
    hasKecFilter: false,
    subjects: [
      "전과목 종합",
      "1과목 시스템 보안",
      "2과목 네트워크 보안",
      "3과목 애플리케이션 보안",
      "4과목 정보보안 일반",
      "5과목 정보보안 관리 및 법규"
    ],
    antiHaystackAnchor: "KISA 보안 가이드라인 및 최신 개인정보보호법·정보통신망법 기준 (TLS 1.3 PFS, OWASP Top 10, 침해대응)",
    bundles: [
      {
        title: "NotebookLM 정보보안기사 학습 가이드",
        filename: "00_NotebookLM_정보보안기사_학습가이드_및_프롬프트.md",
        meta: "Markdown · 가이드",
        badge: "학습 가이드",
        ext: "MD",
        desc: "시스템·네트워크·암호·법규 영역별 NotebookLM 학습 프롬프트 가이드입니다.",
        url: dataUrl("문제은행", "정보보안기사", "notebooklm_packages", "00_NotebookLM_정보보안기사_학습가이드_및_프롬프트.md")
      }
    ],
    sessions: [],
    fileCount: 0,
    loaded: false
  },
  "ISMS-P": {
    name: "ISMS-P",
    agency: "한국인터넷진흥원 (KISA)",
    indexUrl: dataUrl("문제은행", "ISMS-P", "index.json"),
    hasKecFilter: false,
    subjects: [
      "전영역 종합",
      "1영역 관리체계 수립 및 운영(16)",
      "2영역 보호대책 요구사항(64)",
      "3영역 개인정보 처리단계별 요구사항(22)"
    ],
    antiHaystackAnchor: "KISA ISMS-P 102개 세부 인증기준 및 최신 개인정보보호법 개정 조항 (동의 고지사항, 72시간 유출신고 등)",
    bundles: [
      {
        title: "NotebookLM ISMS-P 학습 가이드",
        filename: "00_NotebookLM_ISMS-P_학습가이드_및_프롬프트.md",
        meta: "Markdown · 가이드",
        badge: "학습 가이드",
        ext: "MD",
        desc: "102개 인증기준 및 결함사례 판정 학습을 위한 NotebookLM 가이드입니다.",
        url: dataUrl("문제은행", "ISMS-P", "notebooklm_packages", "00_NotebookLM_ISMS-P_학습가이드_및_프롬프트.md")
      }
    ],
    sessions: [],
    fileCount: 0,
    loaded: false
  }
};

const DIFFICULTY_META = {
  bachelor: { short: "학사", label: "학사 수준 (기본 개념 · 빈출 변형)" },
  master:   { short: "석사", label: "석사 수준 (실무 응용 · 복합 계산)" },
  doctor:   { short: "박사", label: "박사 수준 (심층 원리 · 규정 예외)" }
};

const TYPE_META = {
  standard: { short: "단문 4지선다", label: "표준 4지선다 단문형 (핵심 개념·공식 신속 풀이)" },
  passage:  { short: "장문 지문형", label: "국어 언어영역형 장문장 (2~3단락 현장 보고서·사례 지문 추론)" }
};

// Application State
let currentExamKey = "전기기사";
let currentSubject = "전과목 종합";
let currentDifficulty = "bachelor";
let currentType = "standard";
let currentStudioMode = "cbt";
let currentGoal = "quiz";
let antiHaystack = true;
let questionCount = 5;
let currentYearFilter = "ALL";
let kecOnly = false;
let activeVaultKeyword = "ALL";
let adminToken = sessionStorage.getItem("admin_token") || null;

// Wrong Vault (localStorage)
let wrongVault = [];
try {
  wrongVault = JSON.parse(localStorage.getItem("quiz_wrong_vault") || "[]");
} catch (_) {
  wrongVault = [];
}

// Active CBT Session State
let cbt = {
  active: false,
  questions: [],
  results: [],
  wrongThisSession: [],
  index: 0,
  score: 0,
  answered: false,
  startedAt: 0,
  timerId: null
};

// Helpers
function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

// =============================================================================
// Initialization & Dynamic Archive Loader
// =============================================================================
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavigation();
  initStudioModeSwitch();
  initConfigControls();
  initCustomExamDrawer();
  initKeyboardShortcuts();
  initAdminPortal();
  initVaultControls();

  renderExamPills();
  switchExam("전기기사");
  updateWrongIndicators();
});

function normalizeRawSessions(examKey, rawSessions) {
  return (rawSessions || []).map(s => {
    const folder = s.folder || "";
    const teacherFiles = [];
    const studentFiles = [];

    (s.files || []).forEach(fi => {
      const role = fi.role || "";
      const ext = (fi.ext || "").toLowerCase();
      const filename = fi.filename || "";
      const entry = {
        role,
        ext,
        filename,
        size_kb: Math.max(1, Math.round((fi.size_bytes || 0) / 1024)),
        url: dataUrl("문제은행", examKey, folder, filename)
      };
      if (role === "교사용" || role === "해설집") {
        teacherFiles.push(entry);
      } else {
        studentFiles.push(entry);
      }
    });

    const sortPdfFirst = (a, b) => (a.ext === "pdf" ? 0 : 1) - (b.ext === "pdf" ? 0 : 1);
    teacherFiles.sort(sortPdfFirst);
    studentFiles.sort(sortPdfFirst);

    return {
      date: s.date || "",
      year: s.year || (s.date ? s.date.slice(0, 4) : ""),
      round: s.round || "",
      title: s.title || "",
      is_kec: Boolean(s.is_kec_compliant),
      source_url: s.source_url || "",
      teacher_files: teacherFiles,
      student_files: studentFiles
    };
  });
}

async function ensureExamArchiveLoaded(examKey) {
  const exam = EXAMS_DATA[examKey];
  if (!exam || exam.loaded || !exam.indexUrl) return;
  exam.loaded = true;

  try {
    const res = await fetch(exam.indexUrl, { cache: "no-cache" });
    if (!res.ok) return;
    const raw = await res.json();
    const normalized = normalizeRawSessions(examKey, raw.sessions);
    exam.sessions = normalized;
    exam.fileCount = normalized.reduce((acc, s) => acc + s.teacher_files.length + s.student_files.length, 0);

    if (currentExamKey === examKey) {
      renderExamPills();
      updateExamMeta(exam);
      renderYearFilters(exam.sessions);
      renderExamTable(exam.sessions);
    }
  } catch (err) {
    console.warn(`Archive load skipped for ${examKey}:`, err);
  }
}

// =============================================================================
// Theme (Light / Dark)
// =============================================================================
function initTheme() {
  const saved = localStorage.getItem("studio_theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  document.getElementById("btn-theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("studio_theme", next);
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const moon = document.getElementById("icon-moon");
  const sun = document.getElementById("icon-sun");
  if (moon && sun) {
    moon.style.display = theme === "dark" ? "none" : "block";
    sun.style.display = theme === "dark" ? "block" : "none";
  }
}

// =============================================================================
// Primary Navigation Tabs
// =============================================================================
function initNavigation() {
  document.querySelectorAll(".primary-nav .nav-item").forEach(btn => {
    btn.addEventListener("click", () => activateTab(btn.getAttribute("data-tab")));
  });
  document.getElementById("btn-empty-goto-studio")?.addEventListener("click", () => activateTab("tab-studio"));
}

function activateTab(tabId) {
  document.querySelectorAll(".primary-nav .nav-item").forEach(b => {
    const isMatch = b.getAttribute("data-tab") === tabId;
    b.classList.toggle("active", isMatch);
    b.setAttribute("aria-selected", isMatch ? "true" : "false");
  });
  document.querySelectorAll(".tab-content").forEach(panel => {
    const isMatch = panel.id === tabId;
    panel.classList.toggle("active", isMatch);
    panel.style.display = isMatch ? "block" : "none";
  });

  if (tabId === "tab-vault") {
    renderWrongVault();
  } else if (tabId === "tab-admin" && adminToken) {
    fetchAdminStatus();
  }
}

// =============================================================================
// Exam Switcher Pills & Custom Exam
// =============================================================================
function renderExamPills() {
  const container = document.getElementById("exam-pills");
  if (!container) return;
  container.innerHTML = "";

  Object.keys(EXAMS_DATA).forEach(key => {
    const exam = EXAMS_DATA[key];
    const btn = document.createElement("button");
    btn.className = `exam-pill ${key === currentExamKey ? "active" : ""}`;
    const countHtml = exam.sessions.length > 0
      ? `<span class="exam-pill-count">${exam.sessions.length}회차</span>`
      : "";
    btn.innerHTML = `<span>${esc(exam.name)}</span>${countHtml}`;
    btn.addEventListener("click", () => {
      document.getElementById("custom-exam-bar").style.display = "none";
      switchExam(key);
    });
    container.appendChild(btn);
  });

  const addBtn = document.createElement("button");
  addBtn.className = "exam-pill exam-pill-add";
  addBtn.textContent = "+ 종목 추가";
  addBtn.addEventListener("click", () => {
    const bar = document.getElementById("custom-exam-bar");
    const isOpen = bar.style.display !== "none";
    bar.style.display = isOpen ? "none" : "block";
    if (!isOpen) document.getElementById("custom-exam-name")?.focus();
  });
  container.appendChild(addBtn);
}

function initCustomExamDrawer() {
  document.getElementById("btn-add-custom-exam")?.addEventListener("click", () => {
    const nameEl = document.getElementById("custom-exam-name");
    const subsEl = document.getElementById("custom-exam-subjects");
    const name = (nameEl?.value || "").trim();
    const subs = (subsEl?.value || "").trim();
    if (!name) {
      showToast("추가할 시험 종목명을 입력해주세요.");
      nameEl?.focus();
      return;
    }
    const list = subs
      ? subs.split(",").map(s => s.trim()).filter(Boolean)
      : ["1과목 핵심이론", "2과목 실무응용"];
    if (!list.includes("전과목 종합")) list.unshift("전과목 종합");

    EXAMS_DATA[name] = {
      name,
      agency: "사용자 추가 종목",
      indexUrl: null,
      fileCount: 0,
      hasKecFilter: false,
      subjects: list,
      antiHaystackAnchor: `${name} 최신 출제기준 및 핵심 법령·기술표준 집중 앵커링`,
      bundles: [],
      sessions: [],
      loaded: true
    };

    if (nameEl) nameEl.value = "";
    if (subsEl) subsEl.value = "";
    document.getElementById("custom-exam-bar").style.display = "none";
    switchExam(name);
    showToast(`'${name}' 종목이 추가되었습니다.`);
  });

  document.getElementById("btn-cancel-custom-exam")?.addEventListener("click", () => {
    document.getElementById("custom-exam-bar").style.display = "none";
  });
}

function updateExamMeta(exam) {
  const agencyEl = document.getElementById("exam-agency-label");
  const statEl = document.getElementById("exam-archive-stat");
  if (agencyEl) agencyEl.textContent = exam.agency;
  if (statEl) {
    statEl.textContent = exam.sessions.length > 0
      ? `${exam.sessions.length}회차 · ${exam.fileCount}개 파일`
      : "인앱 모의고사 · 프롬프트 지원";
  }
}

function switchExam(examKey) {
  if (!EXAMS_DATA[examKey]) return;
  currentExamKey = examKey;
  currentYearFilter = "ALL";
  kecOnly = false;

  const exam = EXAMS_DATA[examKey];
  renderExamPills();

  document.querySelectorAll(".current-exam-title").forEach(el => {
    el.textContent = exam.name;
  });

  updateExamMeta(exam);

  const anchorEl = document.getElementById("anchor-preview-text");
  if (anchorEl) anchorEl.textContent = exam.antiHaystackAnchor;

  const kecWrap = document.getElementById("kec-filter-wrap");
  const chkKec = document.getElementById("chk-kec-only");
  if (kecWrap) kecWrap.style.display = exam.hasKecFilter ? "inline-flex" : "none";
  if (chkKec) chkKec.checked = false;

  renderSubjectChips(exam.subjects);
  renderBundles(exam.bundles);
  renderYearFilters(exam.sessions);
  renderExamTable(exam.sessions);
  renderQuickBundleCallout(exam);
  updateConfigSummary();
  generatePrompt();

  stopCbtTimer();
  showCbtView("ready");
  ensureExamArchiveLoaded(examKey);
}

// =============================================================================
// Studio Mode Switch & Left Rail Config Controls
// =============================================================================
function initStudioModeSwitch() {
  const btnCbt = document.getElementById("mode-btn-cbt");
  const btnPrompt = document.getElementById("mode-btn-prompt");
  const stageCbt = document.getElementById("stage-cbt");
  const stagePrompt = document.getElementById("stage-prompt");
  const railStartBtn = document.getElementById("btn-start-inapp-quiz");
  const railCopyBtn = document.getElementById("btn-copy-prompt-rail");

  function setMode(mode) {
    currentStudioMode = mode;
    btnCbt?.classList.toggle("active", mode === "cbt");
    btnPrompt?.classList.toggle("active", mode === "prompt");
    if (stageCbt) stageCbt.style.display = mode === "cbt" ? "block" : "none";
    if (stagePrompt) stagePrompt.style.display = mode === "prompt" ? "block" : "none";
    if (railStartBtn) railStartBtn.style.display = mode === "cbt" ? "inline-flex" : "none";
    if (railCopyBtn) railCopyBtn.style.display = mode === "prompt" ? "inline-flex" : "none";
  }

  btnCbt?.addEventListener("click", () => setMode("cbt"));
  btnPrompt?.addEventListener("click", () => setMode("prompt"));
  setMode("cbt");
}

function initConfigControls() {
  document.querySelectorAll("#difficulty-chips .level-card").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#difficulty-chips .level-card").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentDifficulty = btn.getAttribute("data-difficulty");
      updateConfigSummary();
      generatePrompt();
    });
  });

  document.querySelectorAll("#type-chips .format-card").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#type-chips .format-card").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentType = btn.getAttribute("data-type");
      updateConfigSummary();
      generatePrompt();
    });
  });

  document.getElementById("chk-anti-haystack")?.addEventListener("change", (e) => {
    antiHaystack = e.target.checked;
    const badge = document.getElementById("prompt-anchor-badge");
    if (badge) {
      badge.textContent = antiHaystack ? "건초더미 방지 적용" : "일반 전체 범위";
      badge.className = antiHaystack ? "tag tag-success" : "tag tag-neutral";
    }
    updateConfigSummary();
    generatePrompt();
  });

  document.querySelectorAll("#count-pills .count-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#count-pills .count-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      questionCount = parseInt(btn.getAttribute("data-count"), 10) || 5;
      updateConfigSummary();
      generatePrompt();
    });
  });

  document.querySelectorAll("#goal-chips .chip").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#goal-chips .chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentGoal = btn.getAttribute("data-goal");
      generatePrompt();
    });
  });

  ["btn-start-inapp-quiz", "btn-start-cbt-hero", "btn-result-restart"].forEach(id => {
    document.getElementById(id)?.addEventListener("click", startInAppQuiz);
  });

  ["btn-copy-prompt", "btn-copy-prompt-rail"].forEach(id => {
    document.getElementById(id)?.addEventListener("click", copyPromptToClipboard);
  });

  document.getElementById("btn-quiz-exit")?.addEventListener("click", () => {
    stopCbtTimer();
    showCbtView("ready");
  });

  document.getElementById("btn-quiz-next")?.addEventListener("click", advanceQuestion);

  document.getElementById("btn-result-retry-wrongs")?.addEventListener("click", () => {
    if (cbt.wrongThisSession.length > 0) {
      launchCustomQuizSession(cbt.wrongThisSession, "방금 틀린 문항 집중 복습을 시작합니다.");
    }
  });
  document.getElementById("btn-result-goto-vault")?.addEventListener("click", () => activateTab("tab-vault"));

  document.getElementById("btn-retry-all-wrongs-hero")?.addEventListener("click", () => {
    if (wrongVault.length > 0) {
      const subset = wrongVault.slice(0, 10);
      launchCustomQuizSession(subset, `누적 오답 ${subset.length}문항 집중 복습을 시작합니다.`);
    }
  });

  document.getElementById("bank-search")?.addEventListener("input", () => {
    const exam = EXAMS_DATA[currentExamKey];
    if (exam) renderExamTable(exam.sessions);
  });

  document.getElementById("chk-kec-only")?.addEventListener("change", (e) => {
    kecOnly = e.target.checked;
    const exam = EXAMS_DATA[currentExamKey];
    if (exam) renderExamTable(exam.sessions);
  });
}

function renderSubjectChips(subjects) {
  const container = document.getElementById("subject-chips");
  if (!container) return;
  container.innerHTML = "";
  currentSubject = subjects[0] || "전과목 종합";

  subjects.forEach((subj, idx) => {
    const btn = document.createElement("button");
    btn.className = `chip ${idx === 0 ? "active" : ""}`;
    btn.textContent = subj;
    btn.addEventListener("click", () => {
      container.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
      btn.classList.add("active");
      currentSubject = subj;
      updateConfigSummary();
      generatePrompt();
    });
    container.appendChild(btn);
  });
}

function updateConfigSummary() {
  const strip = document.getElementById("config-summary-strip");
  if (!strip) return;
  const exam = EXAMS_DATA[currentExamKey];
  const items = [
    exam?.name || currentExamKey,
    currentSubject,
    `${DIFFICULTY_META[currentDifficulty].short} 수준`,
    TYPE_META[currentType].short,
    `${questionCount}문항`,
    antiHaystack ? "건초더미 방지 ON" : "전체 범위"
  ];
  strip.innerHTML = items.map(t => `<span class="summary-chip">${esc(t)}</span>`).join("");
}

// =============================================================================
// Mode A: In-App CBT Engine
// =============================================================================
function showCbtView(view) {
  const ready = document.getElementById("cbt-ready-card");
  const active = document.getElementById("inapp-quiz-section");
  const result = document.getElementById("cbt-result-card");
  if (ready) ready.style.display = view === "ready" ? "block" : "none";
  if (active) active.style.display = view === "active" ? "block" : "none";
  if (result) result.style.display = view === "result" ? "block" : "none";
  cbt.active = view === "active";
}

function startCbtTimer() {
  stopCbtTimer();
  cbt.startedAt = Date.now();
  const timerEl = document.getElementById("quiz-timer");
  if (timerEl) timerEl.textContent = "00:00";
  cbt.timerId = setInterval(() => {
    const sec = Math.floor((Date.now() - cbt.startedAt) / 1000);
    if (timerEl) timerEl.textContent = formatDuration(sec);
  }, 1000);
}

function stopCbtTimer() {
  if (cbt.timerId) {
    clearInterval(cbt.timerId);
    cbt.timerId = null;
  }
}

async function startInAppQuiz() {
  document.getElementById("mode-btn-cbt")?.click();

  const btnRail = document.getElementById("btn-start-inapp-quiz");
  const btnHero = document.getElementById("btn-start-cbt-hero");
  [btnRail, btnHero].forEach(b => { if (b) b.disabled = true; });

  try {
    const res = await fetch("/api/inapp/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        exam: currentExamKey,
        subject: currentSubject,
        difficulty: currentDifficulty,
        question_type: currentType,
        anti_haystack: antiHaystack,
        n: questionCount
      })
    });
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    if (!data.questions || data.questions.length === 0) throw new Error("Empty questions");

    launchCustomQuizSession(data.questions, `${data.questions.length}문항 모의고사가 시작되었습니다.`);
  } catch (err) {
    console.warn("Fallback quiz:", err);
    launchCustomQuizSession([{
      id: "FB-01",
      exam: currentExamKey,
      subject: currentSubject,
      difficulty: currentDifficulty,
      question_type: currentType,
      stem: `${currentExamKey} [${currentSubject}] 최신 개정 기준에 부합하는 가장 타당한 조치는?`,
      passage: currentType === "passage"
        ? "[단락 1: 대상 개요]\n현장 설비는 최신 개정 규정을 전면 적용해 시공·점검되어야 한다.\n\n[단락 2: 점검 결과]\n기존 구 규정 방식이 혼재되어 있어 계통 보호 및 등전위 본딩 적합성 검토가 필요하다."
        : null,
      choices: [
        "① 폐지된 구 규정 방식을 그대로 유지한다.",
        "② 최신 개정 규범 및 통합 보호·등전위 기준을 전면 적용한다.",
        "③ 현장 시험 성적서 검증을 생략한다.",
        "④ 보호 회로를 임의로 분리해 단독 운전한다."
      ],
      answer: 2,
      explanation: "최신 개정 기준은 구 체계 대신 통합 계통보호 및 등전위 본딩 준수를 의무화하고 있습니다.",
      trap_analysis: "구 기출문제 암기에만 의존하면 폐지된 기준을 정답으로 오인하기 쉽습니다.",
      keywords: ["최신 개정 규정", "등전위 본딩", "적합성 검증"],
      formula: "Latest Standard Anchor"
    }], "오프라인 샘플 모의고사가 시작되었습니다.");
  } finally {
    [btnRail, btnHero].forEach(b => { if (b) b.disabled = false; });
  }
}

function launchCustomQuizSession(questions, toastMessage) {
  activateTab("tab-studio");
  document.getElementById("mode-btn-cbt")?.click();

  cbt.questions = questions.slice();
  cbt.results = new Array(questions.length).fill(null);
  cbt.wrongThisSession = [];
  cbt.index = 0;
  cbt.score = 0;
  cbt.answered = false;

  showCbtView("active");
  startCbtTimer();
  renderCurrentQuestion();
  if (toastMessage) showToast(toastMessage);
}

function formatPassageHtml(raw) {
  const paragraphs = String(raw).split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  return paragraphs.map(p => {
    const safe = esc(p)
      .replace(/^(\[[^\]]+\]|【[^】]+】)/, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
    return `<p class="passage-para">${safe}</p>`;
  }).join("");
}

function renderStepperDots() {
  const container = document.getElementById("quiz-stepper-dots");
  if (!container) return;
  container.innerHTML = cbt.questions.map((_, i) => {
    let cls = "step-dot";
    if (cbt.results[i] === true) cls += " correct";
    else if (cbt.results[i] === false) cls += " wrong";
    else if (i === cbt.index) cls += " current";
    return `<span class="${cls}">${i + 1}</span>`;
  }).join("");
}

function renderCurrentQuestion() {
  const q = cbt.questions[cbt.index];
  if (!q) return;

  cbt.answered = false;
  const total = cbt.questions.length;
  const doneCount = cbt.results.filter(r => r !== null).length;

  const diffShort = DIFFICULTY_META[q.difficulty]?.short || q.difficulty;
  document.getElementById("quiz-badge-info").textContent = `${q.exam} · ${diffShort} · ${q.subject}`;
  document.getElementById("quiz-step-indicator").textContent = `${cbt.index + 1} / ${total}`;
  document.getElementById("quiz-live-score").textContent = `정답 ${cbt.score}/${doneCount}`;
  document.getElementById("quiz-progress-fill").style.width = `${Math.round((doneCount / total) * 100)}%`;

  renderStepperDots();

  const passageBox = document.getElementById("quiz-passage-box");
  const passageContent = document.getElementById("quiz-passage-content");
  if (q.passage) {
    passageBox.style.display = "block";
    passageContent.innerHTML = formatPassageHtml(q.passage);
  } else {
    passageBox.style.display = "none";
  }

  document.getElementById("quiz-stem-text").textContent = `Q${cbt.index + 1}. ${q.stem}`;

  const choicesEl = document.getElementById("quiz-choices-container");
  choicesEl.innerHTML = "";

  q.choices.forEach((rawText, idx) => {
    const num = idx + 1;
    const cleaned = String(rawText).replace(/^[①②③④⑤1-5]\s*[.)]?\s*/, "");
    const btn = document.createElement("button");
    btn.className = "choice-btn";
    btn.innerHTML = `<span class="choice-num">${num}</span><span>${esc(cleaned)}</span>`;
    btn.addEventListener("click", () => handleChoiceSelect(num, q));
    choicesEl.appendChild(btn);
  });

  document.getElementById("quiz-feedback-box").style.display = "none";
}

function handleChoiceSelect(userChoice, question) {
  if (cbt.answered) return;
  cbt.answered = true;

  const isCorrect = userChoice === question.answer;
  cbt.results[cbt.index] = isCorrect;
  if (isCorrect) {
    cbt.score++;
  } else {
    cbt.wrongThisSession.push(question);
    recordWrongAnswer(question, userChoice);
  }

  const total = cbt.questions.length;
  const doneCount = cbt.results.filter(r => r !== null).length;
  document.getElementById("quiz-live-score").textContent = `정답 ${cbt.score}/${doneCount}`;
  document.getElementById("quiz-progress-fill").style.width = `${Math.round((doneCount / total) * 100)}%`;
  renderStepperDots();

  document.querySelectorAll("#quiz-choices-container .choice-btn").forEach((btn, idx) => {
    btn.disabled = true;
    const num = idx + 1;
    if (num === question.answer) btn.classList.add("reveal-answer");
    if (num === userChoice) btn.classList.add(isCorrect ? "selected-correct" : "selected-wrong");
  });

  const statusRow = document.getElementById("feedback-status-row");
  statusRow.className = `feedback-banner ${isCorrect ? "correct" : "wrong"}`;
  document.getElementById("feedback-result-icon").textContent = isCorrect ? "✓" : "✕";
  document.getElementById("feedback-result-title").textContent = isCorrect
    ? "정답입니다"
    : `오답입니다 · 정답은 ${question.answer}번입니다`;

  document.getElementById("feedback-explanation-text").textContent = question.explanation || "";
  document.getElementById("feedback-trap-text").textContent = question.trap_analysis || "오답 선지 함정 분석";

  const kwEl = document.getElementById("feedback-keywords-container");
  kwEl.innerHTML = (question.keywords || [])
    .map(kw => `<span class="keyword-pill">${esc(kw)}</span>`)
    .join("");

  const formulaBox = document.getElementById("feedback-formula-box");
  if (question.formula) {
    formulaBox.style.display = "flex";
    document.getElementById("feedback-formula-text").textContent = question.formula;
  } else {
    formulaBox.style.display = "none";
  }

  const nextBtn = document.getElementById("btn-quiz-next");
  nextBtn.querySelector("span").textContent = cbt.index + 1 >= total ? "결과 리포트 보기" : "다음 문항";

  const fbBox = document.getElementById("quiz-feedback-box");
  fbBox.style.display = "block";
  fbBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function advanceQuestion() {
  if (!cbt.active || !cbt.answered) return;
  if (cbt.index + 1 < cbt.questions.length) {
    cbt.index++;
    renderCurrentQuestion();
    document.getElementById("inapp-quiz-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    finishCbtSession();
  }
}

function finishCbtSession() {
  stopCbtTimer();
  const elapsedSec = Math.max(1, Math.floor((Date.now() - cbt.startedAt) / 1000));
  const total = cbt.questions.length;
  const pct = Math.round((cbt.score / total) * 100);

  document.getElementById("result-pct").textContent = `${pct}%`;
  document.getElementById("result-exam-tag").textContent = `${EXAMS_DATA[currentExamKey]?.name || currentExamKey} · ${DIFFICULTY_META[currentDifficulty].short}`;
  document.getElementById("result-headline").textContent = pct >= 80
    ? "우수한 성적으로 모의고사를 마쳤습니다"
    : pct >= 60
      ? "합격권에 근접했습니다 — 오답 함정을 점검하세요"
      : "핵심 개념과 출제자 함정 복습이 필요합니다";
  document.getElementById("result-subtext").textContent = cbt.wrongThisSession.length > 0
    ? `틀린 ${cbt.wrongThisSession.length}문항이 오답노트 연구소에 자동 저장되었습니다.`
    : "모든 문항을 정확하게 해결했습니다.";

  document.getElementById("result-correct-num").textContent = `${cbt.score} / ${total}`;
  document.getElementById("result-time-num").textContent = formatDuration(elapsedSec);
  document.getElementById("result-wrong-num").textContent = `${cbt.wrongThisSession.length}문항`;

  const retryBtn = document.getElementById("btn-result-retry-wrongs");
  if (retryBtn) {
    retryBtn.style.display = cbt.wrongThisSession.length > 0 ? "inline-flex" : "none";
  }

  showCbtView("result");
}

function initKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    if (!cbt.active) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;

    if (!cbt.answered && ["1", "2", "3", "4"].includes(e.key)) {
      const q = cbt.questions[cbt.index];
      if (q) handleChoiceSelect(parseInt(e.key, 10), q);
    } else if (cbt.answered && (e.key === "Enter" || e.key === "ArrowRight")) {
      e.preventDefault();
      advanceQuestion();
    }
  });
}

// =============================================================================
// Mode B: NotebookLM Prompt Studio
// =============================================================================
function generatePrompt() {
  const textarea = document.getElementById("prompt-textarea");
  if (!textarea) return;
  const exam = EXAMS_DATA[currentExamKey] || { name: currentExamKey, antiHaystackAnchor: "" };
  const diffLabel = DIFFICULTY_META[currentDifficulty].label;
  const typeLabel = TYPE_META[currentType].label;

  const lines = [
    `당신은 ${exam.name} 시험의 수석 출제위원이자 수험 전략 멘토입니다.`,
    `업로드된 기출문제·해설집 소스 원문만을 100% 근거로 답변하십시오.`,
    ``,
    `[설정 조건]`,
    `- 시험 종목: ${exam.name}`,
    `- 대상 과목: ${currentSubject}`,
    `- 난이도: ${diffLabel}`,
    `- 문항 형식: ${typeLabel}`,
    `- 요청 분량: ${questionCount}문항`,
    ``
  ];

  if (antiHaystack) {
    lines.push(`[건초더미 방지(Needle-Focus) 필수 제약]`);
    lines.push(`- 문서를 모호하게 요약하지 말고 아래 최신 기준 앵커에 정확히 집중하십시오:`);
    lines.push(`  ▶ ${exam.antiHaystackAnchor}`);
    lines.push(``);
  }

  if (currentGoal === "quiz") {
    lines.push(`[수행 과제: 실전 모의고사 ${questionCount}문항 출제]`);
    if (currentType === "passage") {
      lines.push(`- 각 문항 상단에 실제 현장 보고서·장애 로그·설계 사양서 형태의 2~3단락 [제시 지문]을 작성한 뒤 추론형 4지선다 질문을 출제하십시오.`);
    } else {
      lines.push(`- 핵심 개념·공식·법령을 정확히 검증하는 4지선다 기출 변형 문항을 출제하십시오.`);
    }
    lines.push(`- 각 문항마다 반드시 아래 4가지를 구조화해 제시하십시오:`);
    lines.push(`  1) 정답 번호`);
    lines.push(`  2) 상세 정답 해설 (수식 풀이 및 소스 원문 근거 인용)`);
    lines.push(`  3) 출제자 함정 분석 (오답 선지가 유도하는 대표 착각 패턴)`);
    lines.push(`  4) 핵심 이론 키워드(3~5개) 및 필수 공식 요약`);
  } else if (currentGoal === "wrong") {
    lines.push(`[수행 과제: 빈출 오답 & 출제자 함정 Top ${questionCount} 해부]`);
    lines.push(`- 수험생이 가장 자주 틀리는 말장난, 부호·단위 실수, 개정 전후 혼동 포인트를 ${questionCount}가지 선별해 [함정 패턴 → 올바른 판별 기준 → 암기 공식] 표로 정리하십시오.`);
  } else if (currentGoal === "formula") {
    lines.push(`[수행 과제: 시험 직전 핵심 공식 & 규정 암기표]`);
    lines.push(`- ${currentSubject}에서 기출 빈도가 가장 높은 핵심 공식·수치·법령 조항을 마크다운 표(항목 | 공식/수치 | 단위·조건 | 빈출 함정)로 압축 정리하십시오.`);
  } else if (currentGoal === "audio") {
    lines.push(`[수행 과제: 2인 대화형 오디오 팟캐스트(Audio Overview) 대본 기획]`);
    lines.push(`- 두 명의 진행자(출제위원과 수험생)가 ${currentSubject}의 핵심 개념 ${questionCount}가지를 주고받으며, 출근길에 귀로만 들어도 공식과 함정이 머리에 남도록 자연스러운 한국어 팟캐스트 구성안을 작성하십시오.`);
  } else if (currentGoal === "pass") {
    lines.push(`[수행 과제: 과락 탈출(40점+) & 60점 합격 단기 플랜]`);
    lines.push(`- ${currentSubject}에서 최소 노력으로 60점 이상을 확보할 수 있는 최빈출 핵심 단원 우선순위와 2주 일일 학습 로드맵을 소스 기출 빈도 근거와 함께 작성하십시오.`);
  }

  const prompt = lines.join("\n");
  textarea.value = prompt;

  const countEl = document.getElementById("prompt-char-count");
  if (countEl) countEl.textContent = `${prompt.length.toLocaleString()}자`;
}

function copyPromptToClipboard() {
  const textarea = document.getElementById("prompt-textarea");
  if (!textarea) return;
  navigator.clipboard.writeText(textarea.value)
    .then(() => showToast("NotebookLM 프롬프트가 클립보드에 복사되었습니다."))
    .catch(() => {
      textarea.select();
      document.execCommand("copy");
      showToast("NotebookLM 프롬프트가 클립보드에 복사되었습니다.");
    });
}

function renderQuickBundleCallout(exam) {
  const el = document.getElementById("quick-bundle-callout");
  if (!el) return;
  const primaryBundle = exam.bundles && exam.bundles[0];
  if (!primaryBundle) {
    el.innerHTML = `<span>업로드할 PDF/문서를 NotebookLM에 직접 추가한 뒤 위 프롬프트를 붙여넣으세요.</span>`;
    return;
  }
  el.innerHTML = `
    <div>
      <strong>추천 소스 번들:</strong> ${esc(primaryBundle.title)}
      <span style="color:var(--text-muted); margin-left:6px;">(${esc(primaryBundle.meta)})</span>
    </div>
    <a href="${primaryBundle.url}" download="${esc(primaryBundle.filename)}" class="btn btn-outline btn-xs">번들 다운로드</a>
  `;
}

// =============================================================================
// Tab 2: Question Bank (Bundles + Archive Table)
// =============================================================================
function renderBundles(bundles) {
  const grid = document.getElementById("bundle-grid");
  if (!grid) return;

  if (!bundles || bundles.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted); font-size:13.5px;">등록된 번들 패키지가 없습니다. 모의고사 스튜디오에서 바로 학습할 수 있습니다.</p>`;
    return;
  }

  grid.innerHTML = bundles.map(b => `
    <div class="bundle-card">
      <div class="bundle-card-top">
        <span class="tag ${b.ext === "PDF" ? "tag-brand" : "tag-neutral"}">${esc(b.badge)}</span>
        <span class="bundle-size">${esc(b.meta)}</span>
      </div>
      <h3>${esc(b.title)}</h3>
      <p>${esc(b.desc)}</p>
      <div class="bundle-card-foot">
        <span class="bundle-ext">${esc(b.ext)}</span>
        <a href="${b.url}" download="${esc(b.filename)}" class="btn btn-outline btn-xs">다운로드</a>
      </div>
    </div>
  `).join("");
}

function renderYearFilters(sessions) {
  const container = document.getElementById("year-filters");
  if (!container) return;
  container.innerHTML = "";
  if (!sessions || sessions.length === 0) return;

  const years = Array.from(new Set(sessions.map(s => String(s.year || (s.date || "").slice(0, 4))).filter(Boolean)))
    .sort()
    .reverse();

  const makePill = (label, val) => {
    const btn = document.createElement("button");
    btn.className = `pill ${currentYearFilter === val ? "active" : ""}`;
    btn.textContent = label;
    btn.addEventListener("click", () => {
      currentYearFilter = val;
      container.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
      btn.classList.add("active");
      renderExamTable(sessions);
    });
    return btn;
  };

  container.appendChild(makePill("전체", "ALL"));
  years.forEach(y => container.appendChild(makePill(`${y}년`, y)));
}

function renderFilePills(files) {
  if (!files || files.length === 0) {
    return `<span style="color:var(--text-muted); font-size:12px;">-</span>`;
  }
  return `<div class="dl-group">` + files.map(f => {
    const isPdf = f.ext === "pdf";
    const label = `${f.role} ${f.ext.toUpperCase()}`;
    return `<a href="${f.url}" download="${esc(f.filename)}" class="dl-pill ${isPdf ? "pdf" : ""}" title="${esc(f.filename)} (${f.size_kb}KB)">${esc(label)}</a>`;
  }).join("") + `</div>`;
}

function renderExamTable(sessions) {
  const tbody = document.getElementById("exam-table-body");
  const descEl = document.getElementById("archive-count-desc");
  if (!tbody) return;

  const exam = EXAMS_DATA[currentExamKey];
  if ((!sessions || sessions.length === 0) && exam && !exam.loaded && exam.indexUrl) {
    if (descEl) descEl.textContent = "기출문제 목록을 불러오는 중...";
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">기출문제 보관소를 불러오는 중입니다...</td></tr>`;
    return;
  }

  if (!sessions || sessions.length === 0) {
    if (descEl) descEl.textContent = "기출 원본 파일 수집 예정 종목입니다.";
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align:center; padding:40px 16px; color:var(--text-secondary);">
          아직 업로드된 기출 원본 PDF가 없습니다. 상단 <strong>모의고사</strong> 탭에서 인앱 CBT 풀이 및 NotebookLM 프롬프트를 바로 이용할 수 있습니다.
        </td>
      </tr>
    `;
    return;
  }

  const query = (document.getElementById("bank-search")?.value || "").trim().toLowerCase();
  const filtered = sessions.filter(s => {
    const y = String(s.year || (s.date || "").slice(0, 4));
    const matchYear = currentYearFilter === "ALL" || y === currentYearFilter;
    const matchKec = !kecOnly || s.is_kec;
    const matchQuery = !query ||
      (s.date && s.date.toLowerCase().includes(query)) ||
      (s.round && s.round.toLowerCase().includes(query)) ||
      (s.title && s.title.toLowerCase().includes(query));
    return matchYear && matchKec && matchQuery;
  });

  if (descEl) {
    descEl.textContent = `총 ${sessions.length}회차 중 ${filtered.length}회차 표시`;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:32px; color:var(--text-muted);">검색 조건에 맞는 회차가 없습니다.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(s => `
    <tr>
      <td><strong>${esc(s.date)}</strong></td>
      <td>${esc(s.round || "-")}</td>
      <td><span class="tag ${s.is_kec ? "tag-success" : "tag-neutral"}">${s.is_kec ? "KEC 적용" : "구 기준"}</span></td>
      <td>${renderFilePills(s.teacher_files)}</td>
      <td>${renderFilePills(s.student_files)}</td>
      <td>${s.source_url ? `<a href="${esc(s.source_url)}" target="_blank" rel="noopener" class="dl-pill ext-link">원문 ↗</a>` : "-"}</td>
    </tr>
  `).join("");
}

// =============================================================================
// Tab 3: Wrong Answers Vault & Keyword Cloud
// =============================================================================
function initVaultControls() {
  document.getElementById("btn-retry-all-wrongs")?.addEventListener("click", () => {
    const targets = getFilteredWrongs();
    if (targets.length > 0) {
      launchCustomQuizSession(targets, `선택된 오답 ${targets.length}문항 집중 재시험을 시작합니다.`);
    }
  });

  document.getElementById("btn-clear-wrongs")?.addEventListener("click", () => {
    wrongVault = [];
    activeVaultKeyword = "ALL";
    localStorage.removeItem("quiz_wrong_vault");
    updateWrongIndicators();
    renderWrongVault();
    showToast("오답노트가 비워졌습니다.");
  });
}

function recordWrongAnswer(question, userChoice) {
  const idx = wrongVault.findIndex(w => w.id === question.id);
  const record = {
    id: question.id,
    exam: question.exam,
    subject: question.subject,
    difficulty: question.difficulty,
    question_type: question.question_type,
    stem: question.stem,
    passage: question.passage,
    choices: question.choices,
    answer: question.answer,
    userChoice,
    explanation: question.explanation,
    trap_analysis: question.trap_analysis,
    keywords: question.keywords || [],
    formula: question.formula,
    date: new Date().toLocaleDateString("ko-KR")
  };
  if (idx >= 0) wrongVault[idx] = record;
  else wrongVault.unshift(record);

  localStorage.setItem("quiz_wrong_vault", JSON.stringify(wrongVault));
  updateWrongIndicators();
}

function updateWrongIndicators() {
  const count = wrongVault.length;
  const navBadge = document.getElementById("nav-wrong-count");
  if (navBadge) {
    navBadge.textContent = String(count);
    navBadge.style.display = count > 0 ? "inline-flex" : "none";
  }
  const heroBtn = document.getElementById("btn-retry-all-wrongs-hero");
  const heroCount = document.getElementById("hero-wrong-count");
  if (heroBtn) heroBtn.style.display = count > 0 ? "inline-flex" : "none";
  if (heroCount) heroCount.textContent = String(count);
}

function getFilteredWrongs() {
  if (activeVaultKeyword === "ALL") return wrongVault;
  return wrongVault.filter(w => (w.keywords || []).includes(activeVaultKeyword));
}

function renderWrongVault() {
  const emptyEl = document.getElementById("vault-empty-state");
  const listEl = document.getElementById("vault-list");
  const kwBar = document.getElementById("vault-keyword-bar");
  const kwChips = document.getElementById("vault-keyword-chips");
  const retryAllBtn = document.getElementById("btn-retry-all-wrongs");
  const clearBtn = document.getElementById("btn-clear-wrongs");
  const summaryCount = document.getElementById("vault-summary-count");

  if (!listEl || !emptyEl) return;

  if (wrongVault.length === 0) {
    emptyEl.style.display = "flex";
    listEl.innerHTML = "";
    if (kwBar) kwBar.style.display = "none";
    if (retryAllBtn) retryAllBtn.style.display = "none";
    if (clearBtn) clearBtn.style.display = "none";
    return;
  }

  emptyEl.style.display = "none";
  if (retryAllBtn) retryAllBtn.style.display = "inline-flex";
  if (clearBtn) clearBtn.style.display = "inline-flex";

  const kwFreq = {};
  wrongVault.forEach(w => {
    (w.keywords || []).forEach(k => { kwFreq[k] = (kwFreq[k] || 0) + 1; });
  });
  const sortedKws = Object.entries(kwFreq).sort((a, b) => b[1] - a[1]);

  if (kwBar && kwChips) {
    kwBar.style.display = "block";
    kwChips.innerHTML = "";
    const allChip = document.createElement("button");
    allChip.className = `chip ${activeVaultKeyword === "ALL" ? "active" : ""}`;
    allChip.textContent = `전체 (${wrongVault.length})`;
    allChip.addEventListener("click", () => {
      activeVaultKeyword = "ALL";
      renderWrongVault();
    });
    kwChips.appendChild(allChip);

    sortedKws.forEach(([kw, cnt]) => {
      const chip = document.createElement("button");
      chip.className = `chip ${activeVaultKeyword === kw ? "active" : ""}`;
      chip.textContent = `${kw} (${cnt})`;
      chip.addEventListener("click", () => {
        activeVaultKeyword = kw;
        renderWrongVault();
      });
      kwChips.appendChild(chip);
    });
  }

  const filtered = getFilteredWrongs();
  if (summaryCount) summaryCount.textContent = `${filtered.length}문항 표시 중`;

  listEl.innerHTML = filtered.map(w => {
    const userChoiceText = w.choices?.[w.userChoice - 1] || `${w.userChoice}번`;
    const correctChoiceText = w.choices?.[w.answer - 1] || `${w.answer}번`;
    const diffShort = DIFFICULTY_META[w.difficulty]?.short || "";

    return `
      <article class="vault-card">
        <div class="vault-card-head">
          <div class="vault-meta-left">
            <span class="tag tag-danger">${esc(w.exam)}</span>
            <span class="tag tag-neutral">${esc(w.subject)}</span>
            ${diffShort ? `<span class="tag tag-brand">${esc(diffShort)}</span>` : ""}
          </div>
          <span class="vault-date">${esc(w.date || "")}</span>
        </div>
        <div class="vault-stem">${esc(w.stem)}</div>
        <div class="vault-compare">
          <div class="compare-box wrong">내 오답: ${esc(userChoiceText)}</div>
          <div class="compare-box correct">정답: ${esc(correctChoiceText)}</div>
        </div>
        <div class="analysis-grid">
          <div class="analysis-card">
            <h3>정답 해설</h3>
            <p>${esc(w.explanation || "")}</p>
          </div>
          <div class="analysis-card analysis-trap">
            <h3>출제자 함정 분석</h3>
            <p>${esc(w.trap_analysis || "")}</p>
          </div>
        </div>
        ${w.formula ? `<div class="formula-bar"><span class="formula-label">FORMULA</span><code>${esc(w.formula)}</code></div>` : ""}
        <div class="vault-card-foot">
          <div class="keyword-tags">
            ${(w.keywords || []).map(k => `<span class="keyword-pill">${esc(k)}</span>`).join("")}
          </div>
          <div class="vault-card-actions">
            <button class="btn btn-outline btn-xs btn-vault-retry" data-id="${esc(w.id)}">다시 풀기</button>
            <button class="btn btn-ghost btn-xs btn-vault-resolve" data-id="${esc(w.id)}">복습 완료 ✓</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  listEl.querySelectorAll(".btn-vault-retry").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      const target = wrongVault.find(w => w.id === id);
      if (target) launchCustomQuizSession([target], "선택한 오답 문항 재도전을 시작합니다.");
    });
  });

  listEl.querySelectorAll(".btn-vault-resolve").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      wrongVault = wrongVault.filter(w => w.id !== id);
      localStorage.setItem("quiz_wrong_vault", JSON.stringify(wrongVault));
      updateWrongIndicators();
      renderWrongVault();
      showToast("복습 완료로 처리되어 오답노트에서 제거되었습니다.");
    });
  });
}

// =============================================================================
// Admin Portal (Server-Verified PIN Auth)
// =============================================================================
function initAdminPortal() {
  const modal = document.getElementById("admin-login-modal");
  const openBtn = document.getElementById("btn-admin-modal-open");
  const closeBtn = document.getElementById("btn-modal-close");
  const cancelBtn = document.getElementById("btn-modal-cancel");
  const submitBtn = document.getElementById("btn-modal-submit");
  const pinInput = document.getElementById("admin-pin-input");
  const errEl = document.getElementById("admin-login-error");

  if (adminToken) revealAdminUI();

  openBtn?.addEventListener("click", () => {
    if (adminToken) {
      activateTab("tab-admin");
      return;
    }
    if (modal) {
      modal.style.display = "flex";
      if (pinInput) { pinInput.value = ""; pinInput.focus(); }
      if (errEl) errEl.style.display = "none";
    }
  });

  const closeModal = () => { if (modal) modal.style.display = "none"; };
  closeBtn?.addEventListener("click", closeModal);
  cancelBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

  submitBtn?.addEventListener("click", submitAdminLogin);
  pinInput?.addEventListener("keydown", (e) => { if (e.key === "Enter") submitAdminLogin(); });

  document.getElementById("btn-admin-logout")?.addEventListener("click", async () => {
    try {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { "X-Admin-Token": adminToken || "" }
      });
    } catch (_) {}
    adminToken = null;
    sessionStorage.removeItem("admin_token");
    hideAdminUI();
    activateTab("tab-studio");
    showToast("관리자 세션에서 로그아웃되었습니다.");
  });

  document.getElementById("btn-admin-trigger-gdrive")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const statusEl = document.getElementById("admin-gdrive-status");
    btn.disabled = true;
    btn.textContent = "동기화 중...";
    if (statusEl) statusEl.textContent = "Google Drive 동기화 요청 중...";
    try {
      const res = await fetch("/api/admin/sync-gdrive", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": adminToken || "" }
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        if (statusEl) statusEl.textContent = `완료: ${data.synced_files}개 패키지 동기화됨`;
        showToast("Google Drive 동기화가 완료되었습니다.");
      } else {
        if (statusEl) statusEl.textContent = data.error || data.detail || "동기화 실패";
      }
    } catch (_) {
      if (statusEl) statusEl.textContent = "서버 통신 실패";
    } finally {
      btn.disabled = false;
      btn.textContent = "동기화 실행";
    }
  });
}

async function submitAdminLogin() {
  const pinInput = document.getElementById("admin-pin-input");
  const errEl = document.getElementById("admin-login-error");
  const modal = document.getElementById("admin-login-modal");
  const pin = (pinInput?.value || "").trim();

  if (!pin) {
    if (errEl) { errEl.textContent = "PIN 번호를 입력해주세요."; errEl.style.display = "block"; }
    return;
  }

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin })
    });

    if (res.ok) {
      const data = await res.json();
      adminToken = data.token;
      sessionStorage.setItem("admin_token", adminToken);
      if (modal) modal.style.display = "none";
      revealAdminUI();
      activateTab("tab-admin");
      showToast("관리자 모드로 인증되었습니다.");
    } else if (res.status === 429) {
      const data = await res.json().catch(() => ({}));
      if (errEl) {
        errEl.textContent = data.detail || "로그인 시도 횟수를 초과했습니다. 잠시 후 다시 시도해주세요.";
        errEl.style.display = "block";
      }
    } else {
      const data = await res.json().catch(() => ({}));
      if (errEl) {
        errEl.textContent = data.detail || "PIN 번호가 일치하지 않습니다.";
        errEl.style.display = "block";
      }
    }
  } catch (_) {
    if (errEl) {
      errEl.textContent = "서버와 통신할 수 없습니다.";
      errEl.style.display = "block";
    }
  }
}

async function fetchAdminStatus() {
  const gdriveBadge = document.getElementById("admin-gdrive-badge");
  const gdriveStatus = document.getElementById("admin-gdrive-status");
  const mcpStatus = document.getElementById("admin-mcp-status");
  try {
    const res = await fetch("/api/admin/status", {
      headers: { "X-Admin-Token": adminToken || "" }
    });
    if (res.status === 403) {
      adminToken = null;
      sessionStorage.removeItem("admin_token");
      hideAdminUI();
      activateTab("tab-studio");
      return;
    }
    const data = await res.json();
    if (gdriveBadge) {
      gdriveBadge.textContent = data.gdrive_detected ? "연동됨" : "미감지";
      gdriveBadge.className = `tag ${data.gdrive_detected ? "tag-success" : "tag-neutral"}`;
    }
    if (gdriveStatus) {
      gdriveStatus.textContent = data.gdrive_detected ? "경로 감지됨" : "서버 환경에 로컬 드라이브 마운트 없음";
    }
    if (mcpStatus) {
      mcpStatus.textContent = `MCP 구성: ${data.mcp_configured ? "활성" : "비활성"} · 자동출제: ${data.auto_gen_enabled ? "ON" : "OFF"}`;
    }
  } catch (_) {
    if (mcpStatus) mcpStatus.textContent = "상태 조회 실패";
  }
}

function revealAdminUI() {
  const tabBtn = document.getElementById("tab-btn-admin");
  const lockBtn = document.getElementById("btn-admin-modal-open");
  if (tabBtn) tabBtn.style.display = "inline-flex";
  if (lockBtn) {
    lockBtn.classList.add("admin-active");
    lockBtn.title = "관리자 콘솔 열기";
  }
}

function hideAdminUI() {
  const tabBtn = document.getElementById("tab-btn-admin");
  const tabPanel = document.getElementById("tab-admin");
  const lockBtn = document.getElementById("btn-admin-modal-open");
  if (tabBtn) tabBtn.style.display = "none";
  if (tabPanel) tabPanel.style.display = "none";
  if (lockBtn) {
    lockBtn.classList.remove("admin-active");
    lockBtn.title = "관리자 로그인";
  }
}
