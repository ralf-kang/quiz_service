/**
 * 자격증 문제은행 & 모의고사 스튜디오 (Google NotebookLM 보조 파트너) v2.0
 * 
 * - 문제은행 집중: 다종 자격증 기출/해설 보관 및 NotebookLM 최적화 소스 패키지 제공
 * - 2-Way 하이브리드:
 *   [방법 A] 자체 웹 인앱 실시간 모의고사 풀기 (CBT)
 *   [방법 B] Google NotebookLM 맞춤형 프롬프트 생성 (건초더미 방지 앵커 주입)
 * - 3단계 난이도 (학사 / 석사 / 박사) & 문항 형식 (단문형 / 국어 언어영역형 2~3단락 장문 지문)
 * - 오답노트 & 핵심 키워드 연구소 (출제자 함정 분석 + 공식 Flashcard)
 * - 익명 친화적 UI & 관리자 모드 분리
 */

// Embedded Data Catalog for Offline & Zero-Server Reliability
const EXAMS_DATA = {
  "전기기사": {
    name: "전기기사",
    icon: "⚡",
    badge: "22개 회차 수집완료 (KEC 개정 반영)",
    stats: { sessions: 22, files: 98, bundles: "4개" },
    subjects: [
      "전과목 종합",
      "1과목 전기자기학",
      "2과목 전력공학",
      "3과목 전기기기",
      "4과목 회로이론 및 제어공학",
      "5과목 전기설비기술기준(KEC)"
    ],
    antiHaystackAnchor: "KEC 2021+ 개정 규정 엄격 적용 (구 1/2/3종/특3종 접지 배제, 최신 TN/TT/IT 계통 및 저압 AC 1000V 이하 기준)",
    bundles: [
      {
        id: "bundle-1",
        title: "⚡ KEC 최신기출 2021-2022 해설집 통합본",
        filename: "01_전기기사_KEC적용_최신기출_2021-2022_해설집.pdf",
        pages: "66 페이지 (5개 회차)",
        desc: "2021년 한국전기설비규정(KEC) 전면 개정 이후의 최신 기출문제 및 상세 정답 해설집 통합본입니다. 최우선 학습 권장.",
        badge: "⭐ KEC 최우선 학습",
        url: "/data/문제은행/전기기사/notebooklm_packages/01_전기기사_KEC적용_최신기출_2021-2022_해설집.pdf"
      },
      {
        id: "bundle-2",
        title: "📚 전기기사 기출해설 2018-2020 통합본",
        filename: "02_전기기사_기출문제_2018-2020_해설집.pdf",
        pages: "101 페이지 (9개 회차)",
        desc: "전기자기학, 전력공학, 전기기기, 회로이론의 빈출 핵심 공식과 계산 문제가 집중 수록된 3개년 통합 해설집입니다.",
        badge: "기본기 다지기",
        url: "/data/문제은행/전기기사/notebooklm_packages/02_전기기사_기출문제_2018-2020_해설집.pdf"
      },
      {
        id: "bundle-3",
        title: "📖 전기기사 기출해설 2015-2017 통합본",
        filename: "03_전기기사_기출문제_2015-2017_해설집.pdf",
        pages: "77 페이지 (8개 회차)",
        desc: "과거 10개년 기출 빈출 유형 및 과락 방지용 필수 암기 이론이 포함된 심화 학습용 통합본입니다.",
        badge: "고득점 완성",
        url: "/data/문제은행/전기기사/notebooklm_packages/03_전기기사_기출문제_2015-2017_해설집.pdf"
      },
      {
        id: "bundle-4",
        title: "🎯 실전모의고사 선별본 (학생용 2021-2022)",
        filename: "04_전기기사_실전모의고사_학생용_2021-2022.pdf",
        pages: "43 페이지 (문제만 수록)",
        desc: "정답과 해설이 가려진 학생용 시험지 묶음입니다. NotebookLM 모의고사 생성 및 자가 실전 테스트에 최적화되어 있습니다.",
        badge: "실전 모의평가",
        url: "/data/문제은행/전기기사/notebooklm_packages/04_전기기사_실전모의고사_학생용_2021-2022.pdf"
      }
    ],
    sessions: [{"srl": "5854213", "date": "2022-04-24", "year": 2022, "month": 4, "day": 24, "round": "2회", "title": "전기기사 필기 기출문제 및 CBT 2022년 04월 24일(2회)(해설집 포함)", "source_url": "https://www.comcbt.com/xe/kt/5854213", "folder": "2022년_04월_24일_2회", "is_kec_compliant": true, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20220424_교사용.hwp", "size_bytes": 360448, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238510&sid=5ed99c09ddc7e051744e081701bb6935&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20220424_교사용.pdf", "size_bytes": 392933, "pages": 9, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238513&sid=cca036eca73397d66a983982958119d9&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20220424_학생용.hwp", "size_bytes": 357376, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238515&sid=4d35cf76af0c76e538c321b2ec7c306a&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20220424_학생용.pdf", "size_bytes": 389642, "pages": 9, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238517&sid=7feaad0bb5c3df14f8ba0e30279c557f&module_srl=2319633"}, {"role": "해설집", "ext": "hwp", "filename": "전기기사_20220424_해설집.hwp", "size_bytes": 370176, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9369297&sid=483bb8a9b9b39f35990465b3535c9c95&module_srl=2319633"}, {"role": "해설집", "ext": "pdf", "filename": "전기기사_20220424_해설집.pdf", "size_bytes": 515450, "pages": 21, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9369300&sid=496f24d1f0ef41b3e4c09289034551b3&module_srl=2319633"}]}, {"srl": "5737796", "date": "2022-03-05", "year": 2022, "month": 3, "day": 5, "round": "1회", "title": "전기기사 필기 기출문제 및 CBT 2022년 03월 05일(1회)", "source_url": "https://www.comcbt.com/xe/kt/5737796", "folder": "2022년_03월_05일_1회", "is_kec_compliant": true, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20220305_교사용.hwp", "size_bytes": 333824, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238475&sid=0f2fa948be933723ecfea275cf2e209d&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20220305_교사용.pdf", "size_bytes": 409373, "pages": 9, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238477&sid=7d7937579ae7d4f8070c797273926652&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20220305_학생용.hwp", "size_bytes": 330240, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238479&sid=a1a6f37a32cc6891773c9ac9d197cb9b&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20220305_학생용.pdf", "size_bytes": 406385, "pages": 9, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238481&sid=4132344b1a5704ab4104cb7166ba3a55&module_srl=2319633"}]}, {"srl": "5314452", "date": "2021-08-14", "year": 2021, "month": 8, "day": 14, "round": "3회", "title": "전기기사 필기 기출문제 및 CBT 2021년 08월 14일(3회)(해설집 포함)", "source_url": "https://www.comcbt.com/xe/kt/5314452", "folder": "2021년_08월_14일_3회", "is_kec_compliant": true, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20210814_교사용.hwp", "size_bytes": 364032, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238421&sid=526070445780d371ee1cb5ba62304bdd&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20210814_교사용.pdf", "size_bytes": 286338, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238422&sid=3340d1d37180eda9ba37c128ba1526ec&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20210814_학생용.hwp", "size_bytes": 360960, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238424&sid=2d56a9daa1599b96be3355d027fd6671&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20210814_학생용.pdf", "size_bytes": 280436, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238426&sid=c1362bdca9115f47f1e47cbd4306fc89&module_srl=2319633"}, {"role": "해설집", "ext": "hwp", "filename": "전기기사_20210814_해설집.hwp", "size_bytes": 373248, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9369160&sid=99b7d4b3778f5f0fcc7d0e66fb8507fc&module_srl=2319633"}, {"role": "해설집", "ext": "pdf", "filename": "전기기사_20210814_해설집.pdf", "size_bytes": 392407, "pages": 19, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9369161&sid=7d72acd5827c678eddf2931366fcdff5&module_srl=2319633"}]}, {"srl": "5093268", "date": "2021-05-15", "year": 2021, "month": 5, "day": 15, "round": "2회", "title": "전기기사 필기 기출문제 및 CBT 2021년 05월 15일(2회)", "source_url": "https://www.comcbt.com/xe/kt/5093268", "folder": "2021년_05월_15일_2회", "is_kec_compliant": true, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20210515_교사용.hwp", "size_bytes": 221696, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238361&sid=be2bf89d9e53c39f9a6cfc37761b619d&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20210515_교사용.pdf", "size_bytes": 273256, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238362&sid=20b1d5756cb3bfd190aa106d68694c40&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20210515_학생용.hwp", "size_bytes": 217600, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238364&sid=bfd05ff1172fb682b5ef0c36403716fd&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20210515_학생용.pdf", "size_bytes": 270197, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238366&sid=f9b443bd90b8747dc01bc5a76be272a7&module_srl=2319633"}]}, {"srl": "4964907", "date": "2021-03-07", "year": 2021, "month": 3, "day": 7, "round": "1회", "title": "전기기사 필기 기출문제 및 CBT 2021년 03월 07일(1회)", "source_url": "https://www.comcbt.com/xe/kt/4964907", "folder": "2021년_03월_07일_1회", "is_kec_compliant": true, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20210307_교사용.hwp", "size_bytes": 299520, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238324&sid=3bc21afe96b5209084dac3b64d3169a2&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20210307_교사용.pdf", "size_bytes": 386993, "pages": 9, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238326&sid=36af9eff631199d3b614013afe57eb63&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20210307_학생용.hwp", "size_bytes": 296960, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238328&sid=0b52580a4e745a2ab752c15e618cb90d&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20210307_학생용.pdf", "size_bytes": 383837, "pages": 9, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238332&sid=95e8e77442e34da2d26bc9d9ade9742d&module_srl=2319633"}]}, {"srl": "4566942", "date": "2020-09-26", "year": 2020, "month": 9, "day": 26, "round": "4회", "title": "전기기사 필기 기출문제 및 CBT 2020년 09월 26일(4회)", "source_url": "https://www.comcbt.com/xe/kt/4566942", "folder": "2020년_09월_26일_4회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20200926_교사용.hwp", "size_bytes": 209408, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238295&sid=d7b14a3dc2e8d0b88aa4030c326b724c&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20200926_교사용.pdf", "size_bytes": 292175, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238297&sid=dbb38d26a9905e5c841cfadd6688dd6a&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20200926_학생용.hwp", "size_bytes": 204800, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238299&sid=1538f6ab3b89019a10c60b9f43329341&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20200926_학생용.pdf", "size_bytes": 288941, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238301&sid=7c1a29611635eb496e696b7ab661e7ab&module_srl=2319633"}]}, {"srl": "4493055", "date": "2020-08-22", "year": 2020, "month": 8, "day": 22, "round": "3회", "title": "전기기사 필기 기출문제 및 CBT 2020년 08월 22일(3회)", "source_url": "https://www.comcbt.com/xe/kt/4493055", "folder": "2020년_08월_22일_3회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20200822_교사용.hwp", "size_bytes": 226816, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238259&sid=c8e8bd6ff624b5df5714b200d2b3a434&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20200822_교사용.pdf", "size_bytes": 323694, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238262&sid=a52402acc8e5717390190736a530d2f9&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20200822_학생용.hwp", "size_bytes": 222720, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238266&sid=bd64e21c247dd80b9df8e9f75f8cd8de&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20200822_학생용.pdf", "size_bytes": 320271, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238268&sid=8834156c4ef62a3c228dedeac2e97a56&module_srl=2319633"}]}, {"srl": "4400945", "date": "2020-06-06", "year": 2020, "month": 6, "day": 6, "round": "1, 2회 통합", "title": "전기기사 필기 기출문제 및 CBT 2020년 06월 06일(1, 2회 통합)(해설집 포함)", "source_url": "https://www.comcbt.com/xe/kt/4400945", "folder": "2020년_06월_06일_1_2회통합", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20200606_교사용.hwp", "size_bytes": 252928, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238229&sid=86fbf6e268b5bdd64c6efb447b4b8573&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20200606_교사용.pdf", "size_bytes": 316782, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238231&sid=0d2f345b7d3fc5a4982ec1b4a0b412eb&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20200606_학생용.hwp", "size_bytes": 248832, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238233&sid=ae4cf0a0a31a4d5fd1ba24ec89d97108&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20200606_학생용.pdf", "size_bytes": 310591, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238235&sid=27a31adfa30726880f9057ff95b210d9&module_srl=2319633"}, {"role": "해설집", "ext": "hwp", "filename": "전기기사_20200606_해설집.hwp", "size_bytes": 239104, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9368928&sid=113027c8f1e88763843edc1e20a862c1&module_srl=2319633"}, {"role": "해설집", "ext": "pdf", "filename": "전기기사_20200606_해설집.pdf", "size_bytes": 424567, "pages": 19, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9368939&sid=425735d12547da913f60363c24204788&module_srl=2319633"}]}, {"srl": "4080549", "date": "2019-08-04", "year": 2019, "month": 8, "day": 4, "round": "3회", "title": "전기기사 필기 기출문제 및 CBT 2019년 08월 04일(3회)", "source_url": "https://www.comcbt.com/xe/kt/4080549", "folder": "2019년_08월_04일_3회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20190804_교사용.hwp", "size_bytes": 207872, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238198&sid=82cacfffaf72c14fc3280d53be897ee1&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20190804_교사용.pdf", "size_bytes": 273817, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238202&sid=ff0502fe3b10fe9b8bfc695e0ad7f36f&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20190804_학생용.hwp", "size_bytes": 203264, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238204&sid=4fb9e2c3bcf5d14d282c1c3db525c5f9&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20190804_학생용.pdf", "size_bytes": 270601, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238206&sid=ccf8030824c0b837b35375a7a30ca9d5&module_srl=2319633"}]}, {"srl": "3595477", "date": "2019-04-27", "year": 2019, "month": 4, "day": 27, "round": "2회", "title": "전기기사 필기 기출문제 및 CBT 2019년 04월 27일(2회)(해설집 포함)", "source_url": "https://www.comcbt.com/xe/kt/3595477", "folder": "2019년_04월_27일_2회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20190427_교사용.hwp", "size_bytes": 228352, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238172&sid=91a1bc4830e8396caea7d1aa56a44b76&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20190427_교사용.pdf", "size_bytes": 333207, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238174&sid=2038ebe130f8b903bcad96bfdf70968a&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20190427_학생용.hwp", "size_bytes": 223744, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238176&sid=3cb11cf58598d5ffdf5209a875773ba0&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20190427_학생용.pdf", "size_bytes": 327060, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238178&sid=ee479b0108db876e8ccc46b71d52ed68&module_srl=2319633"}, {"role": "해설집", "ext": "hwp", "filename": "전기기사_20190427_해설집.hwp", "size_bytes": 254464, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9368634&sid=dbc16b2e1d56bda0499b210404c9ef38&module_srl=2319633"}, {"role": "해설집", "ext": "pdf", "filename": "전기기사_20190427_해설집.pdf", "size_bytes": 428506, "pages": 18, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9368635&sid=56494e13cbaebb5369b06aef75e41d7c&module_srl=2319633"}]}, {"srl": "3538551", "date": "2019-03-03", "year": 2019, "month": 3, "day": 3, "round": "1회", "title": "전기기사 필기 기출문제 및 CBT 2019년 03월 03일(1회)", "source_url": "https://www.comcbt.com/xe/kt/3538551", "folder": "2019년_03월_03일_1회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20190303_교사용.hwp", "size_bytes": 193536, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238101&sid=4b781ca763be31cdbd24bccdeeb0c325&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20190303_교사용.pdf", "size_bytes": 231392, "pages": 7, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238104&sid=9610578c493579adee27c76e763b7715&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20190303_학생용.hwp", "size_bytes": 189440, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238114&sid=780f878961363ad2e5f0f0e0f71ff306&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20190303_학생용.pdf", "size_bytes": 228337, "pages": 7, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238115&sid=0f4816582f3b2bdc173d21133d3818cf&module_srl=2319633"}]}, {"srl": "3104967", "date": "2018-08-19", "year": 2018, "month": 8, "day": 19, "round": "3회", "title": "전기기사 필기 기출문제 및 CBT 2018년 08월 19일(3회)(해설집 포함)", "source_url": "https://www.comcbt.com/xe/kt/3104967", "folder": "2018년_08월_19일_3회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20180819_교사용.hwp", "size_bytes": 182784, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238069&sid=bf94033fbbbcaed7010b8ba60fd2e279&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20180819_교사용.pdf", "size_bytes": 250146, "pages": 7, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238070&sid=35f4bf4584d2b2fda16ca6703f09745e&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20180819_학생용.hwp", "size_bytes": 178688, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238071&sid=9fd83d192657b50a94ff6ec6b86469e3&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20180819_학생용.pdf", "size_bytes": 246924, "pages": 7, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238081&sid=a80e02c1639090469caa1872b369f7f8&module_srl=2319633"}, {"role": "해설집", "ext": "hwp", "filename": "전기기사_20180819_해설집.hwp", "size_bytes": 209920, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9368344&sid=ff9422a566bab41bdd886ab78555c060&module_srl=2319633"}, {"role": "해설집", "ext": "pdf", "filename": "전기기사_20180819_해설집.pdf", "size_bytes": 351446, "pages": 17, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9368345&sid=a9f3726fd21d66718937b1c0e5043ab8&module_srl=2319633"}]}, {"srl": "2927123", "date": "2018-04-28", "year": 2018, "month": 4, "day": 28, "round": "2회", "title": "전기기사 필기 기출문제 및 CBT 2018년 04월 28일(2회)", "source_url": "https://www.comcbt.com/xe/kt/2927123", "folder": "2018년_04월_28일_2회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20180428_교사용.hwp", "size_bytes": 296960, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238033&sid=1a5a9451f2f93645fdcbed4d5c0ae894&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20180428_교사용.pdf", "size_bytes": 270825, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238036&sid=ce722ec69f42af526e3340571e4f96d5&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20180428_학생용.hwp", "size_bytes": 293376, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238038&sid=51d0952a76beb7753d08fbc3a8fa2da5&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20180428_학생용.pdf", "size_bytes": 267844, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238047&sid=70ee209f378cf4b0643ef77e713f0e34&module_srl=2319633"}]}, {"srl": "2844534", "date": "2018-03-04", "year": 2018, "month": 3, "day": 4, "round": "1회", "title": "전기기사 필기 기출문제 및 CBT 2018년 03월 04일(1회)", "source_url": "https://www.comcbt.com/xe/kt/2844534", "folder": "2018년_03월_04일_1회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20180304_교사용.hwp", "size_bytes": 228352, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237999&sid=b8a1ad7c49ad16047df8bba82476f146&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20180304_교사용.pdf", "size_bytes": 305258, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238000&sid=f15800dc69190def0a6122652b604412&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20180304_학생용.hwp", "size_bytes": 224768, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238003&sid=15a6ff9eeceb0266744b2b3832e2359e&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20180304_학생용.pdf", "size_bytes": 299335, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9238004&sid=4a1fed523ef5f0f0111c1ba3df827628&module_srl=2319633"}]}, {"srl": "2742526", "date": "2017-08-26", "year": 2017, "month": 8, "day": 26, "round": "3회", "title": "전기기사 필기 기출문제 및 CBT 2017년 08월 26일(3회)", "source_url": "https://www.comcbt.com/xe/kt/2742526", "folder": "2017년_08월_26일_3회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20170826_교사용.hwp", "size_bytes": 232960, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237979&sid=1f4a429f2abe608ab9a6362adb1dcf62&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20170826_교사용.pdf", "size_bytes": 321760, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237980&sid=9550afd2a916b36120ae7adf3e1a0215&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20170826_학생용.hwp", "size_bytes": 230400, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237981&sid=ed17011531daa5ebacc4668a4e5a86a7&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20170826_학생용.pdf", "size_bytes": 318689, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237982&sid=ce74940c3123f7b32a415f45c71f0b80&module_srl=2319633"}]}, {"srl": "2640652", "date": "2017-05-07", "year": 2017, "month": 5, "day": 7, "round": "2회", "title": "전기기사 필기 기출문제 및 CBT 2017년 05월 07일(2회)", "source_url": "https://www.comcbt.com/xe/kt/2640652", "folder": "2017년_05월_07일_2회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20170507_교사용.hwp", "size_bytes": 244736, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237951&sid=7c22f79949d4b386237e5932d57481dc&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20170507_교사용.pdf", "size_bytes": 312810, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237955&sid=223bb4dcde9ea3d72a0edc62ebe7c115&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20170507_학생용.hwp", "size_bytes": 241664, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237957&sid=72e5ca38d06de3306d36e267ae53671e&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20170507_학생용.pdf", "size_bytes": 309802, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237959&sid=6a13381d67fe86d22cbfd751e9c176a9&module_srl=2319633"}]}, {"srl": "2640620", "date": "2017-03-05", "year": 2017, "month": 3, "day": 5, "round": "1회", "title": "전기기사 필기 기출문제 및 CBT 2017년 03월 05일(1회)(해설집 포함)", "source_url": "https://www.comcbt.com/xe/kt/2640620", "folder": "2017년_03월_05일_1회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20170305_교사용.hwp", "size_bytes": 246784, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237922&sid=9671b163a3b5fc18ca391e7e2a83caf5&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20170305_교사용.pdf", "size_bytes": 305862, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237924&sid=5b0bfe5bf2f661a49d7db5bfeedf9be3&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20170305_학생용.hwp", "size_bytes": 243200, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237928&sid=99804a71847c582fe1e6cc094a4df58e&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20170305_학생용.pdf", "size_bytes": 303254, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237930&sid=81528c73da2b5f79cd77d3a17a21e593&module_srl=2319633"}, {"role": "해설집", "ext": "hwp", "filename": "전기기사_20170305_해설집.hwp", "size_bytes": 251392, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9367986&sid=661f2abceeb3f1b1a560b797f7ccb712&module_srl=2319633"}, {"role": "해설집", "ext": "pdf", "filename": "전기기사_20170305_해설집.pdf", "size_bytes": 436684, "pages": 21, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9368000&sid=b7601ef6a9d81caff286dbfaa1314ca4&module_srl=2319633"}]}, {"srl": "2640608", "date": "2016-08-21", "year": 2016, "month": 8, "day": 21, "round": "3회", "title": "전기기사 필기 기출문제 및 CBT 2016년 08월 21일(3회)", "source_url": "https://www.comcbt.com/xe/kt/2640608", "folder": "2016년_08월_21일_3회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20160821_교사용.hwp", "size_bytes": 233472, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237888&sid=5990f6f24d04aeb505254eb2ea002a4c&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20160821_교사용.pdf", "size_bytes": 283670, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237889&sid=7709e9324fff19be25b28bd86e96d515&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20160821_학생용.hwp", "size_bytes": 229376, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237890&sid=f1e7f9d191e539ee804229c05b238d8a&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20160821_학생용.pdf", "size_bytes": 277673, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237899&sid=bbed9d5af3ae3b6adeeb68cf0f7fd627&module_srl=2319633"}]}, {"srl": "2640577", "date": "2016-05-08", "year": 2016, "month": 5, "day": 8, "round": "2회", "title": "전기기사 필기 기출문제 및 CBT 2016년 05월 08일(2회)", "source_url": "https://www.comcbt.com/xe/kt/2640577", "folder": "2016년_05월_08일_2회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20160508_교사용.hwp", "size_bytes": 238080, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237859&sid=379865e531a6870e45da024ed18c729e&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20160508_교사용.pdf", "size_bytes": 293670, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237860&sid=0dce96b1dfaacd5dd33322631c78873f&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20160508_학생용.hwp", "size_bytes": 234496, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237863&sid=e319f32a6ba532a21217f9cd96cefe48&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20160508_학생용.pdf", "size_bytes": 290601, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237872&sid=7de67ad97fa68aedae3b40f0b6da1437&module_srl=2319633"}]}, {"srl": "2320837", "date": "2016-03-06", "year": 2016, "month": 3, "day": 6, "round": "1회", "title": "전기기사 필기 기출문제 및 CBT 2016년 03월 06일(1회)", "source_url": "https://www.comcbt.com/xe/kt/2320837", "folder": "2016년_03월_06일_1회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20160306_교사용.hwp", "size_bytes": 218624, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237830&sid=fb0be800535c76bbce05e9dbfa3128eb&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20160306_교사용.pdf", "size_bytes": 301791, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237831&sid=41cd8f2f8ee2801fd5590193e474cdac&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20160306_학생용.hwp", "size_bytes": 214528, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237840&sid=7c87887d2fd6490a7416091af953a220&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20160306_학생용.pdf", "size_bytes": 298917, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237841&sid=bba825917c27330d66a1b5063068407a&module_srl=2319633"}]}, {"srl": "2320820", "date": "2015-08-16", "year": 2015, "month": 8, "day": 16, "round": "3회", "title": "전기기사 필기 기출문제 및 CBT 2015년 08월 16일(3회)", "source_url": "https://www.comcbt.com/xe/kt/2320820", "folder": "2015년_08월_16일_3회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20150816_교사용.hwp", "size_bytes": 359936, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237802&sid=6bd3dbf3db70eaaf343f2e29072559bc&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20150816_교사용.pdf", "size_bytes": 310855, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237803&sid=5dba97de83923017e1df2a2997f21305&module_srl=2319633"}, {"role": "학생용", "ext": "hwp", "filename": "전기기사_20150816_학생용.hwp", "size_bytes": 356864, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237812&sid=e90c5a88f2b67608cb3481207f80c220&module_srl=2319633"}, {"role": "학생용", "ext": "pdf", "filename": "전기기사_20150816_학생용.pdf", "size_bytes": 304753, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237813&sid=fab0aa998b80daab2751940aa2143581&module_srl=2319633"}]}, {"srl": "2320810", "date": "2015-05-31", "year": 2015, "month": 5, "day": 31, "round": "2회", "title": "전기기사 필기 기출문제 및 CBT 2015년 05월 31일(2회)", "source_url": "https://www.comcbt.com/xe/kt/2320810", "folder": "2015년_05월_31일_2회", "is_kec_compliant": false, "files": [{"role": "교사용", "ext": "hwp", "filename": "전기기사_20150531_교사용.hwp", "size_bytes": 327168, "pages": null, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237771&sid=962659ea2542939de081213781d5c2f4&module_srl=2319633"}, {"role": "교사용", "ext": "pdf", "filename": "전기기사_20150531_교사용.pdf", "size_bytes": 344086, "pages": 8, "source_url": "https://www.comcbt.com/xe/?module=file&act=procFileDownload&file_srl=9237772&sid=71da4b6d299d31c37cab3a886612c5fa&module_srl=2319633"}]}]
  },

  "정보처리기사": {
    name: "정보처리기사",
    icon: "💻",
    badge: "NCS 기반 개정 출제기준",
    stats: { sessions: 15, files: 45, bundles: "2개" },
    subjects: [
      "전과목 종합",
      "1과목 소프트웨어 설계",
      "2과목 소프트웨어 개발",
      "3과목 데이터베이스 구축",
      "4과목 프로그래밍 언어 활용",
      "5과목 정보시스템 구축 관리"
    ],
    antiHaystackAnchor: "NCS 개정 출제기준 엄격 적용 (GoF 디자인 패턴, 트랜잭션 격리수준, C/Java/Python 문법 및 메모리 모델 앵커링)",
    bundles: [
      {
        id: "ip-bundle-1",
        title: "💻 정보처리기사 개정기출 핵심 해설집",
        filename: "정보처리기사_NCS_기출해설_통합본.pdf",
        pages: "85 페이지",
        desc: "NCS 개정 이후 최신 기출문제 및 프로그래밍(C/Java/Python), SQL, 소프트웨어 설계 해설집입니다.",
        badge: "NCS 최신개정",
        url: "/data/문제은행/정보처리기사/notebooklm_packages/index.json"
      }
    ],
    sessions: [
      {
        session_name: "2024년 03월 03일 1회",
        date: "2024-03-03",
        notes: "NCS 5과목 체계",
        teacher_pdf: "/data/문제은행/정보처리기사/sample_teacher.pdf",
        student_pdf: "/data/문제은행/정보처리기사/sample_student.pdf",
        cbt_url: "https://www.comcbt.com"
      },
      {
        session_name: "2023년 09월 02일 3회",
        date: "2023-09-02",
        notes: "SQL 및 코딩 문항 강화",
        teacher_pdf: "/data/문제은행/정보처리기사/sample_teacher.pdf",
        student_pdf: "/data/문제은행/정보처리기사/sample_student.pdf",
        cbt_url: "https://www.comcbt.com"
      }
    ]
  },

  "정보보안기사": {
    name: "정보보안기사",
    icon: "🛡️",
    badge: "KISA 보안기준 최신",
    stats: { sessions: 12, files: 36, bundles: "2개" },
    subjects: [
      "전과목 종합",
      "1과목 시스템 보안",
      "2과목 네트워크 보안",
      "3과목 애플리케이션 보안",
      "4과목 정보보안 일반",
      "5과목 정보보안 관리 및 법률"
    ],
    antiHaystackAnchor: "KISA 보안 가이드라인 및 최신 개인정보보호법·정보통신망법 개정 규정 앵커링 (TLS 1.3, 제로트러스트, OWASP Top 10)",
    bundles: [
      {
        id: "sec-bundle-1",
        title: "🛡️ 정보보안기사 필기 통합 해설집",
        filename: "정보보안기사_필기_기출해설_통합본.pdf",
        pages: "92 페이지",
        desc: "시스템, 네트워크, 웹 애플리케이션 보안 및 암호학, 정보보안 법률 핵심 기출 해설입니다.",
        badge: "보안 법률 최신",
        url: "/data/문제은행/정보보안기사/notebooklm_packages/index.json"
      }
    ],
    sessions: [
      {
        session_name: "2024년 03월 23일 1회",
        date: "2024-03-23",
        notes: "클라우드 보안 및 개정 법률 반영",
        teacher_pdf: "/data/문제은행/정보보안기사/sample_teacher.pdf",
        student_pdf: "/data/문제은행/정보보안기사/sample_student.pdf",
        cbt_url: "https://www.comcbt.com"
      }
    ]
  },

  "ISMS-P": {
    name: "ISMS-P 인증심사원",
    icon: "🔒",
    badge: "KISA 102개 인증기준",
    stats: { sessions: 8, files: 24, bundles: "1개" },
    subjects: [
      "전영역 종합",
      "1영역 관리체계 수립 및 운영(16개)",
      "2영역 보호대책 요구사항(64개)",
      "3영역 개인정보 처리단계별 요구사항(22개)"
    ],
    antiHaystackAnchor: "KISA ISMS-P 102개 세부 인증기준 및 2023 전면개정 개인정보보호법(동의제도 개편, 유출신고 72시간 등) 앵커링",
    bundles: [
      {
        id: "isms-bundle-1",
        title: "🔒 ISMS-P 인증기준 및 결함사례 심화 바이블",
        filename: "ISMS-P_102개인증기준_결함사례_통합본.pdf",
        pages: "120 페이지",
        desc: "관리체계 16개, 보호대책 64개, 개인정보 22개 기준과 실제 심사 결함 판정 사례 연구집입니다.",
        badge: "결함 사례 집중",
        url: "/data/문제은행/ISMS-P/notebooklm_packages/index.json"
      }
    ],
    sessions: [
      {
        session_name: "2023년 ISMS-P 실전 기출 재현",
        date: "2023-07-15",
        notes: "복합 결함사례 판정 문항",
        teacher_pdf: "/data/문제은행/ISMS-P/sample_teacher.pdf",
        student_pdf: "/data/문제은행/ISMS-P/sample_student.pdf",
        cbt_url: "https://www.kisa.or.kr"
      }
    ]
  }
};

// Global State
let currentExamKey = "전기기사";
let currentSubject = "전과목 종합";
let currentDifficulty = "bachelor"; // bachelor, master, doctor
let currentType = "standard"; // standard, passage
let antiHaystack = true;
let questionCount = 5;
let currentYearFilter = "ALL";
let adminToken = sessionStorage.getItem("admin_token") || null;

// Wrong Answers Vault (localStorage persistence)
let wrongVault = [];
try {
  wrongVault = JSON.parse(localStorage.getItem("quiz_wrong_vault") || "[]");
} catch (e) {
  wrongVault = [];
}

// In-App Quiz Runtime State
let activeQuizState = {
  questions: [],
  currentIndex: 0,
  score: 0,
  answered: false
};

// DOM References
const examSelect = document.getElementById("exam-select");
const examIcon = document.getElementById("exam-icon");
const appTitle = document.getElementById("app-title");
const bundleGrid = document.getElementById("bundle-grid");
const examTableBody = document.getElementById("exam-table-body");
const yearFilters = document.getElementById("year-filters");
const subjectChips = document.getElementById("subject-chips");
const difficultyChips = document.getElementById("difficulty-chips");
const typeChips = document.getElementById("type-chips");
const chkAntiHaystack = document.getElementById("chk-anti-haystack");
const promptCountSelect = document.getElementById("prompt-count");
const promptTextarea = document.getElementById("prompt-textarea");
const btnCopyPrompt = document.getElementById("btn-copy-prompt");
const btnStartInAppQuiz = document.getElementById("btn-start-inapp-quiz");
const inappQuizSection = document.getElementById("inapp-quiz-section");
const bankSearch = document.getElementById("bank-search");
const statSessions = document.getElementById("stat-sessions");
const statFiles = document.getElementById("stat-files");
const statExamName = document.getElementById("stat-exam-name");
const statWrongs = document.getElementById("stat-wrongs");
const toast = document.getElementById("toast");

// Admin Modal References
const btnAdminModalOpen = document.getElementById("btn-admin-modal-open");
const adminLoginModal = document.getElementById("admin-login-modal");
const btnModalClose = document.getElementById("btn-modal-close");
const btnModalCancel = document.getElementById("btn-modal-cancel");
const btnModalSubmit = document.getElementById("btn-modal-submit");
const adminPinInput = document.getElementById("admin-pin-input");
const adminLoginError = document.getElementById("admin-login-error");
const tabBtnAdmin = document.getElementById("tab-btn-admin");
const tabAdmin = document.getElementById("tab-admin");
const btnAdminLogout = document.getElementById("btn-admin-logout");
const btnAdminTriggerGdrive = document.getElementById("btn-admin-trigger-gdrive");
const adminGdriveStatus = document.getElementById("admin-gdrive-status");

// Vault References
const vaultEmptyState = document.getElementById("vault-empty-state");
const vaultList = document.getElementById("vault-list");
const btnClearWrongs = document.getElementById("btn-clear-wrongs");

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initExamSelector();
  initDifficultySelector();
  initTypeSelector();
  initAntiHaystack();
  initAdminAuth();
  updateWrongCount();
  renderWrongVault();
  switchExam("전기기사");
});

