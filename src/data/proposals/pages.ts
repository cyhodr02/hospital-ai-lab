// /{언어}/proposals/ 안내 페이지 문구(2026-12-18). 한국어 원본은 src/pages/proposals/index.astro와 같은 문장이다.
// 답은 인포그래픽에 있는 내용만 적는다. 곧은 따옴표(" ')는 쓰지 않는다(JSON-LD에 그대로 들어간다).
export type ProposalsText = {
  title: string; description: string; crumb: string; h1: string; intro: string;
  itemTitle: string; summary: string; view: string; faqTitle: string;
  faq: [string, string][]; toolsBefore: string; toolsLink: string; toolsAfter: string; note: string;
};

const en: ProposalsText = {
  title: 'Hospital new business proposals: burnout recovery checkup',
  description: 'A new business proposal for health screening centers to consider. A burnout recovery checkup, a phone-free one-day program, and an offline lounge after the checkup, summarized as an infographic.',
  crumb: 'New business proposals',
  h1: 'New business proposals',
  intro: 'CAi, Ph.D. in Economics, shares new business ideas worth a hospital’s consideration as infographics.',
  itemTitle: 'Burnout Recovery Checkup + Phone-Free Day Program',
  summary: 'A B2B health-checkup business proposal for employees under heavier workloads from AI efficiency: a burnout recovery checkup, a phone-free recovery day, and an offline lounge after the checkup.',
  view: 'View the infographic →',
  faqTitle: 'Frequently asked questions',
  faq: [
    ['What is the burnout recovery checkup idea?', 'It is a B2B checkup product proposal: a burnout recovery checkup in the morning, a phone-free recovery program in the afternoon, and a re-measurement four weeks later.'],
    ['How does the phone-free one-day program work?', 'Participants hand in their phones at lunchtime, go through a forest walk, breathing and relaxation training, and an offline lounge in the screening center lobby, and get their phones back at 18:30.'],
    ['Do companies receive individual checkup results?', 'No. The proposal provides no individual results; companies receive only statistics for all participants and the change after four weeks.'],
    ['Can I sign up for this now?', 'No. It is a concept at the proposal stage, not a product currently in operation.'],
  ],
  toolsBefore: 'To find AI tools for hospital work, try the ', toolsLink: 'AI tool search', toolsAfter: '.',
  note: 'The proposals are concepts at the proposal stage and are not products currently in operation. The intellectual property rights to their structure, content, and expression belong to the author.',
};

const ja: ProposalsText = {
  title: '病院の新規事業の企画案：バーンアウト回復健診・デジタルデトックス',
  description: '健診センターで検討したい新規事業の企画案。バーンアウト回復健診、スマホなしの1日プログラム、健診後のオフラインラウンジをインフォグラフィックでまとめました。',
  crumb: '新規事業の企画案',
  h1: '新規事業の企画案',
  intro: '経済学博士(Ph.D.) CAiが、病院で検討してみる価値のある新規事業の構想をインフォグラフィックで共有します。',
  itemTitle: 'バーンアウト回復健診 + スマホなし1日プログラム',
  summary: 'AIによる効率化で業務の負荷が高まった会社員に向けて、バーンアウト回復健診、スマホなしの1日回復プログラム、健診後のオフラインラウンジを組み合わせた、B2Bの健診新規事業の企画案です。',
  view: 'インフォグラフィックを見る →',
  faqTitle: 'よくある質問',
  faq: [
    ['バーンアウト回復健診とは、どのような構想ですか？', '午前にバーンアウト回復健診を行い、午後にスマホなしの回復プログラムを行ったあと、4週間後にもう一度測る、B2B健診商品の企画案です。'],
    ['スマホなし1日プログラムはどのように進みますか？', '昼にスマホを預け、森の散歩、呼吸・リラックス訓練、健診センターのロビーでのオフラインラウンジを経て、18時30分に返却を受ける日程です。'],
    ['企業には個人の健診結果が渡りますか？', 'いいえ。企画案では個人の結果は提供せず、参加者全体の統計と4週間後の変化だけをお渡しする方式です。'],
    ['今すぐ申し込める商品ですか？', 'いいえ。提案段階の構想であり、実際に運営している商品ではありません。'],
  ],
  toolsBefore: '病院業務で使うAIツールを探すなら、', toolsLink: 'AIツール検索', toolsAfter: 'をお使いください。',
  note: '企画案は提案段階の構想であり、実際に運営している商品ではありません。構成・内容・表現に関する知的財産権は作成者に帰属します。',
};

