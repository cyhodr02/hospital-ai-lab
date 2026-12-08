// 일본어·러시아어·인도네시아어·대만어판 연재 시리즈 정의 (2026-09-20 신설).
//
// 한국어판(src/data/series.ts)과 같은 구조다. 새 글을 쓰지 않고, 그 언어판에 이미
// 발행된 글만 읽는 순서대로 묶는다. 글 ID는 각 언어판 콘텐츠 폴더의 파일명(확장자 제외).
//
// ⚠️ 언어판 글은 번역이 아니라 독립 집필이라 언어 사이에 짝이 없다. 시리즈도 언어판마다
//    따로 정의하고, 서로 다른 언어판을 hreflang으로 잇지 않는다.
// ⚠️ 글이 3편 이상 모이는 주제만 시리즈로 만든다(2편짜리는 목록이 빈약해 보인다).
// ⚠️ 없는 글 ID를 적으면 빌드가 실패한다(src/utils/series.ts).
// ⚠️ 시리즈 소개문은 글 내용을 요약할 뿐, 글에 없는 사실을 새로 주장하지 않는다.
import type { SeriesDef } from './series';
import type { Loc } from '../utils/locale';

export const seriesLocales: Record<Exclude<Loc, 'ko'>, SeriesDef[]> = {
  en: [
    {
      slug: 'regulatory-status',
      title: 'FDA status and certification',
      description:
        'Is an AI product a medical device? What a PCCP means and what HTI-5 changes for EHR decision support.',
      checklist: { href: '/en/checklist/', label: 'AI adoption review checklist' },
      postIds: [
        '2026-11-06-fda-cds-guidance-vendor-questions',
        '2026-11-06-fda-pccp-ai-device-changes',
        '2026-11-06-hti-5-decision-support-rule',
      ],
    },
    {
      slug: 'data-and-security',
      title: 'Patient data and security',
      description:
        'The 60-day breach clock, what a BAA must say, and what applies while the Security Rule rewrite is a proposal.',
      checklist: { href: '/en/data-checklist/', label: 'Patient data protection checklist' },
      postIds: [
        '2026-11-06-hipaa-breach-60-day-clock-ai-vendors',
        '2026-11-06-business-associate-agreement-ai-vendor',
        '2026-11-06-hipaa-security-rule-proposal-status',
      ],
    },
  ],
  in: [
    {
      slug: 'device-status',
      title: 'CDSCO status and software as a device',
      description:
        'Is AI software a medical device under the Medical Devices Rules? Which hospital systems are not, and what a vendor should tell you about model updates.',
      checklist: { href: '/in/checklist/', label: 'AI adoption review checklist' },
      postIds: [
        '2026-11-07-is-your-hospital-ai-a-medical-device-cdsco',
        '2026-11-07-hospital-information-systems-not-medical-devices-cdsco',
        '2026-11-07-ai-model-updates-algorithm-change-protocol-cdsco',
      ],
    },
    {
      slug: 'data-and-ethics',
      title: 'Patient data and ethics',
      description:
        'What the DPDP Act asks before a patient consents, why the hospital stays responsible for an AI vendor, and what ICMR’s AI principles mean in a proposal.',
      checklist: { href: '/in/data-checklist/', label: 'Patient data protection checklist' },
      postIds: [
        '2026-11-07-dpdp-act-consent-notice-hospital',
        '2026-11-07-dpdp-act-ai-vendor-processes-patient-data',
        '2026-11-07-icmr-ai-guidelines-ten-principles-for-administrators',
      ],
    },
  ],
  ja: [
    {
      slug: 'ai-devices-and-rules',
      title: 'AI医療機器と制度',
      description:
        'AI医療機器を院内に入れる前に、事務部門が押さえておきたい制度の話をまとめました。学習し続けるAIの変更計画、AIの結果と医師法の関係、プログラム医療機器の報酬、サイバーセキュリティの基準を読む順に並べています。',
      checklist: { href: '/ja/checklist/', label: 'AI導入の点検表' },
      postIds: [
        '2026-08-20-samd-idaten-review-body-reform',
        '2026-08-31-ai-shindan-ishiho-17jo-tsuchi',
        '2026-09-03-program-iryokiki-shido-kanri-ryo',
        '2026-09-18-samd-kihon-yoken-cybersecurity',
        '2026-09-17-healthcare-ax-dx-suishin-honbu-byoin-imi',
      ],
    },
    {
      slug: 'medical-data-security',
      title: '医療情報の取り扱いと安全管理',
      description:
        '院内のデータをAIやクラウドで扱うときの確認点をまとめました。仮名加工情報と匿名加工情報の違い、次世代医療基盤法の本人通知、安全管理ガイドライン、厚生労働省の注意喚起を取り上げます。',
      postIds: [
        '2026-08-29-kameikako-tokumeikako-joho',
        '2026-08-28-jisedai-iryo-kiban-ho-honnin-tsuchi',
        '2026-08-30-anzen-kanri-guideline-gaibu-itaku-ai',
        '2026-08-24-koseino-ai-cybersecurity-tsuchi',
      ],
    },
    {
      slug: 'subsidies-and-fees',
      title: '補助金・診療報酬のお知らせ',
      description:
        '医療機関が申請できる補助金や、診療報酬の改定に関するお知らせをまとめました。締切のある記事は、公開時点の情報です。申請の前に、必ず公式の公募要領で最新の内容を確認してください。',
      postIds: [
        '2026-08-26-ishiji-jimu-hojo-kasan-seiseiai',
        '2026-08-27-tokyo-ai-katsuyo-hojokin',
        '2026-09-12-ai-katsuyo-sokushin-jigyo-shime-9-30',
        '2026-09-05-cybersecurity-hojokin-shime-9-11',
        '2026-09-15-emr-donyu-consultant-hojokin',
        '2026-09-20-tokyo-iryo-dx-jinzai-ikusei-hojokin',
      ],
    },
  ],

  ru: [
    {
      slug: 'regulation-and-registration',
      title: 'Регулирование и регистрация ИИ',
      description:
        'Как проверить, зарегистрирован ли ИИ-инструмент, что меняет закон об ИИ, как устроены испытания и оценка медицинского ИИ. Статьи расположены в порядке, удобном для чтения.',
      checklist: { href: '/ru/checklist/', label: 'Чек-лист оценки ИИ-решения' },
      postIds: [
        '2026-08-13-registraciya-ii-medizdelie-postanovlenie-1684',
        '2026-08-13-zakon-ob-ii-gost-r-72484',
        '2026-08-28-gost-r-59921-ispytaniya-medicinskogo-ii',
        '2026-09-13-pyatietapnaya-sistema-proverki-ii',
        '2026-09-05-niiozmm-otsenka-ii-realnoy-praktiki',
      ],
    },
    {
      slug: 'data-and-security',
      title: 'Данные и безопасность',
      description:
        'Персональные данные пациентов, критическая информационная инфраструктура, обезличивание данных и новые риски при работе с ИИ-сервисами: что стоит проверить административному персоналу.',
      postIds: [
        '2026-08-13-152-fz-lokalizaciya-dannykh-ii',
        '2026-08-21-fstek-prikaz-117-gosudarstvennye-uchrezhdeniya',
        '2026-08-31-medicinskie-sistemy-ii-rezhim-kii-187-fz',
        '2026-09-12-prikaz-140-obezlichivanie-dannykh-dlya-ii',
        '2026-09-17-hakery-podmenyayut-user-agent-ii-servisov',
        '2026-09-20-prava-ii-agenta-zapret-modeli-nedostatochen',
      ],
    },
    {
      slug: 'ai-in-russian-practice',
      title: 'ИИ в российской практике',
      description:
        'Что происходит с ИИ в российском здравоохранении: платформа «Здоровье», ИИ в ЕГИСЗ, протоколы приёма в московских поликлиниках, тарифы и государственные закупки. Каждая статья опирается на открытые источники.',
      postIds: [
        '2026-08-27-natsionalnaya-tsifrovaya-platforma-zdorove-ii',
        '2026-08-29-egisz-ai-consultant-pilot',
        '2026-09-10-ii-pomoshnik-protokoly-priema-moskva',
        '2026-08-24-ffoms-ii-luchevaya-diagnostika-nagruzka-rentgenologov',
        '2026-09-18-moskva-tarify-ii-analiz-snimkov',
        '2026-08-23-gosudarstvennye-investicii-infrastruktura-ii-zdravoohranenie',
      ],
    },
  ],

  id: [
    {
      slug: 'satusehat-and-rme',
      title: 'SATUSEHAT dan Rekam Medis Elektronik',
      description:
        'Apa yang berubah bagi fasilitas kesehatan setelah RME diwajibkan dan SATUSEHAT berjalan: klaim JKN, akses data pasien, dan akses saat darurat. Disusun menurut urutan baca yang disarankan.',
      checklist: { href: '/id/checklist/', label: 'Daftar periksa penilaian AI' },
      postIds: [
        '2026-09-06-seb-rme-satusehat-klaim-jkn',
        '2026-09-12-uu-pdp-keamanan-akses-rme-wajib',
        '2026-09-13-satusehat-rme-akses-darurat',
      ],
    },
    {
      slug: 'assessing-ai-and-technology',
      title: 'Menilai AI dan teknologi untuk rumah sakit',
      description:
        'Hal yang perlu dicek sebelum rumah sakit menerima tawaran AI atau kerja sama teknologi: kesiapan skrining, kerja sama yang cakupannya luas, dampak AI di sisi klaim, risiko privasi saat staf memakai AI, dan status kebijakan AI nasional.',
      postIds: [
        '2026-09-10-skrining-tbc-ai-rontgen-tindak-lanjut',
        '2026-09-15-mou-persi-indosat-menilai-tawaran-teknologi',
        '2026-09-17-bpjs-ai-deteksi-fraud-jkn-efek-rs',
        '2026-09-18-risiko-foto-ai-data-pribadi-spesifik',
        '2026-09-20-perpres-peta-jalan-ai-belum-terbit-rumah-sakit',
      ],
    },
  ],

  tw: [
    {
      slug: 'ai-device-regulation',
      title: 'AI 與醫療器材法規',
      description:
        '廠商說「只是軟體」時該怎麼查、AI 醫療器材的查驗登記與風險分級、衛福部的生成式 AI 指引與施行細則預告，以及美國 FDA 的討論文件。依建議的閱讀順序排列。',
      checklist: { href: '/tw/checklist/', label: 'AI 導入評估檢核表' },
      postIds: [
        '2026-09-06-ai-gongju-shifou-yiliao-qicai',
        '2026-09-10-ai-yiliao-qicai-chayan-dengji-fengxian-fenji',
        '2026-09-07-weishengfuli-bu-shengchengshi-ai-zhiyin',
        '2026-09-13-lifayuan-houshenghui-ai-yiliao-xize',
        '2026-09-09-meiguo-fda-shengchengshi-ai-yiliao-qicai-taolun',
      ],
    },
    {
      slug: 'patient-records-and-data',
      title: '病歷與病人資料',
      description:
        '把病人資料交給 AI 廠商前該先確認什麼、電子病歷的六種機制、AI 病歷摘要容易漏掉的細節、醫院內部的「影子 AI」風險，以及衛福部推動的 FHIR 資料交換。',
      postIds: [
        '2026-09-06-bingren-ziliao-ge-zi-fa-di-liu-tiao',
        '2026-09-06-dianzi-binli-liu-zhong-jizhi',
        '2026-09-12-ai-bingli-zhaiyao-chang-loudiao-de-feiyuyan-xijie',
        '2026-09-15-yiyuan-yingzi-ai-fengxian',
        '2026-09-17-weifubu-fhir-ziliao-jiaohuan-shenbing-ai',
      ],
    },
    {
      slug: 'before-procurement',
      title: '採購與合作前的評估',
      description:
        '院方在採購 AI 產品或與廠商合作之前，行政端可以先確認的事：產品是否屬於醫療器材、採購前的評估重點，以及遠距醫療合作要先看懂的辦法。',
      postIds: [
        '2026-09-06-ai-gongju-shifou-yiliao-qicai',
        '2026-09-18-huashuo-xhis-maestro-yiyuan-caigou',
        '2026-09-20-tongxun-zhencha-zhiliao-banfa-xingzheng-queren',
      ],
    },
  ],
  ph: [
    {
      slug: 'device-status',
      title: 'Katayuan ng device at health information system',
      description:
        'Medical device ba ang AI software ayon sa FDA Act? Ano ang itatanong sa vendor tungkol sa lisensya, at paano kumakabit ang AI sa health information system ng UHC Act.',
      checklist: { href: '/ph/documents-checklist/', label: 'Checklist: katayuan ng device at AI vendor' },
      postIds: [
        '2026-11-14-ai-software-medical-device-ba-fda-act-pilipinas',
        '2026-11-14-fda-license-to-operate-vendor-ai-ospital',
        '2026-11-14-uhc-act-section-36-ehr-ai-ospital',
      ],
    },
    {
      slug: 'data-and-governance',
      title: 'Datos ng pasyente at pamamahala ng AI',
      description:
        'Ano ang sinasabi ng Data Privacy Act tungkol sa datos pangkalusugan, sa vendor at sa breach; at ano ang ibig sabihin ng ASEAN Guide sa AI governance para sa ospital.',
      checklist: { href: '/ph/data-checklist/', label: 'Checklist sa proteksyon ng datos ng pasyente' },
      postIds: [
        '2026-11-14-data-privacy-act-datos-pasyente-ai-ospital',
        '2026-11-14-ai-vendor-pananagutan-data-breach-sec-20-21',
        '2026-11-14-asean-guide-ai-governance-ospital-pitong-prinsipyo',
        '2026-11-14-karapatan-ng-pasyente-sec-16-data-privacy-act-ai',
        '2026-11-14-seguridad-ng-datos-sec-20-checklist-it-ospital',
        '2026-11-14-generative-ai-datos-pasyente-tatlong-tanong-bago-magpaste',
        '2026-11-14-automation-bias-human-in-the-loop-asean-ospital',
      ],
    },
  ],
  sg: [
    {
      slug: 'device-status',
      title: 'HSA status and software as a device',
      description:
        'Is AI software a medical device under HSA’s guidelines? Which class, and what a vendor must do when it updates a registered model.',
      checklist: { href: '/sg/documents-checklist/', label: 'Checklist: device status and AI vendors' },
      postIds: [
        '2026-11-14-is-hospital-ai-a-medical-device-singapore-hsa',
        '2026-11-14-ai-model-updates-hsa-change-notification-singapore',
        '2026-11-14-machine-learning-medical-device-what-hsa-expects-vendor',
      ],
    },
    {
      slug: 'governance-and-data',
      title: 'AI governance and patient data',
      description:
        'What the Ministry of Health’s AIHGle 2.0 asks a hospital to set up before AI goes live, and the PDPC clocks that apply when a vendor has a data incident.',
      checklist: { href: '/sg/data-checklist/', label: 'Patient data checklist' },
      postIds: [
        '2026-11-14-aihgle-2-hospital-ai-governance-before-go-live',
        '2026-11-14-ai-vendor-data-breach-pdpc-30-day-3-day-clocks',
        '2026-11-14-generative-ai-hospital-singapore-aihgle-risks-redlines',
      ],
    },
  ],
  ae: [
    {
      slug: 'ai-policy-and-risk',
      title: 'AI policies and risk tiers',
      description:
        'What Abu Dhabi’s Department of Health and the Dubai Health Authority ask of a hospital that uses AI: the principles, what a vendor must disclose and who validates it, and the four risk tiers in the DoH digital products standard.',
      checklist: { href: '/ae/documents-checklist/', label: 'Checklist: AI vendors and documents' },
      postIds: [
        '2026-11-15-abu-dhabi-doh-ai-policy-six-principles-hospital-checklist',
        '2026-11-15-dubai-dha-ai-policy-vendor-disclosure-independent-validation',
        '2026-11-15-doh-digital-products-standard-four-risk-tiers-hospital-ai',
      ],
    },
    {
      slug: 'data-devices-incidents',
      title: 'Health data, devices and incidents',
      description:
        'Where health data may be stored and processed, when patient data may be reused for analytics, and the reporting clocks for device incidents, cyber incidents and data breaches in Abu Dhabi.',
      checklist: { href: '/ae/data-checklist/', label: 'Patient data checklist' },
      postIds: [
        '2026-11-15-uae-health-data-stay-in-country-doh-data-access-standard-ai-cloud',
        '2026-11-15-doh-analytics-standard-secondary-use-patient-data-ai-consent',
        '2026-11-15-medical-device-software-incident-5-15-90-day-clock-abu-dhabi',
        '2026-11-15-doh-medical-device-cybersecurity-guideline-ai-vendor-questions',
        '2026-11-15-malaffi-health-information-exchange-consent-60-day-breach-notice',
      ],
    },
  ],
  ie: [
    {
      slug: 'ai-governance-and-rules',
      title: 'AI governance and the rules that apply',
      description:
        'What HIQA’s national guidance and the AI for Care strategy ask of a hospital, what the EU AI Act asks of a deployer, and why AI literacy is a legal duty as well as good practice.',
      checklist: { href: '/ie/documents-checklist/', label: 'Checklist: AI vendors and documents' },
      postIds: [
        '2026-11-15-hiqa-national-ai-guidance-hospital-governance-checklist',
        '2026-11-15-ai-for-care-strategy-six-principles-hospital-leaders',
        '2026-11-15-eu-ai-act-hospital-deployer-duties-article-26',
        '2026-11-15-eu-ai-act-ai-literacy-article-4-hospital-staff-training',
      ],
    },
    {
      slug: 'data-devices-incidents',
      title: 'Patient data, devices and incidents',
      description:
        'When an impact assessment is needed, what the Data Protection Commission asks about AI products, whether software is a medical device, and how to report device faults and updates to HPRA.',
      checklist: { href: '/ie/data-checklist/', label: 'Patient data checklist' },
      postIds: [
        '2026-11-15-gdpr-impact-assessment-ai-tool-patient-data',
        '2026-11-15-dpc-ai-llm-guidance-questions-before-using-ai-product',
        '2026-11-15-is-hospital-ai-software-a-medical-device-mdr-rule-11-hpra',
        '2026-11-15-hpra-device-incident-reporting-software-update-field-safety-notice',
      ],
    },
  ],
  fr: [
    {
      slug: 'gouvernance-et-regles',
      title: 'Gouvernance de l’IA et règles applicables',
      description:
        'Ce que le guide HAS-CNIL attend d’un hôpital, ce que le règlement européen sur l’IA demande à un déployeur, et pourquoi la maîtrise de l’IA est une obligation autant qu’une bonne pratique.',
      checklist: { href: '/fr/documents-checklist/', label: 'Checklist : fournisseurs d’IA et documents' },
      postIds: [
        '2026-11-15-guide-has-cnil-ia-soins-gouvernance-hopital-projet',
        '2026-11-15-guide-has-cnil-information-patients-consentement-ia',
        '2026-11-15-reglement-europeen-ia-hopital-deployeur-article-26',
        '2026-11-15-reglement-europeen-ia-maitrise-ia-article-4-formation-personnel',
      ],
    },
    {
      slug: 'donnees-dispositifs-incidents',
      title: 'Données de patients, dispositifs et incidents',
      description:
        'Ce que la CNIL demande pour développer ou évaluer une IA de santé, quand une analyse d’impact s’impose, si un logiciel est un dispositif médical, et comment signaler un incident.',
      checklist: { href: '/fr/data-checklist/', label: 'Checklist : données de patients' },
      postIds: [
        '2026-11-15-cnil-ia-sante-formalites-entrepot-donnees-developpement',
        '2026-11-15-rgpd-aipd-outil-ia-donnees-patients-72-heures',
        '2026-11-15-logiciel-ia-dispositif-medical-rdm-regle-11',
        '2026-11-15-incident-dispositif-medical-ia-declarer-materiovigilance',
      ],
    },
  ],
};
