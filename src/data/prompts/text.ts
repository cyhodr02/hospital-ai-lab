// 프롬프트 모음 페이지의 12개 판 문구 (2026-12-29 오너 지시). 프롬프트는 같은 폴더의 {판}.json.
export type PromptLang = 'ko' | 'ja' | 'ru' | 'id' | 'tw' | 'en' | 'in' | 'sg' | 'ph' | 'ae' | 'ie' | 'fr';

export interface Prompt {
  title: string;
  /** 어떤 때 쓰는지 한두 문장 */
  when: string;
  /** 복사해서 쓰는 지시문. 채워 넣을 곳은 [대괄호] */
  prompt: string;
  /** 예상 결과 예시(가상의 내용) */
  result: string;
  /** 결과를 쓰기 전에 사람이 확인할 것 */
  check: string;
  /** 올린 날 */
  added: string;
}

export interface PromptsText {
  title: string;
  description: string;
  crumb: string;
  h1: string;
  intro: string;
  warn: string;
  prompt: string;
  result: string;
  resultNote: string;
  check: string;
  copy: string;
  copied: string;
  copyFail: string;
  added: string;
}

const EN_BASE = {
  crumb: 'Prompts',
  h1: 'Copy-and-paste AI prompts for hospital work',
  warn: 'Never paste patient names, record numbers or anything that could identify a person. Follow your organisation’s rules on which AI tools you may use.',
  prompt: 'Prompt',
  result: 'Sample result',
  resultNote: 'An invented example written by this site. Your tool will answer differently.',
  check: 'Check before you use it',
  copy: 'Copy prompt',
  copied: 'Copied',
  copyFail: 'Could not copy. Select the text and copy it yourself.',
  added: 'Added',
};
const en = (title: string, description: string, intro: string): PromptsText => ({ ...EN_BASE, title, description, intro });