// Toast Helper
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

// Tab Switching
function initTabs() {
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach(c => {
        c.classList.remove("active");
        c.style.display = "none";
      });
      btn.classList.add("active");
      const targetEl = document.getElementById(targetTab);
      if (targetEl) {
        targetEl.classList.add("active");
        targetEl.style.display = "block";
      }
      if (targetTab === "tab-vault") {
        renderWrongVault();
      }
    });
  });
}

// Exam Switching
function initExamSelector() {
  if (!examSelect) return;
  examSelect.addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "custom") {
      document.getElementById("custom-exam-bar").style.display = "block";
    } else {
      document.getElementById("custom-exam-bar").style.display = "none";
      switchExam(val);
    }
  });

  const btnAddCustom = document.getElementById("btn-add-custom-exam");
  const btnCancelCustom = document.getElementById("btn-cancel-custom-exam");
  if (btnAddCustom) {
    btnAddCustom.addEventListener("click", () => {
      const name = document.getElementById("custom-exam-name").value.trim();
      const subs = document.getElementById("custom-exam-subjects").value.trim();
      if (!name) {
        alert("시험 종목명을 입력하세요.");
        return;
      }
      const subList = subs ? subs.split(",").map(s => s.trim()).filter(Boolean) : ["1과목 기본이론", "2과목 실무응용"];
      subList.unshift("전과목 종합");

      EXAMS_DATA[name] = {
        name: name,
        icon: "📝",
        badge: "사용자 추가 시험 종목",
        stats: { sessions: 0, files: 0, bundles: "1개" },
        subjects: subList,
        antiHaystackAnchor: `${name} 최신 출제기준 및 핵심 실무 법령/기술지침 집중 앵커링`,
        bundles: [
          {
            id: `custom-${Date.now()}`,
            title: `📦 ${name} NotebookLM 소스 패키지`,
            filename: `${name}_통합패키지.pdf`,
            pages: "준비 중",
            desc: `${name} 기출문제 및 수험자료를 이곳에 업로드하여 NotebookLM으로 분석하세요.`,
            badge: "커스텀 패키지",
            url: "#"
          }
        ],
        sessions: []
      };

      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = `📝 ${name} (사용자 등록)`;
      opt.selected = true;
      examSelect.insertBefore(opt, examSelect.lastElementChild);
      document.getElementById("custom-exam-bar").style.display = "none";
      switchExam(name);
    });
  }

  if (btnCancelCustom) {
    btnCancelCustom.addEventListener("click", () => {
      document.getElementById("custom-exam-bar").style.display = "none";
      examSelect.value = currentExamKey;
    });
  }
}

