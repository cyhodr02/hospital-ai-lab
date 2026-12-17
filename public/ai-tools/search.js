/* 똑똑한 검색: 일상 표현 → 키워드 해석, 조사 제거, 오타 교정, 가중치 랭킹
   정확한 키워드를 몰라도 "AI 티 안나는", "토큰 아끼는", "PPT 만들어주는" 같은 말로 찾을 수 있게 합니다.

   관련 없는 결과를 막는 규칙
   - 영어 키워드는 '단어 단위'로만 맞춥니다. (ui ≠ build, rag ≠ storage, excel ≠ excellent, presentation ≠ representation)
     단어 끝의 s·ed·er·ing 같은 변형은 허용하고, 끝에 *가 붙은 키워드(translat*)는 앞부분만 맞으면 됩니다.
     끝에 $가 붙은 키워드(excel$)는 변형 없이 정확히 그 단어여야 합니다. (excels = '뛰어나다'라서)
   - 앞에 ~가 붙은 키워드는 '약한 근거'입니다. 너무 흔한 말이라(context, cost, video…) 혼자서는 인정하지 않고,
     강한 키워드가 하나 맞거나 약한 키워드가 둘 이상 맞아야 그 뜻에 해당한다고 봅니다.
   - "PDF, Word, PPT, Excel 변환"처럼 나열 속에 끼어 있기만 한 언급도 약한 근거로 봅니다. (변환기가 'PPT 만들기'로 잡히지 않게)
   - 검색어에서 뽑은 뜻(의도·낱말)을 모두 만족하는 결과만 보여줍니다. 모두 만족하는 결과가 없을 때만
     한 가지 조건 조합으로 물러서고(서로 다른 조합을 섞지 않음), 화면에 어떤 조건을 뺐는지 알립니다.
     빼는 쪽은 '텔레그램으로', '무료로', '한국어' 같은 곁가지 조건(m:1)이 먼저입니다.
   - 약한 키워드라도 메신저 이름이 저장소 이름에 들어 있거나(n:1, slack-bot), 약한 키워드 둘이 바로 붙어 나오면("clone a voice") 확실한 근거로 봅니다.
   - 의도마다 x: 목록(예: PPT의 파서·변환기)에 걸리는 도구는 용도가 다르므로 그 뜻에선 약한 근거만 인정합니다.
   - 확실한 근거로 맞은 결과가 충분히 있으면, 흔한 말 두어 개로만 걸린 결과는 기본 목록에서 빼서 scores.more 에 담습니다.
     1위보다 한참 낮은 꼬리도 scores.more 로 갑니다. (화면에서 '근거가 약한 결과 더 보기'로 펼침)
   - README 본문(readme.js)도 낮은 가중치로 검색하되, 첫머리(300자)에 나온 말만 확실한 근거로 칩니다. 범용 앱·모음집(GENERIC)은
     README에 온갖 기능이 다 나오므로 README 언급을 약한 근거로만 보고, README로만 찾은 결과는 점수 기준도 더 높습니다.
     낱말 없이도: 설명이 밝힌 일(summaryJobs)이 검색어의 일과 안 겹치거나, 설명이 막연한데 README가 여러 분야(DOMAINS)를 늘어놓으면
     README 근거를 곁다리로 보고 '더 보기'로 보냅니다.
   - README 본문(readme.js)도 낮은 가중치로 검색합니다. 설명이 짧은 저장소도 찾히게 하려는 것이고, 위 규칙은 똑같이 적용됩니다. */