const ru: ProposalsText = {
  title: 'Новые направления для больниц: обследование от выгорания',
  description: 'Проект нового направления для центров обследований. Обследование для восстановления от выгорания, день без телефона и офлайн-лаунж после обследования — в виде инфографики.',
  crumb: 'Проекты новых направлений',
  h1: 'Проекты новых направлений',
  intro: 'Доктор экономических наук (Ph.D.) CAi делится в виде инфографики идеями новых направлений, которые стоит рассмотреть больнице.',
  itemTitle: 'Обследование для восстановления от выгорания + день без телефона',
  summary: 'Проект нового B2B-направления для медицинских центров: обследование для восстановления от выгорания, день восстановления без телефона и офлайн-лаунж после обследования — для сотрудников, у которых выросла нагрузка из-за эффективности от ИИ.',
  view: 'Смотреть инфографику →',
  faqTitle: 'Частые вопросы',
  faq: [
    ['Что представляет собой обследование для восстановления от выгорания?', 'Это проект B2B-продукта обследования: утром — обследование для восстановления от выгорания, днём — программа восстановления без телефона, через 4 недели — повторное измерение.'],
    ['Как проходит однодневная программа без телефона?', 'В обед телефон сдают, затем прогулка по лесу, тренировка дыхания и расслабления и офлайн-лаунж в холле центра обследований; телефон возвращают в 18:30.'],
    ['Получает ли компания индивидуальные результаты обследования?', 'Нет. Проект не предусматривает индивидуальных результатов: компании предоставляется только статистика по всем участникам и изменения через 4 недели.'],
    ['Можно ли записаться уже сейчас?', 'Нет. Это идея на стадии предложения, а не продукт, который уже работает.'],
  ],
  toolsBefore: 'Если ищете ИИ-инструменты для работы в больнице, воспользуйтесь ', toolsLink: 'поиском ИИ-инструментов', toolsAfter: '.',
  note: 'Проекты — это идеи на стадии предложения, а не действующие продукты. Права интеллектуальной собственности на их структуру, содержание и формулировки принадлежат автору.',
};

const id: ProposalsText = {
  title: 'Usulan bisnis baru RS: pemeriksaan pemulihan burnout',
  description: 'Usulan bisnis baru untuk dikaji pusat pemeriksaan kesehatan. Pemeriksaan pemulihan burnout, program sehari tanpa ponsel, dan lounge offline setelah pemeriksaan, dirangkum dalam infografik.',
  crumb: 'Usulan bisnis baru',
  h1: 'Usulan bisnis baru',
  intro: 'CAi, Doktor Ekonomi (Ph.D.), membagikan gagasan bisnis baru yang layak dikaji rumah sakit dalam bentuk infografik.',
  itemTitle: 'Pemeriksaan Pemulihan Burnout + Program Sehari Tanpa Ponsel',
  summary: 'Usulan bisnis baru pemeriksaan kesehatan B2B untuk karyawan yang beban kerjanya meningkat karena efisiensi AI: pemeriksaan pemulihan burnout, program pemulihan sehari tanpa ponsel, dan lounge offline setelah pemeriksaan.',
  view: 'Lihat infografik →',
  faqTitle: 'Pertanyaan yang sering diajukan',
  faq: [
    ['Apa gagasan pemeriksaan pemulihan burnout itu?', 'Ini usulan produk pemeriksaan B2B: pemeriksaan pemulihan burnout di pagi hari, program pemulihan tanpa ponsel di siang hari, lalu pengukuran ulang setelah 4 minggu.'],
    ['Bagaimana program sehari tanpa ponsel berjalan?', 'Peserta menitipkan ponsel saat makan siang, lalu menjalani jalan di hutan, latihan pernapasan dan relaksasi, serta lounge offline di lobi pusat pemeriksaan, dan menerima kembali ponselnya pukul 18.30.'],
    ['Apakah perusahaan menerima hasil pemeriksaan individu?', 'Tidak. Usulan ini tidak memberikan hasil individu; perusahaan hanya menerima statistik seluruh peserta dan perubahan setelah 4 minggu.'],
    ['Apakah produk ini bisa didaftar sekarang?', 'Tidak. Ini gagasan pada tahap usulan, bukan produk yang sedang beroperasi.'],
  ],
  toolsBefore: 'Jika mencari alat AI untuk pekerjaan rumah sakit, gunakan ', toolsLink: 'pencarian alat AI', toolsAfter: '.',
  note: 'Usulan ini adalah gagasan pada tahap usulan dan bukan produk yang sedang beroperasi. Hak kekayaan intelektual atas susunan, isi, dan ungkapannya ada pada penulis.',
};