function switchExam(examKey) {
  if (!EXAMS_DATA[examKey]) return;
  currentExamKey = examKey;
  const exam = EXAMS_DATA[examKey];

  if (examIcon) examIcon.textContent = exam.icon;
  if (appTitle) appTitle.textContent = `${exam.name} 문제은행 & 모의고사 스튜디오`;
  document.querySelectorAll(".current-exam-title").forEach(el => el.textContent = exam.name);

  if (statSessions) statSessions.textContent = exam.stats.sessions;
  if (statFiles) statFiles.textContent = exam.stats.files;
  if (statExamName) statExamName.textContent = exam.name;

  renderSubjectChips(exam.subjects);
  renderBundles(exam.bundles);
  renderYearFilters(exam.sessions);
  renderExamTable(exam.sessions);
  generatePrompt();

  // Hide in-app quiz if active
  if (inappQuizSection) inappQuizSection.style.display = "none";
}

// Difficulty Selector
function initDifficultySelector() {
  if (!difficultyChips) return;
  difficultyChips.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      difficultyChips.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      currentDifficulty = chip.getAttribute("data-difficulty");
      generatePrompt();
    });
  });
}

// Question Type Selector (단문형 vs 국어 언어영역형 2~3단락 장문 지문)
function initTypeSelector() {
  if (!typeChips) return;
  typeChips.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      typeChips.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      currentType = chip.getAttribute("data-type");
      generatePrompt();
    });
  });
}