export const PROMPTS_TEXT: Record<PromptLang, PromptsText> = {
  ko: {
    title: '복사해서 쓰는 병원 업무 AI 프롬프트 모음',
    description: '병원 행정·간호 업무에 바로 붙여 넣어 쓰는 AI 프롬프트를 예상 결과 예시와 함께 하루 한 개씩 더합니다.',
    crumb: '프롬프트 모음',
    h1: '복사해서 쓰는 AI 프롬프트',
    intro: '대괄호 [ ] 부분만 바꿔서 쓰세요. 하루에 한 개씩 더합니다.',
    warn: '환자 이름, 등록번호 등 사람을 알아볼 수 있는 정보는 넣지 마세요. 어떤 AI 도구를 써도 되는지는 병원 규정을 먼저 확인하세요.',
    prompt: '프롬프트',
    result: '예상 결과 예시',
    resultNote: '이 사이트가 만든 가상의 예시입니다. 실제 답은 도구마다 다릅니다.',
    check: '쓰기 전에 확인할 것',
    copy: '프롬프트 복사',
    copied: '복사했습니다',
    copyFail: '복사하지 못했습니다. 글을 직접 선택해 복사해 주세요.',
    added: '올린 날',
  },
  ja: {
    title: 'コピーして使える病院業務のAIプロンプト集',
    description: '病院の事務・看護の仕事にそのまま使えるAIプロンプトを、想定される出力例と一緒に毎日1つ追加します。',
    crumb: 'プロンプト集',
    h1: 'コピーして使えるAIプロンプト',
    intro: '［ ］の部分を書き換えて使ってください。毎日1つずつ追加します。',
    warn: '患者さんの氏名やIDなど、個人が分かる情報は入力しないでください。利用できるAIツールは院内の規程を確認してください。',
    prompt: 'プロンプト',
    result: '出力の例',
    resultNote: '当サイトが作成した架空の例です。実際の回答はツールによって異なります。',
    check: '使う前に確認すること',
    copy: 'プロンプトをコピー',
    copied: 'コピーしました',
    copyFail: 'コピーできませんでした。文章を選択してコピーしてください。',
    added: '追加日',
  },
  ru: {
    title: 'Готовые промпты для работы в больнице',
    description: 'Промпты для администраторов и медсестёр, которые можно скопировать и вставить, с примером ответа. Каждый день добавляется один.',
    crumb: 'Промпты',
    h1: 'Промпты для ИИ: скопируйте и используйте',
    intro: 'Замените текст в квадратных скобках [ ] на свой. Каждый день добавляется один новый промпт.',
    warn: 'Не вставляйте имена пациентов, номера карт и любые сведения, по которым можно узнать человека. Проверьте, какие ИИ-сервисы разрешены в вашей организации.',
    prompt: 'Промпт',
    result: 'Пример ответа',
    resultNote: 'Вымышленный пример, составленный этим сайтом. Ваш сервис ответит иначе.',
    check: 'Проверьте перед использованием',
    copy: 'Скопировать промпт',
    copied: 'Скопировано',
    copyFail: 'Не удалось скопировать. Выделите текст и скопируйте вручную.',
    added: 'Добавлено',
  },
  id: {
    title: 'Prompt AI siap salin untuk pekerjaan rumah sakit',
    description: 'Prompt AI untuk staf administrasi dan perawat yang tinggal disalin, dilengkapi contoh hasilnya. Satu prompt baru setiap hari.',
    crumb: 'Kumpulan prompt',
    h1: 'Prompt AI yang tinggal disalin',
    intro: 'Ganti bagian dalam kurung siku [ ] dengan data Anda. Satu prompt ditambahkan setiap hari.',
    warn: 'Jangan memasukkan nama pasien, nomor rekam medis, atau data lain yang dapat mengenali seseorang. Periksa dulu aturan rumah sakit tentang alat AI yang boleh dipakai.',
    prompt: 'Prompt',
    result: 'Contoh hasil',
    resultNote: 'Contoh rekaan yang dibuat situs ini. Jawaban alat Anda akan berbeda.',
    check: 'Periksa sebelum dipakai',
    copy: 'Salin prompt',
    copied: 'Tersalin',
    copyFail: 'Gagal menyalin. Pilih teksnya lalu salin sendiri.',
    added: 'Ditambahkan',
  },
  tw: {
    title: '複製就能用的醫院工作 AI 提示詞',
    description: '給醫院行政與護理人員、貼上就能用的 AI 提示詞，附上預期結果範例，每天新增一則。',
    crumb: '提示詞集',
    h1: '複製就能用的 AI 提示詞',
    intro: '把方括號 [ ] 裡的內容換成您的資料即可使用。每天新增一則。',
    warn: '請勿輸入病人姓名、病歷號碼或任何可辨識個人的資料。可使用哪些 AI 工具，請先確認院內規定。',
    prompt: '提示詞',
    result: '預期結果範例',
    resultNote: '本站自行編寫的虛構範例，實際回答會因工具而不同。',
    check: '使用前請確認',
    copy: '複製提示詞',
    copied: '已複製',
    copyFail: '無法複製，請選取文字後自行複製。',
    added: '加入日期',
  },
  en: en('AI prompts for hospital admin and nursing work', 'Copy-and-paste AI prompts for hospital administrators and nurses, each with a sample result. One new prompt every day.', 'Replace the parts in [square brackets] with your own details. One new prompt is added each day.'),
  in: en('Ready AI prompts for hospital teams in India', 'Copy-and-paste AI prompts for hospital administration and nursing in India, with sample results. A new prompt each day.', 'Replace the parts in [square brackets] with your own details. One new prompt is added each day.'),
  sg: en('AI prompts for Singapore hospital teams', 'Copy-and-paste AI prompts for hospital administrators and nurses in Singapore, with sample results. A new prompt each day.', 'Replace the parts in [square brackets] with your own details. One new prompt is added each day.'),
  ae: en('AI prompts for UAE hospital teams', 'Copy-and-paste AI prompts for hospital administrators and nurses in the UAE, with sample results. A new prompt each day.', 'Replace the parts in [square brackets] with your own details. One new prompt is added each day.'),
  ie: en('AI prompts for Irish hospital teams', 'Copy-and-paste AI prompts for hospital administrators and nurses in Ireland, with sample results. A new prompt each day.', 'Replace the parts in [square brackets] with your own details. One new prompt is added each day.'),
  ph: {
    title: 'Mga AI prompt para sa trabaho sa ospital',
    description: 'Mga AI prompt para sa admin at nurse ng ospital na kopyahin lang, may halimbawa ng resulta. May bagong prompt araw-araw.',
    crumb: 'Mga prompt',
    h1: 'Mga AI prompt na kopyahin lang',
    intro: 'Palitan ang nasa [bracket] ng sarili ninyong detalye. May isang bagong prompt na idinadagdag araw-araw.',
    warn: 'Huwag ilagay ang pangalan ng pasyente, record number o anumang makapagtutukoy sa isang tao. Alamin muna ang patakaran ng ospital tungkol sa mga AI tool na maaaring gamitin.',
    prompt: 'Prompt',
    result: 'Halimbawa ng resulta',
    resultNote: 'Kathang halimbawa na isinulat ng site na ito. Iba ang isasagot ng inyong tool.',
    check: 'Suriin bago gamitin',
    copy: 'Kopyahin ang prompt',
    copied: 'Nakopya',
    copyFail: 'Hindi nakopya. Piliin ang teksto at kopyahin nang mano-mano.',
    added: 'Idinagdag',
  },
  fr: {
    title: 'Prompts IA à copier pour le travail à l’hôpital',
    description: 'Des prompts à copier pour les équipes administratives et soignantes, avec un exemple de résultat. Un nouveau chaque jour.',
    crumb: 'Prompts',
    h1: 'Des prompts à copier-coller',
    intro: 'Remplacez les passages entre crochets [ ] par vos propres informations. Un nouveau prompt est ajouté chaque jour.',
    warn: 'N’indiquez jamais de nom de patient, de numéro de dossier ni d’information permettant d’identifier une personne. Vérifiez d’abord quels outils d’IA votre établissement autorise.',
    prompt: 'Prompt',
    result: 'Exemple de résultat',
    resultNote: 'Exemple fictif rédigé par ce site. La réponse de votre outil sera différente.',
    check: 'À vérifier avant usage',
    copy: 'Copier le prompt',
    copied: 'Copié',
    copyFail: 'La copie a échoué. Sélectionnez le texte et copiez-le.',
    added: 'Ajouté le',
  },
};
