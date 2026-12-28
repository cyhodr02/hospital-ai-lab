// 문해력 추천도서 페이지의 12개 판 문구 (2026-12-27 오너 지시). 책 목록은 같은 폴더의 {판}.json.
export type BookLang = 'ko' | 'ja' | 'ru' | 'id' | 'tw' | 'en' | 'in' | 'sg' | 'ph' | 'ae' | 'ie' | 'fr';

export interface Book {
  isbn: string;
  title: string;
  author: string;
  publisher: string;
  /** 확인처에 적힌 그 판의 출간연도 */
  year: string;
  topic: 'read' | 'write' | 'ask' | 'instruct';
  why: string;
  /** 독자가 서지 정보를 확인하는 곳(국립도서관·출판사) */
  source: string;
  /** scripts/check-books.mjs 가 대조하는 주소 */
  verify: string;
  /** 목록에 더한 날 */
  added: string;
}

export interface BooksText {
  title: string;
  description: string;
  crumb: string;
  h1: string;
  intro: string;
  how: string;
  topics: Record<Book['topic'], string>;
  author: string;
  publisher: string;
  year: string;
  added: string;
  source: string;
  note: string;
}

const EN_TOPICS = { read: 'Reading', write: 'Writing', ask: 'Asking', instruct: 'Briefing and instructions' };
const EN_LABELS = { author: 'Author', publisher: 'Publisher', year: 'Year', added: 'Added', source: 'Bibliographic record' };
const EN_HOW = 'Title, author, publisher, year and ISBN are checked against a national library record or the publisher’s page. The reason for each book is written by this site. New titles are added over time and earlier ones stay on the list.';
const EN_NOTE = 'There are no sales links, advertising fees or commissions on this list. Reading a book does not guarantee any particular result. Editions change, so check the ISBN before you borrow or buy. The book pictures are drawn by this site and are not the actual covers.';
const en = (title: string, description: string, intro: string): BooksText => ({
  title, description, intro,
  crumb: 'Reading list', h1: 'Books for reading, writing and asking well',
  how: EN_HOW, topics: EN_TOPICS, ...EN_LABELS, note: EN_NOTE,
});