// Anti-Haystack Toggle
function initAntiHaystack() {
  if (!chkAntiHaystack) return;
  chkAntiHaystack.addEventListener("change", () => {
    antiHaystack = chkAntiHaystack.checked;
    generatePrompt();
  });
  if (promptCountSelect) {
    promptCountSelect.addEventListener("change", () => {
      questionCount = parseInt(promptCountSelect.value, 10) || 5;
      generatePrompt();
    });
  }
}

// Render Subject Chips
function renderSubjectChips(subjects) {
  if (!subjectChips) return;
  subjectChips.innerHTML = "";
  currentSubject = subjects[0] || "전과목 종합";

  subjects.forEach((subj, idx) => {
    const btn = document.createElement("button");
    btn.className = `chip ${idx === 0 ? "active" : ""}`;
    btn.textContent = subj;
    btn.addEventListener("click", () => {
      subjectChips.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
      btn.classList.add("active");
      currentSubject = subj;
      generatePrompt();
    });
    subjectChips.appendChild(btn);
  });
}

// Render Bundles
function renderBundles(bundles) {
  if (!bundleGrid) return;
  bundleGrid.innerHTML = "";

  if (!bundles || bundles.length === 0) {
    bundleGrid.innerHTML = `<p class="text-muted">등록된 소스 번들이 없습니다.</p>`;
    return;
  }

  bundles.forEach(b => {
    const card = document.createElement("div");
    card.className = "bundle-card";
    card.innerHTML = `
      <div class="bundle-card-header">
        <span class="bundle-badge">${b.badge || "최적화 번들"}</span>
        <span class="bundle-pages">${b.pages}</span>
      </div>
      <h3>${b.title}</h3>
      <p>${b.desc}</p>
      <div class="bundle-footer">
        <span class="bundle-filename">📄 ${b.filename}</span>
        <a href="${b.url}" download="${b.filename}" class="btn-download">다운로드 ➔</a>
      </div>
    `;
    bundleGrid.appendChild(card);
  });
}