const tw: ProposalsText = {
  title: '醫院新事業企劃案：倦怠恢復健檢・數位排毒',
  description: '供健檢中心評估的新事業企劃案。以資訊圖表整理倦怠恢復健檢、無手機一日方案，以及健檢後的離線交流空間。',
  crumb: '新事業企劃案',
  h1: '新事業企劃案',
  intro: '經濟學博士(Ph.D.) CAi 以資訊圖表分享醫院值得評估的新事業構想。',
  itemTitle: '倦怠恢復健檢 + 無手機一日方案',
  summary: '為因 AI 提升效率而工作強度增加的上班族，結合倦怠恢復健檢、無手機的一日恢復方案，以及健檢後的離線交流空間，提出的 B2B 健檢新事業企劃案。',
  view: '查看資訊圖表 →',
  faqTitle: '常見問題',
  faq: [
    ['倦怠恢復健檢是什麼樣的構想？', '這是一項 B2B 健檢產品企劃案：上午做倦怠恢復健檢，下午進行無手機恢復方案，4 週後再測量一次。'],
    ['無手機一日方案如何進行？', '中午先把手機交出保管，接著森林步道健走、呼吸與放鬆訓練，以及健檢中心大廳的離線交流空間，於 18 時 30 分領回手機。'],
    ['企業會收到個人的健檢結果嗎？', '不會。企劃案不提供個人結果，只提供全體參與者的統計與 4 週後的變化。'],
    ['現在可以報名嗎？', '不行。這是提案階段的構想，並非實際營運中的產品。'],
  ],
  toolsBefore: '如果想找醫院業務可用的 AI 工具，請使用', toolsLink: 'AI 工具搜尋', toolsAfter: '。',
  note: '企劃案為提案階段的構想，並非實際營運中的產品。其架構、內容與表達之智慧財產權屬於作者。',
};

const fr: ProposalsText = {
  title: 'Nouvelles activités hospitalières : bilan anti-burn-out',
  description: 'Une proposition de nouvelle activité à étudier par les centres de bilans de santé. Un bilan de récupération du burn-out, une journée sans téléphone et un salon hors ligne après le bilan, présentés en infographie.',
  crumb: 'Propositions de nouvelles activités',
  h1: 'Propositions de nouvelles activités',
  intro: 'CAi, docteur en économie (Ph.D.), partage sous forme d’infographies des idées de nouvelles activités qu’un hôpital peut étudier.',
  itemTitle: 'Bilan de récupération du burn-out + journée sans téléphone',
  summary: 'Une proposition de nouvelle activité de bilans de santé B2B pour les salariés dont la charge de travail a augmenté avec les gains d’efficacité de l’IA : un bilan de récupération du burn-out, une journée de récupération sans téléphone et un salon hors ligne après le bilan.',
  view: 'Voir l’infographie →',
  faqTitle: 'Questions fréquentes',
  faq: [
    ['En quoi consiste le bilan de récupération du burn-out ?', 'C’est une proposition de produit de bilan B2B : un bilan de récupération du burn-out le matin, un programme de récupération sans téléphone l’après-midi, puis une nouvelle mesure quatre semaines plus tard.'],
    ['Comment se déroule la journée sans téléphone ?', 'Les participants confient leur téléphone à midi, puis font une marche en forêt, un entraînement à la respiration et à la relaxation et passent au salon hors ligne dans le hall du centre de bilans, avant de récupérer leur téléphone à 18 h 30.'],
    ['L’entreprise reçoit-elle les résultats individuels des bilans ?', 'Non. La proposition ne fournit aucun résultat individuel ; l’entreprise reçoit seulement les statistiques de l’ensemble des participants et l’évolution après quatre semaines.'],
    ['Peut-on s’inscrire dès maintenant ?', 'Non. C’est une idée au stade de proposition, et non un produit actuellement en service.'],
  ],
  toolsBefore: 'Pour trouver des outils d’IA utiles au travail hospitalier, essayez la ', toolsLink: 'recherche d’outils IA', toolsAfter: '.',
  note: 'Les propositions sont des idées au stade de proposition et non des produits actuellement en service. Les droits de propriété intellectuelle sur leur structure, leur contenu et leur formulation appartiennent à l’auteur.',
};

