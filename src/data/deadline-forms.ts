// 1월~3월 초 마감 서식 (2026-12-27, 오너 지시: 1월 마감 서식을 다른 판에도).
// 1차 원문을 직접 열어 읽은 마감만 넣는다. 나라를 늘리려면 같은 방식으로 원문을 먼저 확인한다.
// 화면(src/pages/<언어>/forms/)과 엑셀(src/utils/checklist-xlsx.ts)이 이 파일 하나를 읽는다.
// 마감이 지나면 오너에게 묻고 내리거나 다음 해 내용으로 바꾼다.

export interface DeadlineForm {
  lang: 'ph' | 'tw' | 'ru' | 'en';
  slug: string;
  title: string;
  description: string;
  deadline: string;
  lead: string;
  who: string;
  warning: string;
  checked: string;
  tasks: { when: string; what: string; basis: string }[];
  sources: { label: string; url: string }[];
  labels: { crumb: string; download: string; meta: string; items: string; when: string; what: string; basis: string; sources: string; checked: string };
}

export const deadlineForms: DeadlineForm[] = [
  {
    lang: 'ru',
    slug: 'forma-30',
    title: 'Форма № 30 за 2026 год: чек-лист подготовки (Excel)',
    description: 'На бланке формы № 30 указан срок до 20 января для государственных и муниципальных медорганизаций. Чек-лист по восьми разделам с ответственными и сроками, без регистрации.',
    deadline: 'Срок на бланке формы: до 20 января 2027 г.',
    lead: 'Распределите восемь разделов формы № 30 «Сведения о медицинской организации» между службами и отмечайте, что уже готово.',
    who: 'статистики, экономисты, отдел кадров, старшие медсёстры',
    warning: 'Срок «до 20 января» указан на бланке для государственных и муниципальных медорганизаций, отчитывающихся органу местного самоуправления в сфере охраны здоровья. Уточните своего адресата и проверьте, не утверждён ли новый приказ Росстата.',
    checked: '27 декабря 2026 г.',
    tasks: [
      { when: 'Сейчас', what: 'Определить, кому сдаёт ваша организация, и подтвердить срок', basis: 'Бланк формы № 30' },
      { when: 'Сейчас', what: 'Взять действующий бланк и указания по заполнению (приказ № 768)', basis: 'Приказ Росстата от 30.12.2025 № 768' },
      { when: 'Сбор данных', what: 'Раздел I. Работа медицинской организации', basis: 'Форма № 30' },
      { when: 'Сбор данных', what: 'Раздел II. Штаты медицинской организации', basis: 'Форма № 30' },
      { when: 'Сбор данных', what: 'Раздел III. Медицинская помощь в амбулаторных условиях', basis: 'Форма № 30' },
      { when: 'Сбор данных', what: 'Раздел IV. Медицинская помощь в стационарных условиях', basis: 'Форма № 30' },
      { when: 'Сбор данных', what: 'Раздел V. Работа лечебно-вспомогательных отделений (кабинетов)', basis: 'Форма № 30' },
      { when: 'Сбор данных', what: 'Раздел VI. Работа диагностических отделений (кабинетов)', basis: 'Форма № 30' },
      { when: 'Сбор данных', what: 'Раздел VII. Оснащённость компьютерным оборудованием', basis: 'Форма № 30' },
      { when: 'Сбор данных', what: 'Раздел VIII. Техническое состояние зданий', basis: 'Форма № 30' },
      { when: 'До сдачи', what: 'Сверить заполнение с указаниями и сдать адресату', basis: 'Указания по заполнению формы № 30' },
    ],
    sources: [
      { label: 'Приказ Росстата от 30.12.2025 № 768 (КонсультантПлюс)', url: 'https://www.consultant.ru/document/cons_doc_LAW_525178/' },
      { label: 'Бланк формы № 30 со сроками предоставления (КонсультантПлюс)', url: 'https://www.consultant.ru/document/cons_doc_LAW_525178/94faa3db9fab4c723b6dcf831e9cfbb87f61ad50/' },
    ],
    labels: { crumb: 'Форма № 30', download: 'Скачать чек-лист (Excel)', meta: 'Без регистрации. Для каждого пункта укажите ответственного и срок. Кому пригодится: ', items: 'Что сделать', when: 'Этап', what: 'Действие', basis: 'Основание', sources: 'Источники', checked: 'Проверено' },
  },
  {
    lang: 'ph',
    slug: 'philhealth-accreditation-2027',
    title: 'PhilHealth accreditation CY 2027: checklist ng ospital (Excel)',
    description: 'Pinalawig hanggang Enero 29, 2027 ang pag-file ng renewal ng accreditation. Checklist ng dokumento para sa ospital at infirmary, libre at walang rehistro.',
    deadline: 'Huling araw ng pag-file: Biyernes, Enero 29, 2027',
    lead: 'Listahan ng mga dokumento para sa renewal ng PhilHealth accreditation ng mga ospital at infirmary para sa CY 2027.',
    who: 'admin, billing, at medical records ng ospital',
    warning: 'Itinuturing na tuloy-tuloy ang accreditation ng mga nag-file mula Enero 1 hanggang 29, 2027 kung kumpleto ang dokumento at walang puwang sa bisa ng DOH LTO. Ang lampas dito ay ituturing na re-accreditation. Basahin ang mismong advisory bago mag-file.',
    checked: 'Disyembre 27, 2026',
    tasks: [
      { when: 'Ngayon', what: 'Kumpirmahin kung nakapag-file na ng renewal para sa CY 2027', basis: 'PA 2026-0070' },
      { when: 'Dokumento', what: 'Provider Data Record (PDR), kasama ang updated na contact details', basis: 'PA 2026-0065' },
      { when: 'Dokumento', what: 'Notarized na Performance Commitment (PC)', basis: 'PA 2026-0065' },
      { when: 'Bayad', what: 'Accreditation fee: L3 P10,000; L2 P8,000; L1 P5,000; infirmary P3,000', basis: 'PA 2026-0065' },
      { when: 'Dokumento', what: 'Updated na DOH/FDA license o certification', basis: 'PA 2026-0065' },
      { when: 'Dokumento', what: 'Updated na GIS kung korporasyon', basis: 'PA 2026-0065' },
      { when: 'Dokumento', what: 'Certificate of Good Standing mula sa PHA', basis: 'PA 2026-0065' },
      { when: 'Dokumento', what: 'MOA/MOU o kontratang may kaugnayan sa reimbursement ng claims (hal. hemodialysis, ARSP)', basis: 'PA 2026-0065' },
      { when: 'Kung angkop', what: 'Bagong designation letter kung nagbago ang Care Coordinator (ANC/PoPC)', basis: 'PA 2026-0065' },
      { when: 'Kung angkop', what: 'L1/infirmary na may diagnostic antenatal care: patunay ng training at ng FDA-licensed o registered na ultrasound', basis: 'PA 2026-0065' },
      { when: 'Kung angkop', what: 'Pribado at non-VAT: BIR COR at valid na sales invoice na nagpapakita ng non-VAT registration', basis: 'PA 2026-0065' },
      { when: 'Kung angkop', what: 'Notice of Auto-Credit Payment Scheme (ACPS) Compliance, tugma ang pangalan sa bank account', basis: 'PA 2026-0065' },
      { when: 'Suriin', what: 'May bisang accreditation ang medical director o chief of hospital sa panahong ina-apply', basis: 'PA 2026-0065' },
      { when: 'Hanggang Enero 31, 2027', what: 'Kung 2 o 3 taon ang accreditation at mapapaso ang DOH LTO sa dulo ng CY 2026: isumite ang updated na LTO', basis: 'PA 2026-0065' },
    ],
    sources: [
      { label: 'PhilHealth Advisory 2026-0065: renewal ng accreditation para sa CY 2027', url: 'https://www.philhealth.gov.ph/advisories/2026/PA2026-0065.pdf' },
      { label: 'PhilHealth Advisory 2026-0070: pinalawig na filing period', url: 'https://www.philhealth.gov.ph/advisories/2026/PA2026-0070.pdf' },
    ],
    labels: { crumb: 'PhilHealth 2027', download: 'I-download ang checklist (Excel)', meta: 'Libre at walang rehistro. Ilagay ang responsable at petsa sa bawat aytem. Para sa: ', items: 'Mga gagawin', when: 'Kailan / uri', what: 'Gagawin', basis: 'Batayan', sources: 'Pinagkunan', checked: 'Sinuri' },
  },
  {
    lang: 'tw',
    slug: 'controlled-drug-report',
    title: '管制藥品年度申報檢核表（Excel）｜每年一月辦理',
    description: '醫療機構、藥局每年一月要申報前一年管制藥品收支結存，沒有收支也要申報。依施行細則第27條整理的檢核表，免註冊下載。',
    deadline: '申報期間：2027 年 1 月（申報 2026 年度資料）',
    lead: '把年度申報要載明的項目分給藥劑部門與相關人員，逐項確認。',
    who: '管制藥品管理人、藥劑部、行政人員',
    warning: '全年沒有任何管制藥品收入、支出或結存，仍須申報。實際受理方式與截止日，請以主管機關當年度通知為準。',
    checked: '2026 年 12 月 27 日',
    tasks: [
      { when: '準備', what: '確認申報對象機關：所在地衛生主管機關與食品藥物管理署', basis: '施行細則第27條第1款' },
      { when: '準備', what: '全年無收入、支出或結存者，也要列入申報', basis: '施行細則第27條第1款' },
      { when: '基本資料', what: '名稱、管制藥品登記證字號、地址、電話、負責人、管制藥品管理人、申報日期及資料期間', basis: '施行細則第27條第3款第1目' },
      { when: '簽章', what: '加蓋印信戳記、負責人印章及管制藥品管理人簽章', basis: '施行細則第27條第3款第1目' },
      { when: '藥品資料', what: '依品項載明品名、管制藥品成分、含量、許可證字號、級別、最小單位及製造廠名稱', basis: '施行細則第27條第3款第2目' },
      { when: '數量', what: '上期結存數量', basis: '施行細則第27條第3款第3目' },
      { when: '數量', what: '本期收入及支出資料與簿冊登載相同（退藥、調劑、使用、研究、試驗得僅登載總數量）', basis: '施行細則第27條第3款第4目' },
      { when: '數量', what: '本期結存數量', basis: '施行細則第27條第3款第5目' },
      { when: '送出', what: '依主管機關公告的方式辦理（得以電子方式）', basis: '施行細則第27條' },
      { when: '提醒', what: '未依規定申報，處新臺幣3萬元以上15萬元以下罰鍰，管制藥品管理人亦同', basis: '管制藥品管理條例第40條' },
    ],
    sources: [
      { label: '管制藥品管理條例施行細則（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0030011' },
      { label: '管制藥品管理條例（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0030010' },
    ],
    labels: { crumb: '管制藥品年度申報', download: '下載檢核表（Excel）', meta: '免費、不需註冊。每個項目可填負責人與期限。適用：', items: '要做的事', when: '類別', what: '內容', basis: '依據', sources: '出處', checked: '確認日' },
  },
  {
    lang: 'en',
    slug: 'year-end-osha-hipaa',
    title: 'OSHA 300A and HIPAA breach log: year-end checklist (Excel)',
    description: 'Hospital dates for the 2026 records: post OSHA Form 300A by February 1, report small HIPAA breaches by March 1, submit to OSHA by March 2, 2027.',
    deadline: 'February 1, March 1 and March 2, 2027',
    lead: 'Three early-2027 duties about calendar year 2026. The work starts in January.',
    who: 'employee health, safety, privacy and HR staff',
    warning: 'This covers the federal rules cited only. State plans and state breach laws may set other or earlier duties.',
    checked: 'December 27, 2026',
    tasks: [
      { when: 'January', what: 'Review the OSHA 300 Log for 2026 and correct any deficiencies', basis: '29 CFR 1904.32(a)(1), (b)(1)' },
      { when: 'January', what: 'Total the columns and complete the annual summary, including average employees and total hours worked', basis: '29 CFR 1904.32(b)(2)' },
      { when: 'January', what: 'A company executive certifies the summary', basis: '29 CFR 1904.32(b)(3)–(4)' },
      { when: 'By February 1', what: 'Post the summary in each establishment and keep it posted until April 30', basis: '29 CFR 1904.32(b)(5)–(6)' },
      { when: 'January', what: 'Gather the log of breaches discovered in 2026 that involved fewer than 500 individuals', basis: '45 CFR 164.408(c)' },
      { when: 'By March 1', what: 'Notify the HHS Secretary of those breaches, in the manner HHS specifies (within 60 days after the year ends)', basis: '45 CFR 164.408(c)' },
      { when: 'January', what: 'Check which electronic submission group each establishment is in by size and industry (general medical and surgical hospitals, NAICS 6221, are listed in the appendices)', basis: '29 CFR 1904.41(a)–(b)' },
      { when: 'By March 2', what: 'Submit Form 300A data electronically to OSHA; listed establishments with 100 or more employees also submit Forms 300 and 301', basis: '29 CFR 1904.41(a), (c)' },
    ],
    sources: [
      { label: '29 CFR 1904.32, Annual summary (eCFR)', url: 'https://www.ecfr.gov/current/title-29/section-1904.32' },
      { label: '29 CFR 1904.41, Electronic submission (eCFR)', url: 'https://www.ecfr.gov/current/title-29/section-1904.41' },
      { label: '29 CFR Part 1904, Subpart E, including appendices (eCFR)', url: 'https://www.ecfr.gov/current/title-29/part-1904/subpart-E' },
      { label: '45 CFR 164.408, Notification to the Secretary (eCFR)', url: 'https://www.ecfr.gov/current/title-45/section-164.408' },
    ],
    labels: { crumb: 'Year-end OSHA and HIPAA', download: 'Download the checklist (Excel)', meta: 'Free, no sign-up. Add an owner and a date for each item. For: ', items: 'What to do', when: 'When', what: 'Task', basis: 'Basis', sources: 'Sources', checked: 'Checked' },
  },
];