// Year Filters & Table Explorer
function renderYearFilters(sessions) {
  if (!yearFilters) return;
  yearFilters.innerHTML = "";
  if (!sessions || sessions.length === 0) return;

  const years = new Set();
  sessions.forEach(s => {
    const y = (s.date || "").split("-")[0];
    if (y) years.add(y);
  });
  const sortedYears = Array.from(years).sort().reverse();

  const allPill = document.createElement("button");
  allPill.className = "pill active";
  allPill.textContent = "전체 연도";
  allPill.addEventListener("click", () => {
    yearFilters.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
    allPill.classList.add("active");
    currentYearFilter = "ALL";
    renderExamTable(sessions);
  });
  yearFilters.appendChild(allPill);

  sortedYears.forEach(y => {
    const pill = document.createElement("button");
    pill.className = "pill";
    pill.textContent = `${y}년`;
    pill.addEventListener("click", () => {
      yearFilters.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      currentYearFilter = y;
      renderExamTable(sessions);
    });
    yearFilters.appendChild(pill);
  });
}

function renderExamTable(sessions) {
  if (!examTableBody) return;
  examTableBody.innerHTML = "";

  if (!sessions || sessions.length === 0) {
    examTableBody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:#94a3b8;">등록된 기출문제 회차가 없습니다.</td></tr>`;
    return;
  }

  const query = (bankSearch ? bankSearch.value.trim().toLowerCase() : "");
  const filtered = sessions.filter(s => {
    const y = (s.date || "").split("-")[0];
    const matchYear = (currentYearFilter === "ALL" || y === currentYearFilter);
    const matchQuery = !query || 
      (s.session_name && s.session_name.toLowerCase().includes(query)) ||
      (s.notes && s.notes.toLowerCase().includes(query)) ||
      (s.date && s.date.includes(query));
    return matchYear && matchQuery;
  });

  filtered.forEach(s => {
    const tr = document.createElement("tr");
    const isKEC = s.is_kec || (s.notes && s.notes.includes("KEC"));
    tr.innerHTML = `
      <td><strong>${s.date || "-"}</strong></td>
      <td>${s.session_name || "-"}</td>
      <td><span class="${isKEC ? "badge-kec" : "badge-legacy"}">${s.notes || "정기회차"}</span></td>
      <td><a href="${s.teacher_pdf || '#'}" class="file-link" download>📥 해설집 (PDF)</a></td>
      <td><a href="${s.student_pdf || '#'}" class="file-link" download>📝 학생용 (PDF)</a></td>
      <td><a href="${s.cbt_url || '#'}" target="_blank" rel="noopener" class="file-link external">원문 열기 ↗</a></td>
    `;
    examTableBody.appendChild(tr);
  });
}

