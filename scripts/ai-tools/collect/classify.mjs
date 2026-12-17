// 자동 수집 저장소를 토픽·이름·설명으로 분류합니다 (규칙 기반).
const has = (set, ...ks) => ks.some(k => set.has(k));

export function classify(r) {
  const topics = new Set((r.topics || []).map(t => t.toLowerCase()));
  const name = r.full_name.split('/')[1].toLowerCase();
  const desc = (r.description || '').toLowerCase();
  const text = `${name} ${desc} ${[...topics].join(' ')}`;
  const re = rx => rx.test(text);

  // 이름(3점) > 설명(2점) > 토픽(1점) 순으로 점수를 매겨 가장 높은 분류를 고릅니다. 동점이면 아래 순서가 우선.
  const RULES = [
    ['resource', ['awesome', 'awesome-list', 'tutorial', 'tutorials', 'course', 'book', 'learning-resources', 'roadmap', 'interview', 'guide'], /^awesome|tutorial|course|guide|handbook|cookbook|learn/, /\b(curated list|collection of|tutorials?|course|lessons|guide|cookbook|from scratch|interview|roadmap|handbook)\b/],
    ['mcp', ['mcp', 'mcp-server', 'mcp-servers', 'model-context-protocol', 'modelcontextprotocol'], /(^|[-_])mcp($|[-_])/, /\bmcp\b|model context protocol/],
    ['skill', ['claude-skills', 'agent-skills', 'skills', 'agentskills'], /skill/, /\bskills?\b/],
    ['plugin', ['claude-code-plugin', 'vscode-extension', 'chrome-extension', 'browser-extension', 'obsidian-plugin', 'neovim-plugin', 'plugin', 'extension', 'jetbrains-plugin'], /plugin|extension/, /\b(plugin|extension|add-?on)\b/],
    ['coding-agent', ['coding-agent', 'ai-coding', 'code-generation', 'copilot', 'coding-assistant', 'vibe-coding', 'ai-pair-programming', 'code-assistant'], /coder|coding/, /coding (agent|assistant)|pair programm|code generation|software engineer/],
    ['media', ['stable-diffusion', 'diffusion', 'diffusion-models', 'text-to-image', 'image-generation', 'video-generation', 'text-to-video', 'text-to-speech', 'tts', 'speech-recognition', 'asr', 'speech-to-text', 'voice-cloning', 'whisper', 'comfyui', 'image-editing', 'music-generation', 'speech-synthesis', 'face-swap'], /diffusion|tts|voice|video|image|audio|speech|whisper|sd-/, /\b(images?|videos?|speech|voice|tts|audio|music|diffusion|face|text-to-\w+|asr|transcri\w+)\b/],
    ['data', ['rag', 'retrieval-augmented-generation', 'vector-database', 'vector-search', 'embeddings', 'web-scraping', 'crawler', 'scraper', 'ocr', 'pdf', 'document-parser', 'knowledge-graph', 'knowledge-base', 'search-engine'], /rag|crawl|scrap|ocr|pdf|doc|vector|graph/, /\b(rag|retrieval|crawl\w*|scrap\w*|ocr|pdf|documents?|knowledge graph|vector|embeddings?)\b/],
    ['runtime', ['llm-inference', 'inference', 'inference-engine', 'ollama', 'llamacpp', 'llama-cpp', 'local-llm', 'quantization', 'fine-tuning', 'finetuning', 'lora', 'llm-serving', 'gguf', 'mlx', 'training', 'llm-training', 'rlhf'], /infer|serve|serving|tune|train|llama|gguf|mlx/, /\b(inference|fine-?tun\w*|serving|quantiz\w*|training|train)\b/],
    ['model', ['pretrained-models', 'foundation-models', 'open-weights'], /^(qwen|llama|deepseek|glm|ernie|gemma|mistral|phi|yi|baichuan|internlm|minicpm)/, /\b(foundation models?|model series|open-?weights?|checkpoints?|pretrained (language )?models?|official (repo|repository|implementation|code))\b/],
    ['framework', ['framework', 'sdk', 'library', 'agent-framework', 'multi-agent', 'multi-agent-systems', 'langchain', 'llm-framework', 'agentic-framework', 'python-library'], /sdk|framework|lib|kit$/, /\b(framework|sdk|library|toolkit|gateway|python package|api for)\b/],
    ['app', ['chatbot', 'chat-ui', 'webui', 'web-ui', 'no-code', 'low-code', 'workflow-automation', 'desktop-app', 'self-hosted', 'chatgpt-app', 'electron', 'chat-application'], /chat|ui$|app$|studio|desktop/, /\b(chat ui|web ?ui|desktop app|self-hosted|no-code|low-code|interface|client|app)\b/],
    ['agent', ['ai-agent', 'ai-agents', 'agents', 'agent', 'autonomous-agents', 'agentic-ai', 'computer-use', 'browser-automation', 'browser-use'], /agent|bot|assistant|claw/, /\b(agents?|autonomous|assistant|bots?)\b/],
  ];
  let cat = 'other', best = 0;
  for (const [c, tps, nameRx, descRx] of RULES) {
    const sc = (nameRx.test(name) ? 3 : 0) + (descRx.test(desc) ? 2 : 0) + (tps.some(t => topics.has(t)) ? 1 : 0);
    if (sc > best) { best = sc; cat = c; }
  }

  const goals = [];
  const g = (k, ok) => ok && goals.push(k);
  g('coding', cat === 'coding-agent' || has(topics, 'claude-code', 'codex', 'cursor', 'code-review', 'developer-tools', 'devtools') || re(/\b(coding|code review|developer)\b/));
  g('context', has(topics, 'context-engineering', 'memory', 'token-optimization', 'context') || re(/\b(context window|tokens?|memory|cost)\b/));
  g('local', has(topics, 'local-llm', 'ollama', 'llamacpp', 'llama-cpp', 'offline', 'self-hosted', 'gguf', 'privacy') || re(/\b(local(ly)?|offline|on-device|self-hosted)\b/));
  g('automation', has(topics, 'automation', 'workflow-automation', 'workflow', 'rpa', 'n8n', 'zapier') || re(/\bautomat/));
  g('browser', has(topics, 'browser-automation', 'computer-use', 'browser-use', 'playwright', 'puppeteer', 'gui-agent') || re(/\b(browser|computer use|gui)\b/));
  g('docs', has(topics, 'rag', 'retrieval-augmented-generation', 'pdf', 'ocr', 'document', 'knowledge-base', 'markdown') || re(/\b(rag|pdf|document|knowledge)\b/));
  g('crawl', has(topics, 'web-scraping', 'crawler', 'scraper', 'scraping', 'web-crawler') || re(/\b(crawl|scrap)/));
  g('image', cat === 'media' && (has(topics, 'stable-diffusion', 'diffusion', 'diffusion-models', 'text-to-image', 'image-generation', 'video-generation', 'text-to-video', 'comfyui', 'image-editing', 'face-swap') || re(/\b(image|video|diffusion)\b/)));
  g('voice', has(topics, 'tts', 'text-to-speech', 'speech-recognition', 'asr', 'speech-to-text', 'voice-cloning', 'whisper', 'voice', 'speech-synthesis') || re(/\b(speech|voice|tts|asr)\b/));
  g('finance', has(topics, 'finance', 'trading', 'quantitative-finance', 'stock', 'crypto', 'fintech', 'quant') || re(/\b(trading|finance|financial|stock)\b/));
  g('security', has(topics, 'security', 'pentesting', 'penetration-testing', 'red-team', 'cybersecurity', 'hacking', 'vulnerability') || re(/\b(security|pentest|red team|vulnerab)/));
  g('train', has(topics, 'fine-tuning', 'finetuning', 'lora', 'training', 'llm-training', 'rlhf', 'reinforcement-learning', 'pretraining') || re(/\b(fine-?tun|training|train)\b/));
  g('design', has(topics, 'design', 'ui', 'ux', 'figma', 'ui-design', 'frontend') || re(/\b(design|figma|ui\/ux)\b/));
  g('research', has(topics, 'research', 'deep-research', 'research-tool', 'arxiv', 'search') || re(/\b(research|deep research)\b/));
  g('build', ['framework', 'mcp'].includes(cat) || has(topics, 'sdk', 'api', 'framework', 'llmops', 'agent-framework'));
  g('learn', cat === 'resource');
  g('chat', has(topics, 'chatbot', 'chatgpt', 'chat', 'assistant', 'chat-ui', 'personal-assistant') || re(/\b(chat|assistant)\b/));

  const platforms = [];
  const p = (label, ok) => ok && platforms.push(label);
  p('Claude Code', has(topics, 'claude-code', 'claude-code-plugin', 'claudecode') || re(/claude code|claude-code/));
  p('Codex', has(topics, 'codex', 'codex-cli', 'openai-codex') || re(/\bcodex\b/));
  p('Cursor', has(topics, 'cursor', 'cursor-ai', 'cursorrules') || re(/\bcursor\b/));
  p('VS Code', has(topics, 'vscode', 'vscode-extension', 'visual-studio-code') || re(/\bvs ?code\b/));
  p('Gemini CLI', has(topics, 'gemini-cli') || re(/gemini cli|gemini-cli/));
  p('OpenCode', has(topics, 'opencode') || re(/\bopencode\b/));
  p('Copilot', has(topics, 'copilot', 'github-copilot') || re(/\bcopilot\b/));
  p('JetBrains', has(topics, 'jetbrains', 'intellij') || re(/\bjetbrains\b/));
  p('Claude Desktop', has(topics, 'claude-desktop') || re(/claude desktop/));
  p('Ollama', has(topics, 'ollama') || re(/\bollama\b/));

  return { cat, goals: [...new Set(goals)], platforms };
}