const ph: ProposalsText = {
  title: 'Bagong negosyo ng ospital: burnout recovery checkup',
  description: 'Panukalang bagong negosyo na maaaring pag-aralan ng mga health screening center. Burnout recovery checkup, isang araw na program na walang telepono, at offline lounge pagkatapos ng checkup, na nakabuod sa infographic.',
  crumb: 'Mga panukalang bagong negosyo',
  h1: 'Mga panukalang bagong negosyo',
  intro: 'Ibinabahagi ni CAi, Doktor sa Ekonomiks (Ph.D.), bilang mga infographic ang mga ideya sa bagong negosyo na may saysay pag-aralan ng ospital.',
  itemTitle: 'Burnout Recovery Checkup + Isang Araw na Walang Telepono',
  summary: 'Isang panukalang B2B na bagong negosyo sa health checkup para sa mga empleyadong mas bumigat ang trabaho dahil sa kahusayang dulot ng AI: burnout recovery checkup, isang araw na recovery program na walang telepono, at offline lounge pagkatapos ng checkup.',
  view: 'Tingnan ang infographic →',
  faqTitle: 'Mga madalas itanong',
  faq: [
    ['Ano ang ideya ng burnout recovery checkup?', 'Isa itong panukalang B2B checkup product: burnout recovery checkup sa umaga, recovery program na walang telepono sa hapon, at muling pagsukat pagkalipas ng 4 na linggo.'],
    ['Paano ang takbo ng isang araw na program na walang telepono?', 'Iniiwan ng mga kalahok ang kanilang telepono sa tanghali, at dadaan sa paglalakad sa gubat, pagsasanay sa paghinga at relaxation, at offline lounge sa lobby ng screening center, at maibabalik ang telepono ng 18:30.'],
    ['Nakakatanggap ba ang kumpanya ng indibidwal na resulta ng checkup?', 'Hindi. Walang indibidwal na resultang ibinibigay ang panukala; estadistika lang ng lahat ng kalahok at ang pagbabago pagkalipas ng 4 na linggo ang tinatanggap ng kumpanya.'],
    ['Puwede na bang mag-sign up ngayon?', 'Hindi. Isa itong ideya sa yugto ng panukala, hindi produktong kasalukuyang tumatakbo.'],
  ],
  toolsBefore: 'Kung naghahanap ka ng mga AI tool para sa trabaho sa ospital, gamitin ang ', toolsLink: 'paghahanap ng AI tool', toolsAfter: '.',
  note: 'Ang mga panukala ay mga ideya sa yugto ng panukala at hindi mga produktong kasalukuyang tumatakbo. Ang karapatan sa intellectual property sa istruktura, nilalaman, at pananalita ng mga ito ay pag-aari ng may-akda.',
};

export const PROPOSALS_TEXT: Record<string, ProposalsText> = { en, in: en, sg: en, ae: en, ie: en, ja, ru, id, tw, fr, ph };