if (bankSearch) {
  bankSearch.addEventListener("input", () => {
    const exam = EXAMS_DATA[currentExamKey];
    if (exam) renderExamTable(exam.sessions);
  });
}

// =============================================================================
// Mode B: NotebookLM Needle-Focused Master Prompt Generator
// =============================================================================
function generatePrompt() {
  if (!promptTextarea) return;
  const exam = EXAMS_DATA[currentExamKey] || { name: currentExamKey, antiHaystackAnchor: "" };

  const diffName = currentDifficulty === "bachelor" ? "학사 수준 (기본 개념 & 빈출 기출 변형)"
                 : currentDifficulty === "master"   ? "석사 수준 (실무 응용 & 복합 계산 풀이 과정 요구)"
                 : "박사 수준 (심층 물리·수학적 원리 & 규정 예외조건/최신 신기술)";

  const typeDesc = currentType === "passage"
    ? "국어 언어영역형 2~3단락 장문장 지문 제시형\n  - 실제 산업 현장의 설비 점검 보고서, 시스템 장애 로그, 기술 검토 사양서를 2~3개 단락으로 구성한 [사례 지문]을 문제 상단에 제시하고, 지문 속 데이터를 종합 분석/추론하여 풀도록 출제할 것."
    : "표준 4지선다형 (핵심 개념 및 공식 적용 능력을 신속하게 묻는 명확한 기출 유형)";

  let prompt = `당신은 ${exam.name} 시험의 수석 출제위원 및 최고 기술 자문위원입니다.\n`;
  prompt += `업로드된 소스 문서 원문(PDF/해설집)만을 100% 근거로 하여 다음 지침에 맞춰 실전 모의고사 ${questionCount}문항을 출제하고 정답과 해설을 제공하십시오.\n\n`;

  prompt += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  prompt += `1. 시험 종목: ${exam.name}\n`;
  prompt += `2. 대상 과목: ${currentSubject}\n`;
  prompt += `3. 출제 난이도: ${diffName}\n`;
  prompt += `4. 문항 형식: ${typeDesc}\n`;
  prompt += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

  if (antiHaystack) {
    prompt += `[⚠️ CRITICAL - 건초더미 효과(Needle in a Haystack) 방지 지침]\n`;
    prompt += `- 전체 문서를 두루뭉술하게 요약하지 말고, 아래 지정된 정확한 문맥 앵커(Needle)에 100% 집중하여 출제하십시오:\n`;
    prompt += `  ▶ 앵커 지침: ${exam.antiHaystackAnchor || "최신 개정 규범 및 핵심 단원 집중 타격"}\n`;
    if (currentExamKey === "전기기사") {
      prompt += `  ▶ 2021년 KEC 개정 이전의 구 규정(제1종/제2종/제3종/특별제3종 접지, 구 전압구분)은 절대 출제하지 말고, 최신 KEC 접지시스템(계통/보호/등전위본딩) 및 최신 전압 규정(AC 1000V 이하)만을 엄격히 적용하십시오.\n`;
    }
    prompt += `\n`;
  }

  prompt += `[출제 요구사항 및 출력 양식]\n`;
  prompt += `각 문항마다 아래 4개 요소를 빠짐없이 구조화하여 작성하십시오:\n\n`;
  if (currentType === "passage") {
    prompt += `【문항 N】\n`;
    prompt += `[지문: 현장 보고서 / 장애 시나리오 / 설계 사양서 2~3개 단락]\n`;
    prompt += `질문: ...\n`;
  } else {
    prompt += `【문항 N】 질문: ...\n`;
  }
  prompt += `① ...  ② ...  ③ ...  ④ ...\n\n`;
  prompt += `▶ 정답: [1~4 중 번호]\n`;
  prompt += `▶ 정답 상세 해설: [수식 풀이 및 법령/이론 원문 인용 근거]\n`;
  prompt += `▶ ⚠️ 출제자 함정 분석 (Why it's a Trap):\n`;
  prompt += `  - 수험생들이 오답 선지(Distractor)를 선택하게 만드는 전형적인 착각 패턴, 공식 오적용, 출제위원의 매력적인 함정을 분석하여 1단락으로 명시할 것.\n`;
  prompt += `▶ 🔑 핵심 이론 키워드 & 공식 요약:\n`;
  prompt += `  - 본 문항의 뼈대가 되는 핵심 키워드 3~5개 및 필수 암기 공식/규정 조항 요약.\n\n`;

  prompt += `수험생이 깊이 있는 사고를 하고 함정을 파악할 수 있도록 최상의 완성도로 출제해 주십시오.`;

  promptTextarea.value = prompt;
}

if (btnCopyPrompt) {
  btnCopyPrompt.addEventListener("click", () => {
    if (!promptTextarea) return;
    promptTextarea.select();
    navigator.clipboard.writeText(promptTextarea.value).then(() => {
      showToast("📋 NotebookLM 맞춤 프롬프트가 복사되었습니다!");
    }).catch(() => {
      document.execCommand("copy");
      showToast("📋 NotebookLM 맞춤 프롬프트가 복사되었습니다!");
    });
  });
}