export const BOOKS_TEXT: Record<BookLang, BooksText> = {
  ko: {
    title: '문해력 추천도서: AI에게 일을 잘 시키는 읽기·쓰기 책',
    description: 'AI에게 일을 잘 맡기려면 읽고 쓰는 힘이 먼저입니다. 병원 행정·간호 담당자를 위한 읽기·쓰기·지시 관련 추천도서를 서지 확인 후 모았습니다.',
    crumb: '문해력 추천도서',
    h1: '문해력 추천도서',
    intro: 'AI가 사람의 일을 대신해 주는 때일수록 일을 잘 시키는 힘이 필요합니다. 무엇을 원하는지 분명히 쓰고, 돌아온 결과를 꼼꼼히 읽는 힘입니다. 병원 행정·간호 현장에서 그 힘을 기르는 데 참고할 책을 모았습니다.',
    how: '제목·저자·출판사·출간연도·ISBN은 국립중앙도서관 목록에서 확인한 것만 싣습니다. 추천 이유는 이 사이트가 직접 씁니다. 새 책은 차례로 더하고, 앞서 올린 책은 지우지 않습니다.',
    topics: { read: '읽기', write: '쓰기', ask: '질문하기', instruct: '전달·지시하기' },
    author: '저자', publisher: '출판사', year: '출간', added: '올린 날', source: '서지 확인',
    note: '이 목록에는 판매 링크가 없고, 광고비나 수수료를 받지 않습니다. 책을 읽는다고 특정한 효과가 보장되지는 않습니다. 판이 바뀔 수 있으니 빌리거나 사기 전에 ISBN을 확인해 주세요. 책 모양 그림은 이 사이트가 만든 것이며 실제 표지가 아닙니다.',
  },
  ja: {
    title: '読解力・文章力のおすすめ本：AIに仕事を頼むために',
    description: 'AIに仕事をうまく任せるには、読む力と書く力が土台になります。病院の事務・看護の方に向け、書誌を確認したおすすめ本を紹介します。',
    crumb: 'おすすめ本',
    h1: '読解力・文章力のおすすめ本',
    intro: 'AIが人の仕事を引き受ける場面が増えるほど、頼み方が問われます。何をしてほしいかをはっきり書き、返ってきた結果を注意深く読む力です。病院の事務・看護の現場で参考になる本を集めました。',
    how: '書名・著者・出版社・刊行年・ISBNは、版元ドットコムの書誌で確認できたものだけを載せます。推薦の理由は当サイトが書いています。新しい本は順次追加し、以前の本は残します。',
    topics: { read: '読む', write: '書く', ask: '問う', instruct: '伝える・指示する' },
    author: '著者', publisher: '出版社', year: '刊行年', added: '追加日', source: '書誌を確認',
    note: 'この一覧に販売リンクはなく、広告料や手数料は受け取っていません。本を読めば特定の効果が得られると保証するものではありません。版が変わることがあるため、ISBNをご確認ください。本の形の画像は当サイトが作成したもので、実際の表紙ではありません。',
  },
  ru: {
    title: 'Книги о чтении и письме: как ставить задачи ИИ',
    description: 'Чтобы поручать работу ИИ, нужно ясно писать и внимательно читать. Подборка книг для администраторов и медсестёр с проверенными выходными данными.',
    crumb: 'Книги',
    h1: 'Книги о чтении, письме и постановке задач',
    intro: 'Чем больше работы берёт на себя ИИ, тем важнее умение правильно её поручить: ясно написать, что требуется, и внимательно прочитать результат. Здесь собраны книги, которые могут пригодиться администраторам и медсёстрам.',
    how: 'Название, автор, издательство, год и ISBN проверены по странице издательства. Пояснения к книгам написаны этим сайтом. Новые книги добавляются постепенно, прежние остаются в списке.',
    topics: { read: 'Чтение', write: 'Письмо', ask: 'Вопросы', instruct: 'Поручения' },
    author: 'Автор', publisher: 'Издательство', year: 'Год', added: 'Добавлено', source: 'Выходные данные',
    note: 'В списке нет ссылок на продажу ради вознаграждения: мы не получаем за него рекламной оплаты и комиссий. Чтение книги не гарантирует определённого результата. Издания меняются, поэтому сверяйте ISBN. Изображения книг созданы этим сайтом и не являются настоящими обложками.',
  },
  id: {
    title: 'Buku rekomendasi literasi: memberi tugas kepada AI',
    description: 'Agar AI bekerja sesuai maksud, kita perlu menulis jelas dan membaca teliti. Daftar buku untuk staf administrasi dan perawat, data bibliografinya dicek.',
    crumb: 'Buku literasi',
    h1: 'Buku untuk membaca, menulis, dan bertanya dengan baik',
    intro: 'Semakin banyak pekerjaan diserahkan kepada AI, semakin penting kemampuan memberi tugas: menulis dengan jelas apa yang diminta, lalu membaca hasilnya dengan teliti. Berikut buku yang dapat menjadi bahan bagi staf administrasi dan perawat rumah sakit.',
    how: 'Judul, penulis, penerbit, tahun, dan ISBN dicek pada halaman penerbit. Alasan rekomendasi ditulis oleh situs ini. Buku baru ditambahkan bertahap dan buku sebelumnya tidak dihapus.',
    topics: { read: 'Membaca', write: 'Menulis', ask: 'Bertanya', instruct: 'Menyampaikan tugas' },
    author: 'Penulis', publisher: 'Penerbit', year: 'Tahun', added: 'Ditambahkan', source: 'Data penerbit',
    note: 'Kami tidak menerima biaya iklan atau komisi atas daftar ini. Membaca buku tidak menjamin hasil tertentu. Edisi dapat berubah, jadi periksa ISBN sebelum meminjam atau membeli. Gambar buku dibuat oleh situs ini dan bukan sampul aslinya.',
  },
  tw: {
    title: '閱讀力推薦書：學會向 AI 交辦工作',
    description: '要讓 AI 把事情做好，得先寫得清楚、讀得仔細。為醫院行政與護理人員整理的閱讀、寫作與溝通推薦書，書目資料均已查核。',
    crumb: '推薦書',
    h1: '閱讀力推薦書',
    intro: 'AI 能代替人處理的工作越多，交辦的能力就越重要：清楚寫出想要什麼，再仔細讀回覆的內容。這裡整理了醫院行政與護理人員可以參考的書。',
    how: '書名、作者、出版社、出版年與 ISBN 僅刊載在出版社網頁上查核過的資料。推薦理由由本站撰寫。新書會陸續加入，先前的書目不會刪除。',
    topics: { read: '閱讀', write: '寫作', ask: '提問', instruct: '交辦與表達' },
    author: '作者', publisher: '出版社', year: '出版年', added: '加入日期', source: '書目資料',
    note: '本清單未收取任何廣告費或佣金。讀了書不代表一定能得到特定效果。版本可能更動，借閱或購買前請確認 ISBN。書本圖案由本站製作，並非實際封面。',
  },
  en: en('Literacy reading list: how to brief AI well', 'Handing work to AI starts with clear writing and careful reading. Books for hospital administrators and nurses, with checked bibliographic details.', 'The more work AI takes on, the more it matters how we hand it over: saying clearly what we want, then reading what comes back with care. These books may help hospital administrators and nursing staff build that habit.'),
  in: en('Reading and writing books for working with AI', 'A short, checked reading list for hospital administrators and nurses in India on reading, writing and giving clear instructions to people and AI tools.', 'In many hospitals, instructions pass between English and other languages, across shifts and departments. As AI tools join that chain, a clear written request matters even more. Here are books that may help.'),
  sg: en('Reading list for clear briefs to people and AI', 'Books on structured writing, memorable messages and checklists for hospital administrators and nurses in Singapore, with checked details.', 'A good brief saves rework, whether it goes to a colleague or an AI tool. These books look at how to structure a message, keep it memorable and turn routines into short lists.'),
  ae: en('Books on plain writing for teams using AI', 'Checked reading list for hospital teams in the UAE who write in English: shorter sentences, better questions and instructions that are easy to follow.', 'Hospital teams in the UAE often write in English for colleagues with many first languages. Plain wording helps them, and it helps when you ask an AI tool to do a task.'),
  ie: en('Plain writing and careful reading book list', 'Books on clear writing, careful reading and useful checklists for hospital administrators and nurses in Ireland, with checked bibliographic details.', 'AI can draft quickly, but someone still has to say what is needed and read the draft with care. These books are about those two skills.'),
  ph: {
    title: 'Mga aklat sa pagbasa at pagsulat para sa AI',
    description: 'Para maayos na mautusan ang AI, kailangang malinaw sumulat at maingat bumasa. Listahan ng aklat para sa admin at nurse ng ospital, sinuri ang detalye.',
    crumb: 'Mga aklat',
    h1: 'Mga aklat sa pagbasa, pagsulat at pagtatanong',
    intro: 'Habang dumarami ang gawaing ipinapasa sa AI, lalong mahalaga ang maayos na pag-uutos: malinaw na isulat ang kailangan, at basahing mabuti ang ibinalik. Narito ang ilang aklat para sa mga kawani ng admin at nurse.',
    how: 'Ang pamagat, may-akda, tagapaglathala, taon at ISBN ay sinuri sa talaan ng Library of Congress. Ang dahilan ng rekomendasyon ay isinulat ng site na ito. Dadagdagan ang listahan at hindi binubura ang mga naunang aklat.',
    topics: { read: 'Pagbasa', write: 'Pagsulat', ask: 'Pagtatanong', instruct: 'Pag-uutos at tagubilin' },
    author: 'May-akda', publisher: 'Tagapaglathala', year: 'Taon', added: 'Idinagdag', source: 'Talaan ng aklatan',
    note: 'Walang bayad sa patalastas o komisyon ang listahang ito. Hindi ginagarantiya ng pagbabasa ang anumang tiyak na resulta. Maaaring magbago ang edisyon, kaya tingnan ang ISBN bago humiram o bumili. Gawa ng site na ito ang mga larawan ng aklat at hindi ito ang tunay na pabalat.',
  },
  fr: {
    title: 'Lectures pour mieux lire, écrire et consigner à l’IA',
    description: 'Confier un travail à l’IA suppose d’écrire clairement et de lire avec attention. Des livres vérifiés pour les équipes administratives et soignantes.',
    crumb: 'Lectures',
    h1: 'Des livres pour lire, écrire et formuler ses demandes',
    intro: 'Plus l’IA prend de tâches en charge, plus il importe de savoir les lui confier : écrire clairement ce que l’on attend, puis lire attentivement la réponse. Voici des livres qui peuvent y aider les personnels administratifs et infirmiers.',
    how: 'Titre, auteur, éditeur, année et ISBN sont vérifiés dans le catalogue de la Bibliothèque nationale de France. Le commentaire est rédigé par ce site. De nouveaux titres s’ajoutent au fil du temps et les précédents restent.',
    topics: { read: 'Lire', write: 'Écrire', ask: 'Questionner', instruct: 'Transmettre une consigne' },
    author: 'Auteur', publisher: 'Éditeur', year: 'Année', added: 'Ajouté le', source: 'Notice bibliographique',
    note: 'Cette liste ne comporte ni lien de vente, ni publicité, ni commission. La lecture d’un livre ne garantit aucun résultat particulier. Les éditions changent : vérifiez l’ISBN avant d’emprunter ou d’acheter. Les images de livres sont créées par ce site et ne sont pas les vraies couvertures.',
  },
};