(() => {
  'use strict';

  // ── 일상 표현 사전 ──
  // k: 화면에 보일 해석 · tr: 띄어쓰기를 뺀 한국어 표현 조각(포함되면 인식) · t: 색인에서 찾을 키워드(~ 약한 근거, * 앞부분 일치) · gh: GitHub 실시간 검색식
  const INTENTS = [
    { k: '사람이 쓴 것처럼 (AI 티 안 나게)', tr: ['티안나', '티안내', '티가안나', '티나지않', '티안나게', 'ai같지않', 'ai티', 'gpt티', '지피티티', '사람처럼', '사람같', '사람이쓴', '자연스러운글', '자연스럽게', '휴머나이', 'ai냄새', 'ai느낌', '슬롭', '기계적이지', '어색하지않', 'ai탐지', 'ai감지', '표절', '윤문'],
      t: ['humaniz*', '~human-like', 'slop', 'avoid-ai', 'im-not-ai', 'ai detector', 'ai detection', 'ai tells', 'ai-tells', '윤문', '~ai writing', '~ai-writing', '~undetectable', '~ai-generated', '~taste', '~generic', '~natural'], gh: 'humanizer OR "ai slop" OR "ai-generated" OR humanize' },
    { k: '토큰·비용 절약', tr: ['토큰아끼', '토큰절약', '토큰줄', '토큰적게', '비용줄', '비용절감', '돈아끼', '저렴하게', '싸게', '요금줄', '컨텍스트절약', '컨텍스트관리', '컨텍스트줄', '세션터지', '컨텍스트가득', '컨텍스트초과'],
      t: ['context window', 'context-window', 'reduce token', 'save token', 'saves token', 'fewer token', 'token usage', 'token-efficient', 'token efficient', 'token cost', 'token bill', 'token saving', 'token-saving', 'cut token', 'context engineering', 'prompt compression', 'cost saving', 'reduce cost', '토큰 절약', '토큰 비용', '컨텍스트 절약', '컨텍스트·비용', '세션 터짐', '~토큰', '~컨텍스트', '~token', '~context', '~cost', '~compress*', '~cheaper', '~saving'],
      gh: '"token usage" OR "context window" OR "reduce tokens"' },
    { k: '기억·메모리 유지', tr: ['기억하는', '기억해', '기억유지', '까먹', '잊지않', '잊어버리', '이전대화', '세션이어', '장기기억', '대화기억'],
      t: ['memory', 'across sessions', 'long-term memory', 'persistent memory', '기억', '~persistent', '~remember'], gh: '"agent memory" OR "persistent memory"' },
    { k: '웹사이트·앱 만들기', tr: ['웹사이트만들', '홈페이지만들', '사이트만들', '웹앱만들', '앱만들', '랜딩페이지', '노코드로앱', '쇼핑몰만들', '페이지만들'],
      t: ['website builder', 'app builder', 'site builder', 'web app builder', 'landing page', 'vibe coding', 'no-code', 'lovable', '~website', '~web app', '~full-stack'], gh: '"website builder" OR "app builder" OR "vibe coding"' },
    { k: '예쁜 디자인·UI', tr: ['예쁘게', '이쁘게', '예쁜', '이쁜', '디자인좋', '세련된', '세련되게', '고급스러', '감성', 'ui개선', '디자인개선', '화면디자인', 'ui만들', '디자인시스템'],
      t: ['ui design', 'ui/ux', 'ux', 'design system', 'frontend design', 'web design', 'ui component', 'component library', '~tailwind', '~shadcn', 'figma', '디자인', '~design', '~ui', '~frontend', '~taste', '~beautiful'], gh: '"ui design" OR "design system" OR "frontend design"' },
    { k: 'PPT·발표자료', tr: ['ppt', '피피티', '발표자료', '슬라이드', '프레젠테이션', '파워포인트'],
      t: ['ppt', 'slides', 'slide deck', 'powerpoint', 'pptx', '~presentation', '~deck', '~slide'], x: ['pars*', 'ingest*', 'convert*', 'to markdown', 'pdf editor', 'extract*', '파서', '파싱', '변환', '마크다운으로'], gh: 'ppt OR slides OR presentation' },
    { k: '엑셀·표 작업', tr: ['엑셀', '스프레드시트', '표정리', '표만들', '구글시트'],
      t: ['excel$', 'spreadsheet', 'xlsx', 'google sheets', '~csv', '~sheets'], gh: 'excel OR spreadsheet' },
    { k: '문서·PDF로 질문하기', tr: ['pdf', '내문서', '문서로질문', '문서에질문', '문서요약', '문서읽', '자료정리', '파일정리', '문서검색', '사내문서'],
      t: ['pdf', 'rag', 'knowledge base', 'document qa', 'document parsing', 'chat with your', '~document', '~docs', '~chat with'], gh: '"chat with pdf" OR rag OR "document qa"' },
    { k: '받아쓰기·회의록', tr: ['회의록', '받아쓰기', '녹취', '음성을글', '음성텍스트', '음성을텍스트', '전사', '녹음', '회의요약', '회의내용'],
      t: ['transcrib*', 'speech-to-text', 'speech to text', 'speech recognition', 'asr', 'dictation', 'diariz*', 'meeting notes', 'meeting minutes', 'meeting recorder', '~whisper', '~meeting'], gh: 'transcription OR "speech-to-text" OR "meeting notes"' },
    { k: '자막 만들기', tr: ['자막만들', '자막생성', '자막'],
      t: ['subtitle', 'srt', 'captioning', '~caption', '~transcrib*', '~whisper'], gh: 'subtitle OR srt' },
    { k: '글 읽어주기·음성 생성', tr: ['읽어주는', '읽어주', '목소리만', '음성만들', '음성생성', '더빙', '나레이션', '성우', 'tts'],
      t: ['text-to-speech', 'text to speech', 'tts', 'dubbing', 'narration', 'speech synthesis', 'voice generation', '~voice', '~audiobook'], gh: '"text-to-speech" OR tts' },
    { k: '목소리 복제', tr: ['목소리복제', '목소리따라', '내목소리', '보이스클로닝', '목소리흉내', '목소리바꾸', '음성변조'],
      t: ['voice clone', 'voice cloning', 'voice conversion', 'voice changer', 'rvc', 'so-vits', '~clone', '~cloning', '~voice'], gh: '"voice cloning" OR "voice conversion"' },
    { k: '그림·이미지 생성', tr: ['그림그려', '그림그리', '이미지만들', '이미지생성', '사진만들', '그림생성', '일러스트', '캐릭터그림', '썸네일'],
      t: ['image generation', 'text-to-image', 'text to image', 'image generator', 'stable diffusion', 'comfyui', '~diffusion', '~flux', '~image'], gh: '"image generation" OR "text-to-image"' },
    { k: '영상 만들기·편집', tr: ['영상만들', '동영상만들', '영상생성', '숏폼', '쇼츠', '릴스', '유튜브영상', '영상편집', '틱톡'],
      t: ['video generation', 'short video', 'text-to-video', 'video editing', 'video editor', 'shorts', '~video', '~editing'], gh: '"video generation" OR "short video" OR "video editing"' },
    { k: '배경 제거 (누끼)', tr: ['배경제거', '누끼', '배경지우', '배경없애', '배경빼'],
      t: ['background removal', 'remove background', 'background remover', 'rembg', 'matting', '~background', '~segmentation'], gh: '"background removal" OR rembg' },
    { k: '화질 개선·사진 보정', tr: ['사진보정', '화질개선', '업스케일', '화질높', '흐린사진', '해상도', '사진복원'],
      t: ['upscal*', 'super-resolution', 'super resolution', 'restoration', 'image enhancement', '~enhance', '~image editing'], gh: 'upscaler OR "super-resolution"' },
    { k: '얼굴 합성', tr: ['얼굴바꾸', '얼굴합성', '딥페이크', '페이스스왑'],
      t: ['face swap', 'faceswap', 'face-swap', 'deepfake'], gh: '"face swap" OR deepfake' },
    { k: '음악 만들기', tr: ['음악만들', '작곡', '노래만들', 'bgm', '배경음악'],
      t: ['music generation', 'song generation', 'music', '~song', '~audio generation'], gh: '"music generation" OR "song generation"' },
    { k: '번역', tr: ['번역', '통역'], t: ['translat*', '번역', '~multilingual'], gh: 'translation OR translator' },
    { k: '요약', tr: ['요약', '정리해주', '줄여주', '핵심만'], t: ['summar*', 'tldr', '요약', '~digest'], gh: 'summarize OR summarization' },
    { k: '웹 정보 수집 (크롤링)', tr: ['긁어오', '크롤', '스크래핑', '스크랩', '웹정보', '데이터수집', '사이트정보', '정보수집'],
      t: ['crawl', 'crawler', 'scrape', 'scraping', 'scraper', 'web scraping', '크롤링', '~extract', '~web data'], gh: 'crawler OR scraping OR scraper' },
    { k: '브라우저 자동 조작', tr: ['브라우저자동', '웹자동', '클릭자동', '자동클릭', '매크로', '웹사이트조작', '자동입력', '폼작성', '자동로그인', '브라우저조작', '브라우저mcp', 'mcp브라우저', '브라우저에이전트', '브라우저제어', '브라우저컨트롤'],
      t: ['browser automation', 'browser agent', 'browser-use', 'headless browser', 'web agent', 'playwright', 'puppeteer', 'selenium', '~browser'], gh: '"browser automation" OR "browser agent"' },
    { k: '컴퓨터 화면 조작', tr: ['컴퓨터조작', 'pc조작', '마우스', '화면보고', '데스크톱자동', '컴퓨터제어', '컴퓨터를대신', '화면조작'],
      t: ['computer use', 'computer-use', 'gui agent', 'desktop automation', 'os agent', '~screen', '~desktop'], gh: '"computer use" OR "gui agent"' },
    { k: '업무 자동화', tr: ['업무자동', '반복작업', '자동화', '워크플로', '노코드', '귀찮은일', '단순작업'],
      t: ['automation', 'automate', 'n8n', 'no-code', 'rpa', '자동화', '~workflow'], gh: '"workflow automation" OR automation' },
    { k: '코딩 대신 해주기', tr: ['코딩해주', '코드짜', '코드작성', '개발해주', '프로그래밍해', '바이브코딩', '코딩자동', '코딩몰라', '코딩없이', '대신코딩'],
      t: ['coding agent', 'code generation', 'ai coding', 'vibe coding', 'coding assistant', '코딩', '~coding', '~code'], gh: '"coding agent" OR "vibe coding"' },
    { k: '버그 찾기·코드 리뷰', tr: ['버그찾', '버그잡', '버그수정', '디버그', '디버깅', '코드리뷰', '코드검토', '에러고치', '오류수정', '에러해결', '에러잡'],
      t: ['code review', 'debug', 'debugging', 'lint', 'linter', 'bug fix', '~bug', '~fix', '~review'], gh: '"code review" OR debugging' },
    { k: '테스트 자동화', tr: ['테스트자동', '테스트코드', '테스트작성', 'qa자동'], t: ['testing', 'test generation', 'unit test', 'e2e', '~test', '~qa'], gh: '"test generation" OR "e2e testing"' },
    { k: '코드 이해·분석', tr: ['코드이해', '코드설명', '코드분석', '프로젝트파악', '레거시', '코드구조', '코드베이스'],
      t: ['codebase', 'code analysis', 'code graph', 'code search', 'code understanding', '~understand', '~explain'], gh: '"codebase" OR "code understanding"' },
    { k: '문서 작성 (README·API 문서)', tr: ['문서화', 'readme', '문서작성', 'api문서', '주석달'], t: ['documentation', 'readme', 'docstring', '~docs'], gh: 'documentation generator' },
    { k: '보안·해킹 점검', tr: ['해킹', '보안점검', '취약점', '모의해킹', '침투테스트', '레드팀', '보안테스트', '보안검사'],
      t: ['security', 'pentest', 'penetration', 'vulnerabilit*', 'red team', 'hacking', 'ctf', '보안'], gh: 'pentest OR "security agent" OR vulnerability' },
    { k: '주식·투자·코인', tr: ['주식', '투자', '트레이딩', '코인', '암호화폐', '재무', '금융', '퀀트', '자동매매'],
      t: ['trading', 'stock', 'finance', 'financial', 'cryptocurrency', 'quantitative', 'hedge fund', 'investment', 'investing', '금융', '~crypto', '~quant', '~market'], gh: 'trading OR stock OR quant' },
    { k: '리서치·논문', tr: ['논문', '리서치', '조사해', '자료조사', '심층조사', '딥리서치', '연구', '학술'],
      t: ['deep research', 'research agent', 'research assistant', 'arxiv', 'scientist', 'academic', 'literature', '리서치', '~research', '~paper'], gh: '"deep research" OR arxiv OR paper' },
    { k: '챗봇·상담봇', tr: ['챗봇', '상담봇', '고객응대', '고객상담', 'cs봇', '자동응답', '텔레그램봇', '슬랙봇', '디스코드봇', '카톡봇', '봇만들', '디코봇'], t: ['chatbot', 'chat bot', 'customer support', 'customer service', '챗봇', '~assistant', '~chat', '~bot'], gh: 'chatbot OR "customer support"' },
    { k: '알림·모니터링', tr: ['알림', '알람', '푸시', '노티', '변경감지', '감시'],
      t: ['notification', 'notify', 'alert', 'push notification', 'change detection', 'watchlist', '~push', '~monitor*', '~watch*'], gh: 'notification OR alert' },
    { k: '메신저 연동 (텔레그램·카톡·슬랙)', m: 1, n: 1, tr: ['텔레그램', '카톡', '카카오톡', '슬랙', '디스코드', '위챗', '왓츠앱', '메신저', '라인봇'],
      t: ['telegram', 'wechat', 'whatsapp', 'kakao', 'messenger', 'slack bot', 'slack app', 'discord bot', 'im bot', '~slack', '~discord', '~lark', '~feishu', '~line'], gh: 'telegram OR slack OR discord' },
    { k: '내 컴퓨터에서 (로컬·오프라인)', m: 1, tr: ['내컴퓨터', '내pc', '로컬에서', '오프라인', '인터넷없이', '설치형', '개인정보', '프라이버시', '유출걱정', '보안걱정'],
      t: ['local', 'offline', 'self-hosted', 'privacy', 'on-device', 'local-first', 'ollama', '로컬'], gh: '"local llm" OR offline OR "self-hosted"' },
    { k: '무료', m: 1, tr: ['무료', '공짜', '돈안드', '돈없이'], t: ['free', 'no api key', 'without api key', '무료', '~open-source'], gh: 'free' },
    { k: '저사양에서도', m: 1, tr: ['저사양', 'gpu없이', 'cpu로', 'cpu만', '노트북에서', '가벼운', '경량', '맥북에서'],
      t: ['lightweight', 'cpu', 'low memory', 'quantiz*', 'apple silicon', 'low-end', '~edge', '~small', '~mac'], gh: 'lightweight OR "cpu only"' },
    { k: '모델 학습·파인튜닝', tr: ['학습시키', '파인튜닝', '미세조정', '내데이터로학습', '모델만들', '학습시켜'],
      t: ['fine-tun*', 'finetun*', 'lora', 'sft', '파인튜닝', '~training', '~train'], gh: 'fine-tuning OR lora' },
    { k: 'LLM 직접 돌리기', tr: ['llm돌리', '모델돌리', '모델실행', '모델설치', 'gpt대체', '챗gpt대체', 'chatgpt대안', '챗gpt대안', '챗지피티', '로컬llm', '로컬모델', '로컬ai', 'llm로컬'],
      t: ['local llm', 'run llm', 'llms locally', 'models locally', 'run locally', 'ollama', 'llama.cpp', 'gguf', 'chatgpt alternative', 'offline', 'on-device', '~llm', '~local', '~inference'], gh: '"local llm" OR "chatgpt alternative"' },
    { k: '프롬프트 잘 쓰기', tr: ['프롬프트', '질문잘', '명령어잘', '지시문'], t: ['prompt', 'prompt engineering', 'system prompt', '프롬프트'], gh: '"prompt engineering" OR prompts' },
    { k: '여러 AI가 팀으로 일하기', tr: ['여러에이전트', '에이전트여러', '멀티에이전트', '팀처럼', '역할분담', 'ai팀', '협업하는ai', '에이전트팀'],
      t: ['multi-agent', 'multi agent', 'crew', 'swarm', 'orchestrat*', '~team of'], gh: '"multi-agent" OR swarm' },
    { k: '폰·원격으로 조종', m: 1, tr: ['폰으로', '휴대폰', '모바일로', '원격으로', '원격조종', '밖에서', '핸드폰', '스마트폰'],
      t: ['mobile', 'phone', 'remote control', '~remote', '~ios', '~android'], gh: 'remote OR mobile' },
    { k: 'Claude Code 관련', m: 1, tr: ['클로드코드', 'claudecode', '클코'], t: ['claude code', 'claude-code'], gh: '"claude code"' },
    { k: 'MCP (외부 도구 연결)', tr: ['mcp', '엠씨피', '외부도구', '도구연결', '툴연결'], t: ['mcp', 'model context protocol'], gh: '"mcp server"' },
    { k: '사용량·비용 확인', tr: ['사용량', '요금확인', '비용확인', '토큰사용량', '얼마나썼', '한도확인', '리밋'],
      t: ['usage', 'token usage', 'statusline', 'usage monitor', '사용량', '~cost', '~monitor', '~limit', '~track*'], gh: '"token usage" OR "usage monitor"' },
    { k: '이메일 정리', tr: ['이메일', '메일정리', '메일답장', '지메일', '메일자동'], t: ['email', 'gmail', 'inbox', '~mail'], gh: 'email agent' },
    { k: '일정 관리', tr: ['일정', '스케줄', '캘린더', '약속잡'], t: ['calendar', 'scheduling', '~schedule'], gh: 'calendar assistant' },
    { k: '노트·지식 관리', tr: ['노트', '메모', '옵시디언', '노션', '세컨드브레인', '제2의뇌', '지식관리', '북마크'],
      t: ['notes', 'note-taking', 'obsidian', 'notion', 'second brain', 'knowledge management', '~knowledge'], gh: '"second brain" OR obsidian OR notes' },
    { k: '데이터 분석·시각화', tr: ['데이터분석', '시각화', '차트', '그래프그리', '대시보드', '통계', '분석해'],
      t: ['data analysis', 'visualiz*', 'chart', 'analytics', 'analyst', '~dashboard'], gh: '"data analysis" OR visualization' },
    { k: 'SQL·데이터베이스', tr: ['sql', '데이터베이스', 'db조회', '쿼리', '디비'], t: ['sql', 'text-to-sql', 'database', '~query'], gh: '"text-to-sql" OR database' },
    { k: '글자 인식 (OCR)', tr: ['ocr', '글자인식', '이미지글자', '스캔', '손글씨', '문자인식'], t: ['ocr', 'text recognition', 'handwriting', '~scan'], gh: 'ocr' },
    { k: '마케팅·SNS', tr: ['마케팅', '광고', 'sns', '인스타', '홍보', '카피라이팅', 'seo', '상세페이지', '바이럴', '스레드'],
      t: ['marketing', 'social media', 'instagram', 'seo', 'copywriting', '~content creation', '~ads'], gh: 'marketing OR "social media" OR seo' },
    { k: '글쓰기', tr: ['글쓰기', '글써', '블로그', '소설', '작문', '기사작성', '콘텐츠작성', '원고'],
      t: ['writing', 'writer', 'blog', 'novel', 'copywriting', '~content'], gh: '"ai writing" OR writer' },
    { k: '공부·입문', tr: ['공부', '배우', '강의', '입문', '초보', '튜토리얼', '교재', '처음'],
      t: ['tutorial', 'course', 'beginner', 'from scratch', 'curriculum', '~learn', '~guide'], gh: 'tutorial OR course OR beginner' },
    { k: '모음·목록', tr: ['모음', '목록', '리스트', '총정리', '큐레이션', '추천목록'], t: ['awesome', 'curated', '~list', '~collection'], gh: 'awesome' },
    { k: '3D·모델링', tr: ['3d', '3차원', '모델링', '블렌더'], t: ['3d', 'blender', 'cad', '~mesh', '~modeling'], gh: '3d OR blender' },
    { k: '게임', tr: ['게임'], t: ['game', 'unity', 'godot', 'gaming'], gh: 'game' },
    { k: '모바일 앱 개발', tr: ['앱개발', '안드로이드', '아이폰앱', 'ios앱', '플러터', '모바일앱'], t: ['mobile app', 'flutter', 'react native', '~android', '~ios'], gh: '"mobile app" OR flutter' },
    { k: '디자인 시안 → 코드', tr: ['스크린샷을코드', '디자인을코드', '피그마', '시안을코드', '화면따라', '이미지를코드', '캡처를코드'],
      t: ['screenshot to code', 'screenshot-to-code', 'figma', 'design to code', 'design-to-code', '~clone', '~screenshot'], gh: '"screenshot to code" OR figma' },
    { k: '안전한 실행 환경 (샌드박스)', tr: ['샌드박스', '격리', '안전하게실행', '가상환경', '안전하게돌'], t: ['sandbox', 'isolated', 'secure execution', '~container', '~vm'], gh: 'sandbox agent' },
    { k: '웹 검색', tr: ['검색엔진', '웹검색', '인터넷검색', '구글검색', '실시간검색', '검색해주'], t: ['web search', 'search engine', 'search api', 'perplexity', '~search'], gh: '"web search" OR "search engine"' },
    { k: '한국어 지원', m: 1, e: 1, tr: ['한국어', '한글'], t: ['korean', '한국어', '한글'], gh: 'korean' },
    { k: '의료·법률', tr: ['의료', '병원', '건강', '법률', '법률상담', '변호사', '판례'], t: ['medical', 'clinical', 'healthcare', 'legal', 'law', 'lawyer', '~health'], gh: 'medical OR legal' },
    { k: '취업·이력서', tr: ['취업', '이력서', '자기소개서', '자소서', '채용', '면접', '구직'], t: ['resume', 'job search', 'interview', 'career', '~job', '~cv'], gh: 'resume OR "job search"' },
    { k: '다이어그램·도식', tr: ['다이어그램', '도식', '흐름도', '순서도', '아키텍처그림', '마인드맵', '구조도'],
      t: ['diagram', 'mermaid', 'flowchart', 'mind map', 'excalidraw'], gh: 'diagram OR mermaid' },
    { k: '스킬 (에이전트 능력 추가)', tr: ['스킬'], t: ['skill', '스킬'], gh: '"agent skills" OR "claude skills"' },
  ];

  // 낱말 동의어 (한국어 ↔ 영어). * 앞부분 일치
  const SYNONYMS = [
    ['크롤링', '크롤러', '스크래핑', 'crawl', 'scrap*'], ['컨텍스트', 'context', '토큰', 'token'], ['브라우저', 'browser'],
    ['음성', 'voice', 'tts', 'stt', 'speech'], ['이미지', 'image', '그림', 'diffusion'], ['영상', '동영상', 'video'],
    ['금융', 'finance', '주식', 'trading', '투자'], ['보안', 'security', '해킹', '레드팀', 'pentest'], ['로컬', 'local', '오프라인', 'offline'],
    ['메모리', 'memory', '기억'], ['디자인', 'design', 'ui', 'ux'], ['노코드', 'no-code', 'nocode', '로우코드', 'low-code'],
    ['문서', 'pdf', 'document', 'docs'], ['코딩', 'coding', 'code', '개발'], ['에이전트', 'agent'], ['스킬', 'skill'],
    ['플러그인', 'plugin', '확장', 'extension'], ['모델', 'model', 'llm'], ['파인튜닝', 'fine-tun*', 'finetun*', 'lora'], ['리서치', 'research', '조사'],
    ['자동화', 'automation', 'workflow', '워크플로'], ['챗봇', 'chatbot', '채팅', '비서', 'assistant'], ['클로드', 'claude'],
    ['한국어', '한글', 'korean'], ['영어', 'english'], ['중국어', 'chinese'], ['일본어', 'japanese'], ['다국어', 'multilingual'],
    ['번역', 'translat*'], ['요약', 'summar*'], ['검색', 'search'], ['리뷰', 'review'], ['테스트', 'test'], ['깃', 'git'],
    ['데이터베이스', 'database', 'sql'], ['엑셀', 'excel$', 'spreadsheet'], ['피피티', 'ppt', 'slides', 'presentation'],
    ['이메일', 'email', 'gmail'], ['일정', 'calendar', '캘린더'], ['노트', 'note', 'obsidian', 'notion', '메모'], ['유튜브', 'youtube'],
    ['자막', 'subtitle', 'caption'], ['사진', 'photo'], ['얼굴', 'face'], ['서버', 'server'], ['배포', 'deploy'], ['모바일', 'mobile'],
    ['웹사이트', 'website'], ['블로그', 'blog'], ['마케팅', 'marketing'], ['영업', 'sales', 'crm'], ['교육', 'education'], ['수학', 'math'],
    ['논문', 'paper', 'arxiv'], ['오픈소스', 'open-source'], ['프롬프트', 'prompt'], ['지식', 'knowledge'], ['그래프', 'graph'], ['차트', 'chart'],
    ['시각화', 'visualiz*'], ['분석', 'analy*'], ['게임', 'game'], ['음악', 'music'], ['로봇', 'robot'], ['터미널', 'terminal', 'cli'],
    ['데스크톱', 'desktop'], ['파이썬', 'python'], ['자바스크립트', 'javascript', 'typescript'], ['워드', 'docx', 'word'], ['맥', 'mac', 'macos'],
    ['윈도우', 'windows'], ['리눅스', 'linux'], ['도커', 'docker'], ['깃허브', 'github'],
  ];

  // 검색에 의미 없는 말
  const STOP = new Set(['ai', 'a.i', '에이아이', '인공지능', '툴', '도구', '프로그램', '어플', '추천', '좋은', '최고', '쓸만한', '괜찮은', '찾아줘', '알려줘',
    '방법', '것', '거', '수', '관련', '같은', '그런', '이런', '어떤', '뭐', '뭔가', '좀', '잘', '더', '제일', '가장', '있는', '없는', '해주는', '하는', '되는',
    '싶어', '싶은', '원해', '필요', '필요한', '깃허브', '프로젝트', '저장소', '레포', '레포지토리', '용', '위한', '위해', '대한', '정말', '진짜', '그냥', '다',
    '만들기', '만들어', '만들어줘', '만들어주는', '만드는', '해줘', '해주세요', '쓰는', '써주는', '주는', '몰라도', '자동으로', '쉽게', '쉬운', '간단한', '빠르게', '대신',
    '보는', '보기', '볼', '봐주는', '그려주는', '그려줘', '터지는', '터지는거', '막아주는', '막는', '도와주는', '알려주는', '있게', '없게', '안되게', '않게', '안', '못', '연동', '연동되는', '연결되는', '붙여주는', '붙이는',
    'the', 'a', 'an', 'for', 'to', 'of', 'and', 'with', 'tool', 'tools', 'app', 'best', 'good', 'repo', 'github', 'that', 'which', 'my', 'me']);
  const PARTICLES = ['에서는', '으로는', '해주는', '시켜주는', '만들어주는', '해주', '에서', '으로', '하는', '되는', '있는', '없는', '같은', '처럼', '이랑', '에게', '한테',
    '까지', '부터', '하기', '하게', '해서', '하고', '은', '는', '이', '가', '을', '를', '에', '의', '도', '만', '로', '와', '과', '랑', '한', '된', '할', '함'];

  const hasKo = s => /[가-힣]/.test(s);
  const bare = w => w.replace(/^~/, '').replace(/[*$]$/, '');
  const strip = tok => {
    for (const p of PARTICLES) if (tok.length - p.length >= 2 && tok.endsWith(p)) return tok.slice(0, -p.length);
    return tok;
  };
  function expand(tok) {
    const out = new Set([tok]);
    for (const g of SYNONYMS) {
      if (g.some(raw => { const w = bare(raw); return w === tok || (tok.length >= 2 && w.startsWith(tok)) || (w.length >= 2 && tok.startsWith(w)); })) g.forEach(w => out.add(w));
    }
    return [...out];
  }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        rowMin = Math.min(rowMin, cur[j]);
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  // ── 단어 단위 일치 ──
  // 한국어는 글자 포함, 영어는 단어 경계 + 흔한 어미(s·ed·er·ing…)까지만 허용. 끝이 *면 앞부분 일치.
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = term => `(?<![a-z0-9])${reEsc(bare(term))}${term.endsWith('*') ? '' : term.endsWith('$') ? '(?![a-z0-9])' : '(?:s|es|d|ed|r|rs|er|ers|ing|ings)?(?![a-z0-9])'}`;
  const matcherCache = new Map();
  function matcher(term) {
    let m = matcherCache.get(term);
    if (m) return m;
    const w = bare(term);
    if (hasKo(w)) m = s => s.includes(w);
    else { const re = new RegExp(pattern(term)); m = s => s.includes(w) && re.test(s); }
    matcherCache.set(term, m);
    return m;
  }
  // 일치한 모든 위치 [시작, 끝]
  function finder(term) {
    const w = bare(term);
    if (hasKo(w)) return s => { const out = []; for (let i = s.indexOf(w); i >= 0; i = s.indexOf(w, i + 1)) out.push([i, i + w.length]); return out; };
    const re = new RegExp(pattern(term), 'g');
    return s => (s.includes(w) ? [...s.matchAll(re)].map(x => [x.index, x.index + x[0].length]) : []);
  }
  // 나열 속 한 항목인지: "react, angular, mobile, slack, and more" 의 slack, "pdf·word·ppt·excel" 의 ppt
  const SEP = /[,，、/·|+;&()（）]/, SEPS = /[,，、/·|+;&()（）]/g, EDGE = /[,，、/·|+;&()（）.。:：!?\n]/;
  function inList(s, a, b) {
    let L = a, R = b;
    while (L > 0 && a - L < 20 && !EDGE.test(s[L - 1])) L--;
    while (R < s.length && R - b < 20 && !EDGE.test(s[R])) R++;
    const lSep = SEP.test(s[L - 1] || ''), rSep = SEP.test(s[R] || '');
    const lEdge = L === 0 || EDGE.test(s[L - 1]), rEdge = R === s.length || EDGE.test(s[R]);
    if (!lEdge || !rEdge || (!lSep && !rSep)) return false; // 문장 속에서 설명되고 있음
    // 항목이 짧아야 나열 ("…, and slack" 정도까지). 길면 설명하는 문장
    if (s.slice(L, R).trim().length > b - a + (lSep && rSep ? 10 : 6)) return false;
    return (s.slice(Math.max(0, a - 40), b + 40).match(SEPS) || []).length >= 3;
  }
  // 요약·설명에서 나열 속 항목으로만 나오면 true. 'background removal' 같은 여러 낱말 키워드는 기능 설명이라 제외
  const listOnly = (h, k) => !/[\s-]/.test(k.raw) && ['summary', 'rest', 'readme'].every(f => k.pos(h[f]).every(([a, b]) => inList(h[f], a, b)));
  // README에서만 나온 키워드는 소개 부분(앞 300자, 제목·첫 문단)에 나와야 '그 저장소의 주제'로 봄.
  // 그 뒤 기능·연동 설명에 나오는 언급("ollama도 지원", "PPT로도 내보내기")은 약한 근거
  const readmeSolid = (h, k) => k.pos(h.readme).some(([a, b]) => a < 300 && !inList(h.readme, a, b) && !navRun(h.readme, a, b));
  // 'paper project blog slides youtube poster' 처럼 링크 이름이 줄줄이 붙은 곳 (README에서 구분 기호가 사라진 링크 메뉴)
  const NAV = new Set(['paper', 'papers', 'project', 'page', 'blog', 'slides', 'video', 'videos', 'youtube', 'poster', 'docs', 'documentation', 'demo', 'website', 'homepage', 'discord', 'slack', 'twitter', 'x', 'wechat', 'arxiv', 'huggingface', 'hugging', 'face', 'model', 'models', 'code', 'dataset', 'datasets', 'colab', 'notebook', 'leaderboard', 'report', 'technical', 'tech', 'bilibili', 'zhihu', 'community', 'forum', 'reddit', 'linkedin', 'tiktok']);
  function navRun(s, a, b) {
    const left = s.slice(Math.max(0, a - 40), a).split(/[^a-z]+/).filter(Boolean).slice(-3);
    const right = s.slice(b, b + 40).split(/[^a-z]+/).filter(Boolean).slice(0, 3);
    return [...left, ...right].filter(w => NAV.has(w)).length >= 3;
  }
  // 무엇이든 하는 범용 앱·모음집: README에 온갖 기능이 다 나와서, README에서만 나온 언급은 그 저장소의 주제로 보지 않음
  const GENERIC = ['workspace', 'all-in-one', 'all in one', 'one-stop', 'super agent', 'superagent', 'super-agent', 'general-purpose', 'general purpose',
    'personal assistant', 'personal ai', 'ai assistant', 'ai teammate', 'teammate', 'coworker*', 'co-worker*', 'agent platform', 'agent os', 'operating system',
    'mission control', 'everything', 'swiss army', 'productivity suite', 'office suite', 'any task', 'jarvis', 'second brain', 'ai companion',
    'orchestrat*', 'harness', 'gateway', 'curated', 'collection', 'awesome', 'list of', 'resources', 'tutorial', 'course',
    '一站式', '全能', '超级', '万能', '工作台', '工作空间', '合集', '大全', '汇总', '资料', '작업공간', '워크스페이스', '만능', '슈퍼에이전트', '모음'].map(matcher);
  // 약한 키워드 둘이 이름·요약에서 가까이 붙어 나오면("clone a voice") 확실한 근거로 봄
  function nearPair(h, ks, readmeOk) {
    // README는 첫머리(300자)만 보고, 범용 앱이면 README로는 인정하지 않음
    for (const f of readmeOk ? ['name', 'summary', 'readme'] : ['name', 'summary']) {
      const ps = ks.flatMap((k, i) => k.pos(h[f]).filter(([a, b]) => (f !== 'readme' || a < 300) && !inList(h[f], a, b)).map(([a, b]) => [a, b, i])); // 나열 속 항목끼리는 제외
      for (const p of ps) for (const q of ps) if (p[2] !== q[2] && q[0] >= p[1] && q[0] - p[1] <= 25 && h[f].slice(p[1], q[0]) !== '/') return true; // shadcn/ui 같은 한 이름은 제외
    }
    return false;
  }
  // 키워드 목록 → [{raw: ~를 뗀 키워드, m: 일치 함수, pos: 위치 함수, weak}]
  const compile = terms => terms.map(t => ({ raw: t.replace(/^~/, ''), m: matcher(t), pos: finder(t), weak: t.startsWith('~') }));

  // 이름·태그·요약·README 첫머리로 범용 앱·모음집인지 판단
  // ── 설명(요약)이 스스로 밝힌 '하는 일' ──
  // README 검색은 설명이 부실한 저장소를 위한 것. 설명이 이미 '다른 일'을 한다고 말하는 저장소라면
  // README에 나온 검색어는 곁다리 기능이라고 보고 약한 근거로 낮춤 (범용 앱은 대개 이렇게 걸러짐, 낱말 목록 불필요)
  const JOB_SKIP = new Set(['MCP (외부 도구 연결)', 'Claude Code 관련', '무료', '공부·입문', '모음·목록', '스킬 (에이전트 능력 추가)', '프롬프트 잘 쓰기', '코딩 대신 해주기']);
  let JOBS = null;
  const jobList = () => JOBS || (JOBS = INTENTS.filter(x => !x.m && !JOB_SKIP.has(x.k)).map(x => {
    const strong = x.t.filter(t => !t.startsWith('~'));
    return { k: x.k, ms: strong.map(matcher), words: new Set(strong.flatMap(t => bare(t).split(/[\s-]+/))) };
  }));
  // README 첫머리가 서로 다른 분야를 몇 개나 언급하는지 (코딩·글쓰기·디자인·리서치·슬라이드·메일…) — 범용 앱일수록 넓음
  const DOMAINS = [/\b(coding|programming|software development)\b|코딩|프로그래밍/, /\b(writing|copywriting|drafts?|articles?|blog posts?|essays?)\b|글쓰기|블로그/,
    /\b(design|graphics?)\b|디자인/, /\bresearch\b|리서치|조사/, /\b(slides?|decks?|presentations?|ppt)\b|발표|슬라이드/, /\b(spreadsheets?|excel|sheets)\b|엑셀/,
    /\b(documents?|docs|pdfs?)\b|문서/, /\b(emails?|inbox|gmail)\b|메일/, /\b(marketing|sales|crm|finance|legal|accounting)\b|마케팅|영업/,
    /\b(data analysis|analytics|dashboards?|charts?)\b|데이터 분석|차트/, /\b(images?|photos?|pictures?)\b|이미지|그림|사진/, /\bvideos?\b|영상/, /\b(music|audio|voice|podcasts?)\b|음성|음악/,
    /\b(websites?|web pages?|browsing|browser)\b|웹|브라우저/, /\b(calendar|schedul\w*|meetings?)\b|일정|회의/, /\b(chat|messages?|telegram|slack|discord)\b|대화|채팅|메신저/,
    /\b(files?|folders?)\b|파일/, /\b(tasks?|todos?)\b|할 일/, /\btranslat\w*|번역/];
  const breadth = h => h._breadth ?? (h._breadth = (t => DOMAINS.filter(r => r.test(t)).length)(`${h.summary} ${h.rest} ${(h.readme || '').slice(0, 400)}`));
  const summaryJobs = h => h._jobs || (h._jobs = jobList().filter(j => j.ms.some(m => m(h.summary))).map(j => j.k));
  const isGeneric = h => { const t = `${h.name} ${h.tags} ${h.summary} ${(h.readme || '').slice(0, 300)}`; return GENERIC.some(m => m(t)); };
  function create(items) {
    const N = items.length;
    const docs = items.map(it => {
      const h = it._hay;
      // 이름의 낱말 경계를 살림: ComfyUI → comfy ui, RAGFlow → rag flow, claude_code → claude code
      const split = String(it.name || '').replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/[_.]/g, ' ').toLowerCase();
      if (!h._split) { h.name = `${h.name} ${split}`; h._split = true; }
      if (h.readme == null) h.readme = '';
      h.generic = isGeneric(h);
      h.all = `${h.name} ${h.tags} ${h.summary} ${h.rest} ${h.readme}`;
      return h;
    });
    // README 본문이 나중에 도착하면(_hay.readme 채운 뒤) 색인을 다시 만듦
    function refresh() {
      for (const h of docs) { if (h.readme == null) h.readme = ''; h.generic = isGeneric(h); h.all = `${h.name} ${h.tags} ${h.summary} ${h.rest} ${h.readme}`; }
      dfCache.clear(); analyzeCache.clear(); runCache.clear();
    }
    const dfCache = new Map();
    const df = term => {
      if (!dfCache.has(term)) { const m = matcher(term); let n = 0; for (const h of docs) if (m(h.all)) n++; dfCache.set(term, n); }
      return dfCache.get(term);
    };
    const idf = term => Math.log(1 + N / (df(term) + 1));
    let vocab = null;
    const getVocab = () => {
      if (vocab) return vocab;
      const c = new Map();
      for (const h of docs) for (const w of `${h.name} ${h.tags}`.split(/[^a-z0-9]+/)) if (w.length >= 3) c.set(w, (c.get(w) || 0) + 1);
      return (vocab = c);
    };
    function correct(tok) {
      const max = tok.length <= 5 ? 1 : 2;
      let best = null, bestD = max + 1, bestF = 0;
      for (const [w, f] of getVocab()) {
        const d = lev(tok, w, max);
        if (d < bestD || (d === bestD && f > bestF)) { best = w; bestD = d; bestF = f; }
      }
      return bestD <= max ? best : null;
    }
    // 사용자가 직접 친 영어 낱말은 앞부분 일치도 허용 (crawl → crawler, humaniz → humanizer)
    const userTerms = terms => terms.filter(t => !terms.includes(`${t}$`)).map(t => (!hasKo(t) && !/[*$]$/.test(t) && t.length >= 4 && !/\s/.test(t) ? `${t}*` : t));

    const analyzeCache = new Map();
    function analyze(q) {
      q = q.trim().toLowerCase();
      if (analyzeCache.has(q)) return analyzeCache.get(q);
      const compact = q.replace(/\s+/g, '');
      const intents = INTENTS.filter(x => x.tr.some(t => compact.includes(t)));
      const hit = intents.flatMap(x => x.tr.filter(t => compact.includes(t)));
      const groups = intents.map(x => ({ label: x.k, terms: x.t, w: 2.2, intent: true, mod: !!x.m, enum: !!x.e, nameOk: !!x.n, x: x.x }));
      const fixes = [], ignored = [];
      const seen = new Set();
      for (let raw of q.split(/[\s,/·]+/).filter(Boolean)) {
        if (STOP.has(raw)) continue;
        const tok = hasKo(raw) ? strip(raw) : raw;
        if (STOP.has(tok) || (hasKo(tok) && tok.length < 2) || seen.has(tok)) continue;
        if (hit.some(t => t.includes(tok) || tok.includes(t))) continue; // 일상 표현으로 이미 해석된 낱말
        let terms = userTerms(expand(tok));
        if (!terms.some(t => df(t))) {
          if (!hasKo(tok) && tok.length >= 4) {
            const fix = correct(tok);
            if (fix) { fixes.push([tok, fix]); terms = userTerms(expand(fix)); }
          } else if (hasKo(tok)) {
            for (let n = tok.length - 1; n >= 2; n--) { // "크롤링해줘" → "크롤링"
              const alt = userTerms(expand(tok.slice(0, n)));
              if (alt.some(t => df(t))) { terms = alt; break; }
            }
          }
        }
        if (!terms.some(t => df(t))) { ignored.push(raw); continue; }
        seen.add(tok);
        groups.push({ label: tok, terms, w: 1 });
      }
      // 실시간 GitHub 검색식
      const enWords = groups.filter(g => !g.intent).map(g => g.terms.map(bare).find(t => !hasKo(t) && t.length > 2 && !/[-_]$/.test(t)) || bare(g.terms[0])).filter(t => !hasKo(t));
      const uniq = [...new Set(enWords)];
      const live = intents.length
        ? (uniq.length ? `${uniq.join(' ')} ${intents[0].gh.split(' OR ')[0]}` : intents[0].gh)
        : uniq.join(' ');
      const res = { groups, intents: intents.map(x => x.k), fixes, ignored, live: live.trim() };
      analyzeCache.set(q, res);
      return res;
    }

    const runCache = new Map();
    // README는 설명이 짧은 저장소를 찾기 위한 보조 근거라 가중치를 낮게
    const FIELDS = [['name', 2.5], ['tags', 2], ['summary', 1.5], ['rest', 1], ['readme', 0.8]];
    function run(q) {
      const key = q.trim().toLowerCase();
      if (runCache.has(key)) return runCache.get(key);
      const a = analyze(key);
      const scores = new Map();
      scores.relaxed = [];
      scores.more = new Map(); // 근거가 약해 기본 목록에서 숨긴 결과 (화면의 '더 보기')
      scores.via = new Set();  // README에서만 근거를 찾은 결과
      if (!a.groups.length) { items.forEach(it => scores.set(it, 1)); runCache.set(key, scores); return scores; }
      const G = a.groups.map(g => ({ ...g, ks: compile(g.terms).map(k => ({ ...k, idf: idf(k.raw) })), xs: (g.x || []).map(matcher) }));
      const totalW = G.reduce((n, g) => n + g.w, 0);
      // 검색어가 다루는 일: 해석된 의도 + 사용자가 친 낱말과 겹치는 일 ('이미지' → 그림·이미지 생성)
      const userWords = new Set(G.filter(g => !g.intent).flatMap(g => g.terms.map(bare)));
      const qJobs = new Set([...G.filter(g => g.intent).map(g => g.label), ...jobList().filter(j => [...j.words].some(w => userWords.has(w))).map(j => j.k)]);
      const raw = [];
      let maxW = 0;
      for (const it of items) {
        const h = it._hay;
        let s = 0, mw = 0, mask = 0, soft = false, viaReadme = false, sidelined = false;
        let ro;
        // README를 확실한 근거로 쓸 수 있는가: 범용 앱이 아니고, 설명이 검색어와 다른 일을 한다고 말하지 않을 때
        // · 설명이 다른 일을 한다고 말하면(검색어의 일과 하나도 안 겹침) → README 언급은 곁다리 기능
        // · 설명이 하는 일을 딱히 밝히지 않는데(예: 'AI workspace for teams') README가 여러 분야를 늘어놓으면 → 범용 앱
        const readmeOk = () => ro ?? (ro = !h.generic && (sj => sj.length ? sj.some(j => qJobs.has(j)) : breadth(h) < 3)(summaryJobs(h)));
        // README에서만 나온 강한 키워드를 약하게 볼지: 첫머리가 아니면 약하게, 곁다리 기능(readmeOk 아님)이어도 약하게
        const readmeWeak = k => {
          if (!readmeSolid(h, k)) return true;
          if (readmeOk()) return false;
          sidelined = true;
          return true;
        };
        G.forEach((g, gi) => {
          // 강한 키워드가 하나 맞거나, 약한 키워드가 둘 이상 맞아야 그 뜻으로 인정
          let best = 0, sum = 0, strong = false, weakHits = 0;
          const weakKs = [];
          let onlyReadme = true;
          // 본래 용도가 다른 도구(예: PPT를 '읽는' 파서·변환기)면 이 뜻에선 모든 근거를 약하게
          const offPurpose = g.xs.some(x => x(`${h.name} ${h.tags} ${h.summary}`));
          for (const k of g.ks) {
            if (!k.m(h.all)) continue;
            let f = 0, fld = '';
            for (const [field, fw] of FIELDS) if (k.m(h[field])) { f = fw; fld = field; break; }
            if (fld !== 'readme') onlyReadme = false;
            // 이름·태그가 아닌 요약·설명에서 나열 속 항목으로만 나오면 약한 근거
            // 메신저처럼 n:1 인 뜻은 약한 키워드라도 저장소 이름에 들어 있으면(slack-bot) 확실한 근거
            const weak = offPurpose || (k.weak && !(g.nameOk && fld === 'name')) || (!k.weak && !g.enum && fld === 'readme' && readmeWeak(k)) || (!g.enum && (fld === 'summary' || fld === 'rest') && listOnly(h, k));
            const v = f * k.idf * (weak ? 0.6 : 1);
            sum += v;
            if (v > best) best = v;
            if (weak) { if (!weakKs.some(w => w.raw.startsWith(bare(k.raw)) || k.raw.startsWith(bare(w.raw)))) weakHits++; weakKs.push(k); } else strong = true; // slides·~slide 처럼 같은 낱말은 한 번만 셈
          }
          if (strong || weakHits >= 2) {
            s += (best + Math.min(sum - best, best * 1.5) * 0.5) * g.w;
            mw += g.w; mask |= 1 << gi;
            if (!strong && (offPurpose || !nearPair(h, weakKs, readmeOk()))) soft = true;
            if (!strong && onlyReadme && !readmeOk()) sidelined = true; // README의 흔한 말 두어 개로만 걸린 범용·곁다리 경우
            if (onlyReadme) viaReadme = true;
          }
        });
        if (!mw) continue;
        raw.push({ it, s, mw, mask, soft, viaReadme, sidelined });
        if (mw > maxW) maxW = mw;
      }
      // 뜻을 모두 만족하는 결과만
      let cand = raw.filter(r => r.mw >= maxW - 1e-9);
      if (maxW < totalW - 1e-9) {
        // 모두 만족하는 결과가 없으면 한 가지 조건 조합으로만 물러섬 (주식만 맞는 것과 메신저만 맞는 것을 섞지 않음)
        // 곁가지 조건(메신저·무료·한국어…)보다 본론 조건을 지키는 조합을, 그다음엔 더 잘 맞는 조합을 고름
        const byMask = new Map();
        for (const r of cand) {
          const b = byMask.get(r.mask) || { top: 0, rs: [] };
          b.rs.push(r); if (r.s > b.top) b.top = r.s;
          byMask.set(r.mask, b);
        }
        const core = m => G.reduce((n, g, i) => n + ((m >> i) & 1 && !g.mod ? g.w : 0), 0);
        const [mask, pick] = [...byMask].sort((x, y) => core(y[0]) - core(x[0]) || y[1].top - x[1].top)[0];
        cand = pick.rs;
        scores.relaxed = G.filter((g, i) => !((mask >> i) & 1)).map(g => g.label);
      }
      // 확실한 근거로 맞은 결과가 충분하면, 흔한 말 두어 개로만 걸린 결과는 뺌
      // 범용 앱·모음집을 README 언급만으로 찾은 경우는 결과가 적어도 항상 '더 보기'로
      const genericReadme = r => r.viaReadme && (r.it._hay.generic || r.sidelined);
      const solid = cand.filter(r => !r.soft && !genericReadme(r));
      const hidden = cand.filter(r => genericReadme(r) || (solid.length >= 8 && r.soft));
      if (hidden.length) cand = cand.filter(r => !hidden.includes(r));
      let top = 0;
      for (const r of [...cand, ...hidden]) {
        r.final = r.s + Math.log10(r.it.stars + 1) * 0.6 + (r.it.auto ? 0 : 0.8);
        if (r.final > top) top = r.final;
      }
      // 점수가 1위의 일부에 불과한 꼬리(우연히 걸린 결과)는 잘라냄
      // README에서만 근거를 찾은 결과는 기준을 더 높게 (1위의 35%·30% 미만이면 '더 보기'로)
      const cut = top * (G.length > 1 ? 0.3 : 0.2), cutReadme = top * (G.length > 1 ? 0.35 : 0.3);
      for (const r of cand) (r.final >= (r.viaReadme ? cutReadme : cut) ? scores : scores.more).set(r.it, r.final);
      for (const r of hidden) scores.more.set(r.it, r.final);
      for (const r of [...cand, ...hidden]) if (r.viaReadme) scores.via.add(r.it);
      runCache.set(key, scores);
      return scores;
    }
    return { analyze, run, expand, refresh };
  }

  window.SmartSearch = { create, INTENTS };
})();