// =============================================================================
// Mode A: In-App Interactive CBT Quiz Session
// =============================================================================
if (btnStartInAppQuiz) {
  btnStartInAppQuiz.addEventListener("click", async () => {
    btnStartInAppQuiz.disabled = true;
    btnStartInAppQuiz.textContent = "⏳ 모의고사 문제 생성 중...";

    try {
      const payload = {
        exam: currentExamKey,
        subject: currentSubject,
        difficulty: currentDifficulty,
        question_type: currentType,
        anti_haystack: antiHaystack,
        n: questionCount
      };

      const res = await fetch("/api/inapp/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("서버 응답 오류");
      const data = await res.json();

      if (!data.questions || data.questions.length === 0) {
        throw new Error("출제된 문제가 없습니다.");
      }

      activeQuizState.questions = data.questions;
      activeQuizState.currentIndex = 0;
      activeQuizState.score = 0;
      activeQuizState.answered = false;

      inappQuizSection.style.display = "block";
      inappQuizSection.scrollIntoView({ behavior: "smooth" });
      renderInAppQuestion();
      showToast(`🎯 ${data.questions.length}문항 인앱 모의고사가 시작되었습니다!`);

    } catch (err) {
      console.warn("In-app generate fallback to local engine:", err);
      // Fallback: draw directly from offline seed questions if network fails
      runOfflineFallbackQuiz();
    } finally {
      btnStartInAppQuiz.disabled = false;
      btnStartInAppQuiz.textContent = "🚀 웹 인앱 모의고사 시작 (즉시 풀기 & 채점)";
    }
  });
}

function runOfflineFallbackQuiz() {
  const sample = [
    {
      id: "FB-01",
      exam: currentExamKey,
      subject: currentSubject,
      difficulty: currentDifficulty,
      question_type: currentType,
      stem: `${currentExamKey} [${currentSubject}] 핵심 이론 및 ${antiHaystack ? "최신 개정 규범" : "기출 빈출"}에 근거하여 올바른 판단을 내린 것은?`,
      passage: currentType === "passage" ? "【현장 감리 점검 보고서】\n[단락 1] 대상 설비는 최신 규정을 적용하여 시공 중인 핵심 전산 및 배전 설비이다.\n[단락 2] 현장 측정 결과 접지 및 보호도체 본딩 상태가 확인되었으며, 과도 전압 억제 장치가 설치되었다.\n[단락 3] 감리원은 최신 기술기준에 맞추어 적합성 여부를 최종 판정하고자 한다." : null,
      choices: ["① 구 규정 방식을 유지한다", "② 최신 개정 규범 및 등전위 본딩 체계를 전면 적용한다", "③ 절연 저항 측정을 생략한다", "④ 보호도체를 임의 분리한다"],
      answer: 2,
      explanation: "최신 개정 기술규범에서는 구 규정 접지방식을 폐지하고 등전위 본딩 및 계통접지를 통합 적용하도록 규정하고 있습니다.",
      trap_analysis: "과거 기출문제에 익숙한 수험생이 폐지된 규정을 정답으로 오인하는 전형적인 함정입니다.",
      keywords: ["최신 기술규정", "등전위 본딩", "안전 기준"],
      formula: "Standard Specification Anchor"
    }
  ];

  activeQuizState.questions = sample;
  activeQuizState.currentIndex = 0;
  activeQuizState.score = 0;
  activeQuizState.answered = false;

  inappQuizSection.style.display = "block";
  inappQuizSection.scrollIntoView({ behavior: "smooth" });
  renderInAppQuestion();
}

function renderInAppQuestion() {
  const q = activeQuizState.questions[activeQuizState.currentIndex];
  if (!q) return;

  activeQuizState.answered = false;

  // Header progress
  document.getElementById("quiz-badge-info").textContent = `${q.exam} · ${q.difficulty === "bachelor" ? "학사" : q.difficulty === "master" ? "석사" : "박사"} 수준 · ${q.subject}`;
  document.getElementById("quiz-step-indicator").textContent = `문항 ${activeQuizState.currentIndex + 1} / ${activeQuizState.questions.length}`;
  document.getElementById("quiz-live-score").textContent = `정답 ${activeQuizState.score} / 진행 ${activeQuizState.currentIndex}`;

  // Passage box
  const passageBox = document.getElementById("quiz-passage-box");
  const passageContent = document.getElementById("quiz-passage-content");
  if (q.passage) {
    passageBox.style.display = "block";
    passageContent.textContent = q.passage;
  } else {
    passageBox.style.display = "none";
  }

  // Stem
  document.getElementById("quiz-stem-text").textContent = `Q${activeQuizState.currentIndex + 1}. ${q.stem}`;

  // Choices
  const choicesContainer = document.getElementById("quiz-choices-container");
  choicesContainer.innerHTML = "";

  q.choices.forEach((choiceText, idx) => {
    const choiceNum = idx + 1;
    const btn = document.createElement("button");
    btn.className = "quiz-choice-btn";
    btn.textContent = choiceText;
    btn.addEventListener("click", () => handleChoiceSelect(choiceNum, q));
    choicesContainer.appendChild(btn);
  });

  // Hide feedback box
  const feedbackBox = document.getElementById("quiz-feedback-box");
  feedbackBox.style.display = "none";
}

function handleChoiceSelect(userChoice, question) {
  if (activeQuizState.answered) return;
  activeQuizState.answered = true;

  const isCorrect = (userChoice === question.answer);
  if (isCorrect) {
    activeQuizState.score++;
  } else {
    // Record in Wrong Answers Vault
    recordWrongAnswer(question, userChoice);
  }

  // Update live score
  document.getElementById("quiz-live-score").textContent = `정답 ${activeQuizState.score} / 진행 ${activeQuizState.currentIndex + 1}`;

  // Choice buttons visual update
  const choiceButtons = document.querySelectorAll(".quiz-choice-btn");
  choiceButtons.forEach((btn, idx) => {
    btn.disabled = true;
    const choiceNum = idx + 1;
    if (choiceNum === question.answer) {
      btn.classList.add("reveal-answer");
    }
    if (choiceNum === userChoice) {
      btn.classList.add(isCorrect ? "selected-correct" : "selected-wrong");
    }
  });

  // Show Feedback Box
  const feedbackBox = document.getElementById("quiz-feedback-box");
  const statusRow = feedbackBox.querySelector(".feedback-status-row");
  const iconSpan = document.getElementById("feedback-result-icon");
  const titleSpan = document.getElementById("feedback-result-title");

  if (isCorrect) {
    statusRow.className = "feedback-status-row correct";
    iconSpan.textContent = "🎉";
    titleSpan.textContent = "정답입니다!";
  } else {
    statusRow.className = "feedback-status-row wrong";
    iconSpan.textContent = "❌";
    titleSpan.textContent = `오답입니다. (정답: ${question.answer}번)`;
  }

  document.getElementById("feedback-explanation-text").textContent = question.explanation;
  document.getElementById("feedback-trap-text").textContent = question.trap_analysis || "오답 선지 분석";

  // Keywords & Formula
  const keywordsContainer = document.getElementById("feedback-keywords-container");
  keywordsContainer.innerHTML = "";
  if (question.keywords && question.keywords.length > 0) {
    question.keywords.forEach(kw => {
      const tag = document.createElement("span");
      tag.className = "keyword-pill";
      tag.textContent = kw;
      keywordsContainer.appendChild(tag);
    });
  }

  const formulaBox = document.getElementById("feedback-formula-box");
  if (question.formula) {
    formulaBox.style.display = "block";
    document.getElementById("feedback-formula-text").textContent = question.formula;
  } else {
    formulaBox.style.display = "none";
  }

  feedbackBox.style.display = "block";

  // Next button behavior
  const btnNext = document.getElementById("btn-quiz-next");
  if (activeQuizState.currentIndex + 1 >= activeQuizState.questions.length) {
    btnNext.textContent = "🏁 모의고사 종료 (오답노트 확인)";
  } else {
    btnNext.textContent = "다음 문제 풀기 ▶";
  }
}

// Next Question Button
const btnQuizNext = document.getElementById("btn-quiz-next");
if (btnQuizNext) {
  btnQuizNext.addEventListener("click", () => {
    if (activeQuizState.currentIndex + 1 < activeQuizState.questions.length) {
      activeQuizState.currentIndex++;
      renderInAppQuestion();
      inappQuizSection.scrollIntoView({ behavior: "smooth" });
    } else {
      // Completed session
      const total = activeQuizState.questions.length;
      const score = activeQuizState.score;
      const pct = Math.round((score / total) * 100);
      alert(`🏁 모의고사가 종료되었습니다!\n총 ${total}문항 중 ${score}문항 정답 (정답률: ${pct}%)\n오답노트 연구소에 틀린 문제가 자동 보관되었습니다.`);
      inappQuizSection.style.display = "none";
      // Switch to vault tab
      const vaultTabBtn = document.querySelector('[data-tab="tab-vault"]');
      if (vaultTabBtn) vaultTabBtn.click();
    }
  });
}

// =============================================================================
// Wrong Answers Vault (오답노트 & 핵심 키워드 연구소)
// =============================================================================
function recordWrongAnswer(question, userChoice) {
  const existingIdx = wrongVault.findIndex(w => w.id === question.id);
  const record = {
    id: question.id,
    exam: question.exam,
    subject: question.subject,
    difficulty: question.difficulty,
    stem: question.stem,
    passage: question.passage,
    choices: question.choices,
    answer: question.answer,
    userChoice: userChoice,
    explanation: question.explanation,
    trap_analysis: question.trap_analysis,
    keywords: question.keywords || [],
    formula: question.formula,
    date: new Date().toLocaleDateString("ko-KR")
  };

  if (existingIdx >= 0) {
    wrongVault[existingIdx] = record;
  } else {
    wrongVault.unshift(record);
  }

  localStorage.setItem("quiz_wrong_vault", JSON.stringify(wrongVault));
  updateWrongCount();
}

function updateWrongCount() {
  if (statWrongs) statWrongs.textContent = wrongVault.length;
}

function renderWrongVault() {
  if (!vaultList || !vaultEmptyState) return;

  if (wrongVault.length === 0) {
    vaultEmptyState.style.display = "block";
    vaultList.innerHTML = "";
    return;
  }

  vaultEmptyState.style.display = "none";
  vaultList.innerHTML = "";

  wrongVault.forEach((w, idx) => {
    const card = document.createElement("div");
    card.className = "vault-card";

    const userChoiceText = w.choices && w.choices[w.userChoice - 1] ? w.choices[w.userChoice - 1] : `선택: ${w.userChoice}번`;
    const correctChoiceText = w.choices && w.choices[w.answer - 1] ? w.choices[w.answer - 1] : `정답: ${w.answer}번`;

    card.innerHTML = `
      <div class="vault-card-header">
        <span class="vault-exam-tag">${w.exam} · ${w.subject}</span>
        <span class="text-muted" style="font-size:12px;">${w.date || ""}</span>
      </div>
      <div class="vault-stem">${w.stem}</div>
      <div class="vault-choices-row">
        <div class="vault-choice-item wrong">❌ 내가 찍은 오답: ${userChoiceText}</div>
        <div class="vault-choice-item correct">✅ 올바른 정답: ${correctChoiceText}</div>
      </div>
      <div class="feedback-trap-card">
        <h4>⚠️ 출제자 함정 분석</h4>
        <p>${w.trap_analysis || "함정 패턴 분석"}</p>
      </div>
      <div class="feedback-explanation">
        <h4>📖 상세 정답 해설</h4>
        <p>${w.explanation}</p>
      </div>
      ${w.formula ? `<div class="formula-box" style="margin-bottom:12px;">공식: ${w.formula}</div>` : ""}
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <div class="keyword-tags">
          ${(w.keywords || []).map(k => `<span class="keyword-pill">${k}</span>`).join("")}
        </div>
        <button class="btn btn-sm btn-outline btn-retry-wrong" data-index="${idx}">🔄 이 오답 재도전</button>
      </div>
    `;

    vaultList.appendChild(card);
  });

  document.querySelectorAll(".btn-retry-wrong").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const idx = parseInt(e.target.getAttribute("data-index"), 10);
      const target = wrongVault[idx];
      if (target) {
        // Switch to studio tab and launch 1 question session
        document.querySelector('[data-tab="tab-studio"]').click();
        activeQuizState.questions = [target];
        activeQuizState.currentIndex = 0;
        activeQuizState.score = 0;
        activeQuizState.answered = false;
        inappQuizSection.style.display = "block";
        inappQuizSection.scrollIntoView({ behavior: "smooth" });
        renderInAppQuestion();
        showToast("🔄 선택한 오답 문항 재도전이 시작되었습니다!");
      }
    });
  });
}

if (btnClearWrongs) {
  btnClearWrongs.addEventListener("click", () => {
    if (confirm("누적된 오답노트를 모두 비우시겠습니까?")) {
      wrongVault = [];
      localStorage.removeItem("quiz_wrong_vault");
      updateWrongCount();
      renderWrongVault();
      showToast("오답노트가 초기화되었습니다.");
    }
  });
}

// =============================================================================
// Admin Portal (PIN Authentication & System Console)
// =============================================================================
function initAdminAuth() {
  if (adminToken) {
    revealAdminUI();
  }

  if (btnAdminModalOpen) {
    btnAdminModalOpen.addEventListener("click", () => {
      if (adminToken) {
        // Already logged in, switch to admin tab
        if (tabBtnAdmin) {
          tabBtnAdmin.click();
        }
      } else {
        if (adminLoginModal) {
          adminLoginModal.style.display = "flex";
          if (adminPinInput) {
            adminPinInput.value = "";
            adminPinInput.focus();
          }
          if (adminLoginError) adminLoginError.style.display = "none";
        }
      }
    });
  }

  if (btnModalClose) {
    btnModalClose.addEventListener("click", () => {
      if (adminLoginModal) adminLoginModal.style.display = "none";
    });
  }
  if (btnModalCancel) {
    btnModalCancel.addEventListener("click", () => {
      if (adminLoginModal) adminLoginModal.style.display = "none";
    });
  }

  if (btnModalSubmit) {
    btnModalSubmit.addEventListener("click", submitAdminLogin);
  }
  if (adminPinInput) {
    adminPinInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitAdminLogin();
    });
  }

  if (btnAdminLogout) {
    btnAdminLogout.addEventListener("click", () => {
      adminToken = null;
      sessionStorage.removeItem("admin_token");
      hideAdminUI();
      document.querySelector('[data-tab="tab-studio"]').click();
      showToast("관리자 세션에서 로그아웃되었습니다.");
    });
  }

  if (btnAdminTriggerGdrive) {
    btnAdminTriggerGdrive.addEventListener("click", async () => {
      btnAdminTriggerGdrive.disabled = true;
      btnAdminTriggerGdrive.textContent = "동기화 진행 중...";
      if (adminGdriveStatus) adminGdriveStatus.textContent = "Google Drive 동기화 작업 시작...";

      try {
        const res = await fetch("/api/admin/sync-gdrive", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Token": adminToken || ""
          }
        });
        const data = await res.json();
        if (data.ok) {
          adminGdriveStatus.textContent = `✅ 성공: ${data.synced_files}개 패키지 동기화 완료!`;
          showToast("Google Drive 동기화가 성공적으로 완료되었습니다.");
        } else {
          adminGdriveStatus.textContent = `⚠️ 오류: ${data.error || "동기화 실패"}`;
        }
      } catch (e) {
        adminGdriveStatus.textContent = "서버 통신 실패";
      } finally {
        btnAdminTriggerGdrive.disabled = false;
        btnAdminTriggerGdrive.textContent = "Google Drive 동기화 즉시 실행";
      }
    });
  }
}

async function submitAdminLogin() {
  const pin = adminPinInput ? adminPinInput.value.trim() : "";
  if (!pin) {
    if (adminLoginError) {
      adminLoginError.textContent = "PIN 번호를 입력해주세요.";
      adminLoginError.style.display = "block";
    }
    return;
  }

  try {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pin })
    });

    if (res.ok) {
      const data = await res.json();
      adminToken = data.token || "admin_logged_in";
      sessionStorage.setItem("admin_token", adminToken);
      if (adminLoginModal) adminLoginModal.style.display = "none";
      revealAdminUI();
      if (tabBtnAdmin) tabBtnAdmin.click();
      showToast("🔓 관리자 모드로 로그인되었습니다.");
    } else {
      // Offline fallback: if pin is admin1234
      if (pin === "admin1234") {
        adminToken = "admin_offline_token";
        sessionStorage.setItem("admin_token", adminToken);
        if (adminLoginModal) adminLoginModal.style.display = "none";
        revealAdminUI();
        if (tabBtnAdmin) tabBtnAdmin.click();
        showToast("🔓 관리자 모드로 로그인되었습니다.");
      } else {
        if (adminLoginError) {
          adminLoginError.textContent = "PIN 번호가 일치하지 않습니다.";
          adminLoginError.style.display = "block";
        }
      }
    }
  } catch (err) {
    if (pin === "admin1234") {
      adminToken = "admin_offline_token";
      sessionStorage.setItem("admin_token", adminToken);
      if (adminLoginModal) adminLoginModal.style.display = "none";
      revealAdminUI();
      if (tabBtnAdmin) tabBtnAdmin.click();
      showToast("🔓 관리자 모드로 로그인되었습니다.");
    } else {
      if (adminLoginError) {
        adminLoginError.textContent = "PIN 번호가 일치하지 않습니다.";
        adminLoginError.style.display = "block";
      }
    }
  }
}

function revealAdminUI() {
  if (tabBtnAdmin) tabBtnAdmin.style.display = "inline-block";
  if (btnAdminModalOpen) {
    btnAdminModalOpen.textContent = "⚙️ 관리자 콘솔";
    btnAdminModalOpen.classList.remove("btn-secondary");
    btnAdminModalOpen.classList.add("btn-outline");
  }
}

function hideAdminUI() {
  if (tabBtnAdmin) tabBtnAdmin.style.display = "none";
  if (tabAdmin) tabAdmin.style.display = "none";
  if (btnAdminModalOpen) {
    btnAdminModalOpen.textContent = "🔒 관리자 모드";
    btnAdminModalOpen.classList.remove("btn-outline");
    btnAdminModalOpen.classList.add("btn-secondary");
  }
}
