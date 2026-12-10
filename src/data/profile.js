export const profile = {
  name: 'Rajashekar Reddy Danda',
  display: 'Rajashekar Reddy',
  shortName: 'RAJASHEKAR',
  monogram: 'RR',
  role: 'AI/ML Systems Engineer & Creative Developer',
  positioning:
    'Building local-first AI infrastructure, verification engines, and tactile web experiences.',
  education: 'B.Tech CSE (AI & ML), HITAM, Hyderabad. Class of 2028.',
  base: 'Hyderabad, India',
  coords: '17°23′06″N, 78°29′12″E',
  timezone: 'Asia/Kolkata',
  availability: {
    from: 2026,
    to: 2027,
    label: 'AVAILABLE 2026-2027'
  },
  links: {
    github: 'https://github.com/rxp017',
    linkedin: 'https://www.linkedin.com/in/rajashekar-reddy-danda/',
    email: 'rajashekarreddy99668@gmail.com'
  },
  images: {
    hero: './img/gpu.jpg',
    tour: './img/lanyard.jpg',
    contact: './img/handset.jpg'
  },
  detect: {
    gpu: { label: 'gpu', conf: 0.99, box: { x: 10, y: 24, w: 82, h: 56 } },
    lanyard: { label: 'lanyard', conf: 0.95, box: { x: 26, y: 8, w: 48, h: 84 } },
    handset: { label: 'handset', conf: 0.97, box: { x: 14, y: 12, w: 72, h: 76 } }
  },
  form: {
    // Configure 'formspree' (with endpoint) or 'web3forms' (with accessKey).
    // Leave provider as null to fall back cleanly to a pre-filled mailto: draft.
    provider: null,
    endpoint: '',
    accessKey: ''
  }
};

export const chapters = [
  { code: '01', id: 'home', title: 'FORWARD PASS', meta: 'Scroll through the model' },
  { code: '02', id: 'model-card', title: 'MODEL CARD', meta: 'Who & eval rules' },
  { code: '03', id: 'work', title: 'CHECKPOINTS', meta: '8 shipped systems' },
  { code: '04', id: 'training', title: 'TRAINING RUN', meta: '4 epochs to ship' },
  { code: '05', id: 'tour', title: 'THE TOUR', meta: '9 hackathons' },
  { code: '06', id: 'receipts', title: 'RECEIPTS', meta: 'Thermal ledger' },
  { code: '07', id: 'contact', title: 'SEND A PROMPT', meta: '6 fields, live count' }
];

export const layers = [
  {
    code: '01',
    name: 'TOKENIZER',
    kind: 'tokenizer',
    stat: 'VOCAB 32,000',
    meta: 'BPE · EN / HI / TE',
    note: 'BYTE-PAIR SPLIT · ZERO CLOUD TOKENS',
    chips: ['RA', 'JAS', 'HEK', 'AR', 'LOC', 'AL', 'AI', 'SYS']
  },
  {
    code: '02',
    name: 'EMBEDDING',
    kind: 'embedding',
    stat: 'DIM 4,096',
    meta: 'DENSE VECTORS · FP16',
    note: 'SEMANTIC SPACE · HYDERABAD 2028'
  },
  {
    code: '03',
    name: 'ATTENTION ×12',
    kind: 'attention',
    stat: 'HEADS 12',
    meta: 'MULTI-HEAD SELF-ATTN',
    note: 'ROUTING SIGNAL OVER NOISE'
  },
  {
    code: '04',
    name: 'MLP',
    kind: 'mlp',
    stat: 'HIDDEN 11,008',
    meta: 'SWIGLU FEED-FORWARD',
    note: 'NON-LINEAR FEATURE MIXING'
  },
  {
    code: '05',
    name: 'RESIDUAL',
    kind: 'residual',
    stat: 'X + F(X)',
    meta: 'SKIP CONNECTION',
    note: 'PRESERVING GROUNDED FACTS'
  },
  {
    code: '06',
    name: 'LAYERNORM',
    kind: 'layernorm',
    stat: 'EPS 1E-5',
    meta: 'RMS NORMALIZATION',
    note: 'CALIBRATED CONFIDENCE'
  },
  {
    code: '07',
    name: 'LOGITS',
    kind: 'logits',
    stat: 'TEMP 0.2',
    meta: 'TOP-K VERIFIED',
    note: 'PROOF OVER ADJECTIVES',
    bars: [
      { label: 'LOCAL-FIRST', p: 0.94 },
      { label: 'VERIFIED', p: 0.88 },
      { label: 'SYSTEMS', p: 0.79 },
      { label: 'VOICE-AI', p: 0.72 },
      { label: 'HYPE-DECK', p: 0.04 }
    ]
  }
];

export const evalStatements = [
  {
    principle: 'Proof, not adjectives.',
    score: 'PASS',
    note: 'Every claim on this page links to a repo, a demo, a letter, or a clear illustrative flag.'
  },
  {
    principle: 'Latency is a feature.',
    score: 'PASS',
    note: 'Local Silero VAD, faster-whisper, and epoch cancellation keep voice turns snappy.'
  },
  {
    principle: 'Zero cloud bills is a spec, not a wish.',
    score: 'PASS',
    note: 'Quantized GGUF weights, LAN bridges, and BYOK routing run without metered traps.'
  },
  {
    principle: 'If it cannot be verified, it did not happen.',
    score: 'PASS',
    note: 'Source citations, grouped holdouts, and Lean 4 kernels beat fluent guesses.'
  }
];

export const projects = [
  {
    id: 'omnicall-v2',
    ckpt: 'ckpt-01_omnicall-v2.py',
    shortTag: 'VOICE',
    title: 'OmniCall v2',
    alias: 'LOCAL TELEPHONY VOICE AGENT',
    year: '2026',
    kind: 'Voice AI · Systems',
    credits: 'Co-built with Bhargav',
    role: 'Co-builder, Voice Pipeline & FSM Architecture',
    tagline:
      'Zero-API-cost multilingual voice-to-voice telephony agent running on a single consumer GPU.',
    problem:
      'Colleges still notify parents about attendance and detention manually or pay recurring cloud voice bills that break at campus scale and fail across Telugu, Hindi, and English callers.',
    summary:
      'A fully local voice-to-voice telephony stack built for HITAM parent attendance notifications in English, Hindi, and Telugu on one RTX 3070 (8 GB VRAM). Audio streams over Asterisk AudioSocket through Silero VAD, faster-whisper (large-v3-turbo), deterministic FSM intent routing, Gemma via llama-server, and Piper TTS with zero recurring cloud API costs.',
    architecture: [
      'Asterisk AudioSocket duplex PCM bridge with keep-alive silence frames to prevent mid-turn drops.',
      'Async audio queue using epoch-based cancellation so stale ASR transcripts never overwrite a fresh caller interruption.',
      'Deterministic finite-state machine intent classifier (acknowledge, question, unclear, decline) with decline-state race condition fix.',
      'Config-swappable STT/TTS fork built to benchmark AI4Bharat IndicConformer-600M on Telugu utterances.'
    ],
    stack: [
      { name: 'Asterisk AudioSocket', note: 'Raw TCP PCM audio bridge between PBX telephony and Python.' },
      { name: 'Silero VAD', note: 'Lightweight voice-activity detection gating speech frames in real time.' },
      { name: 'faster-whisper', note: 'CTranslate2 quantized large-v3-turbo ASR running locally on 8 GB VRAM.' },
      { name: 'Gemma (llama-server)', note: 'Local quantized GGUF inference for constrained parent Q&A turns.' },
      { name: 'Deterministic FSM', note: 'Explicit state transitions preventing runaway LLM telephony loops.' },
      { name: 'Piper TTS', note: 'Fast neural on-device speech synthesis with zero per-minute fees.' }
    ],
    chart: {
      type: 'bar',
      label: 'STACKED BAR',
      title: 'Per-turn local latency budget (stacked stages)',
      unit: 'ms',
      stacked: true,
      labels: ['EN Query', 'HI Query', 'TE Query', 'Interrupt'],
      datasets: [
        { label: 'VAD', data: [42, 45, 48, 35] },
        { label: 'ASR', data: [310, 360, 420, 240] },
        { label: 'FSM + LLM', data: [145, 165, 180, 90] },
        { label: 'Piper TTS', data: [120, 135, 150, 110] }
      ],
      illustrative: true
    },
    links: {
      repo: 'https://github.com/rxp017/OmniCall-Demo',
      repoLabel: 'Demo Repo (Browser Sim)',
      live: null
    },
    image: './img/handset.jpg',
    detect: { label: 'handset', conf: 0.97, box: { x: 14, y: 12, w: 72, h: 76 } }
  },
  {
    id: 'grounded-ai',
    ckpt: 'ckpt-02_grounded-ai.py',
    shortTag: 'VERIFY',
    title: 'GroundedAI',
    alias: 'TRUTHFORGE · VERIFICATION ENGINE',
    year: '2026',
    kind: 'Verification · RAG',
    credits: null,
    role: 'Creator, Verification Pipeline & Frontend',
    tagline:
      'Dual-mode claim verification engine auditing AI outputs against retrieved PDF sources with citation-level proof.',
    problem:
      'LLM answers about engineering specifications and compliance documents sound fluent even when fabricated. Teams need claim-by-claim evidence tied to exact source excerpts before trusting output.',
    summary:
      'TruthForge places a strict parsing and verification firewall between generative outputs and the user. It decomposes unstructured answers into atomic claims, retrieves source passages from PDF corpora via RAG, scores support level with Gemini models, and flags unsupported statements with direct citations.',
    architecture: [
      'Strict input parsing layer converting raw unstructured AI prose into discrete verifiable claims.',
      'Dual-mode audit path: fast risk scan followed by deep RAG citation verification against source PDFs.',
      'Vector retrieval pipeline indexing specification and regulatory documents with sentence embeddings.',
      'Structured verdict output mapping every claim to Supported, Partial, or Unsupported with quoted evidence.'
    ],
    stack: [
      { name: 'Python / Flask & FastAPI', note: 'API orchestration layer for document ingestion and claim verification.' },
      { name: 'Gemini API', note: 'Multi-pass verification and structured JSON verdict generation.' },
      { name: 'RAG Pipeline', note: 'Chunked PDF retrieval supplying grounded source passages per claim.' },
      { name: 'ChromaDB', note: 'Vector store indexing specification and compliance document excerpts.' },
      { name: 'TypeScript', note: 'Typed verification UI rendering side-by-side citations and diffs.' }
    ],
    chart: {
      type: 'bar',
      label: 'VERDICT BAR',
      title: 'Audited claim verdict distribution across sample batches',
      unit: 'claims',
      labels: ['Spec Doc A', 'Spec Doc B', 'Policy Set', 'Code Audit'],
      datasets: [
        { label: 'Supported', data: [34, 28, 41, 22] },
        { label: 'Partial', data: [6, 9, 5, 8] },
        { label: 'Unsupported', data: [3, 7, 2, 6] }
      ],
      illustrative: true
    },
    links: {
      repo: 'https://github.com/rxp017/truthforge-gemini',
      repoLabel: 'GitHub Repo',
      live: 'https://truthforge-gemini.vercel.app'
    },
    image: './img/magnifier.jpg',
    detect: { label: 'magnifier', conf: 0.96, box: { x: 12, y: 18, w: 76, h: 64 } }
  },
  {
    id: 'claimstress',
    ckpt: 'ckpt-03_claimstress.pdf',
    shortTag: 'EVAL',
    title: 'ClaimStress',
    alias: 'GCSP RESEARCH PROPOSAL',
    year: '2026',
    kind: 'ML Evaluation · Research',
    credits: 'GCSP Research Proposal',
    role: 'Research Proposer, Evaluation Protocol',
    tagline:
      'Claim-directed evaluation harness built to expose data leakage and validate grouped uncertainty in ML benchmarks.',
    problem:
      'Random train/test splits routinely hide near-duplicate leakage across groups, inflating headline accuracy and hiding sharp calibration collapse on unseen clusters.',
    summary:
      'Designed as a Grand Challenges Scholars Program research proposal, ClaimStress reframes model evaluation around explicit falsifiable claims. It compares random versus entity/group-aware splits, quantifies leakage sensitivity, and tracks grouped uncertainty intervals so generalization claims hold up under stress.',
    architecture: [
      'Claim schema specifying the exact generalization boundary being tested before running a single fold.',
      'Automated random-split vs grouped-split delta analyzer highlighting silent leakage inflation.',
      'Grouped uncertainty calibration checks (ECE and interval coverage) reported per domain cluster.',
      'Reproducible benchmark ledger exporting failure slices instead of a single averaged score.'
    ],
    stack: [
      { name: 'Python', note: 'Core evaluation harness, split generators, and statistical diagnostics.' },
      { name: 'Grouped CV', note: 'GroupKFold and cluster-isolated splits preventing entity overlap.' },
      { name: 'Uncertainty Metrics', note: 'Per-group calibration error and confidence-coverage curves.' },
      { name: 'Leakage Probes', note: 'Similarity and feature-correlation audits between train and holdout.' }
    ],
    chart: {
      type: 'line',
      label: 'SPLIT DELTA',
      title: 'Measured accuracy: random split vs grouped holdout across stress tiers',
      unit: '%',
      labels: ['Tier 0', 'Tier 1', 'Tier 2', 'Tier 3', 'Tier 4'],
      datasets: [
        { label: 'Random split', data: [94.2, 93.8, 92.5, 91.9, 90.8] },
        { label: 'Grouped split', data: [91.0, 86.4, 81.2, 74.5, 68.1] }
      ],
      illustrative: true
    },
    links: {
      repo: null,
      live: null
    },
    image: './img/ruler.jpg',
    detect: { label: 'ruler', conf: 0.94, box: { x: 8, y: 22, w: 84, h: 56 } }
  },
  {
    id: 'synapse-astroagent',
    ckpt: 'ckpt-04_synapse.go',
    shortTag: 'EDGE',
    title: 'Synapse',
    alias: 'ASTROAGENT · EDGE MESH AGENT',
    year: '2026',
    kind: 'Edge AI · Distributed',
    credits: null,
    role: 'Creator, Native Engine & Agent Orchestration',
    tagline:
      'Distributed brain-and-node mesh AI agent engineered for Android via Termux with deterministic ephemeris math.',
    problem:
      'LLMs hallucinate precise orbital calculations and break when tied strictly to desktop servers. Combining deterministic math engines with lightweight edge nodes keeps answers accurate and portable.',
    summary:
      'Synapse (AstroAgent) splits probabilistic reasoning from deterministic celestial computation. Built to run natively on Android inside Termux using a Go mesh layer alongside a deterministic ephemeris engine and Gemini API / LangGraph state orchestration, it streams structured tool execution and reflections cleanly over SSE.',
    architecture: [
      'Brain-and-node split allowing lightweight Android/Termux nodes to coordinate tool execution.',
      'Deterministic native ephemeris math engine computing exact planetary coordinates before LLM synthesis.',
      'Explicit state-machine intent router gating when to invoke math tools versus direct conversational synthesis.',
      'Server-Sent Events (SSE) token and tool-lifecycle streaming for responsive UI feedback.'
    ],
    stack: [
      { name: 'Go', note: 'Low-overhead native node runtime suited for Android/Termux execution.' },
      { name: 'Termux (Android)', note: 'Pocket Linux environment hosting local mesh services without cloud lock-in.' },
      { name: 'Deterministic Ephemeris', note: 'Exact celestial math preventing numerical hallucinations.' },
      { name: 'Gemini API', note: 'Structured synthesis and intent classification over verified tool outputs.' },
      { name: 'LangGraph / SSE', note: 'Stateful routing graph with real-time token and tool-event streaming.' }
    ],
    chart: {
      type: 'bar',
      label: 'NODE LATENCY',
      title: 'Median node response latency by pipeline stage',
      unit: 'ms',
      labels: ['Intent Node', 'Ephemeris Calc', 'Mesh Sync', 'LLM First Token'],
      datasets: [
        { label: 'Termux Edge Node', data: [48, 195, 62, 340] },
        { label: 'Desktop Local', data: [29, 130, 38, 285] }
      ],
      illustrative: true
    },
    links: {
      repo: 'https://github.com/rxp017/AstroAgent',
      repoLabel: 'GitHub Repo',
      live: null
    },
    image: './img/phone.jpg',
    detect: { label: 'phone', conf: 0.98, box: { x: 16, y: 18, w: 68, h: 64 } }
  },
  {
    id: 'wardrop',
    ckpt: 'ckpt-05_wardrop.py',
    shortTag: 'LAN',
    title: 'Wardrop',
    alias: 'LOCAL CLIPBOARD & FILE BRIDGE',
    year: '2026',
    kind: 'Local-First · Networking',
    credits: 'Built & tested with Rohith',
    role: 'Co-builder, FastAPI Sync & React PWA',
    tagline:
      'Zero-friction universal clipboard and file bridge syncing Windows PCs and phones over local Wi-Fi.',
    problem:
      'Moving links, snippets, and files between a Windows workstation and a phone usually means messaging yourself on chat apps, fighting cables, or uploading private files through third-party clouds.',
    summary:
      'Built and tested with Rohith, Wardrop pairs a lightweight FastAPI server on Windows with an installable React PWA on mobile. Both devices discover and exchange clipboard payloads and binary files directly over LAN, fast and private with zero accounts or cloud hops.',
    architecture: [
      'FastAPI local-network hub streaming chunked binary uploads and instant clipboard sync events.',
      'Installable React PWA requiring zero app-store install on Android or iOS browsers.',
      'QR-code LAN handshake binding phone and desktop sessions in seconds on the same subnet.',
      'Zero external cloud relay: payloads stay strictly inside the local router.'
    ],
    stack: [
      { name: 'FastAPI', note: 'Async Python backend serving LAN file streams and clipboard endpoints.' },
      { name: 'React PWA', note: 'Mobile-first progressive web client with instant share-sheet ergonomics.' },
      { name: 'Local LAN Sync', note: 'Direct subnet transfer bypassing cloud storage limits and latency.' },
      { name: 'WebSockets', note: 'Real-time push notification when desktop or phone clipboard changes.' }
    ],
    chart: {
      type: 'line',
      label: 'THROUGHPUT',
      title: 'LAN transfer throughput across payload sizes',
      unit: 'MB/s',
      labels: ['1 MB', '10 MB', '50 MB', '150 MB', '500 MB'],
      datasets: [
        { label: 'Wardrop LAN', data: [14, 32, 46, 51, 53] },
        { label: 'Cloud Relay Ref', data: [4, 7, 9, 10, 10] }
      ],
      illustrative: true
    },
    links: {
      repo: null,
      live: null
    },
    image: './img/clipboard.jpg',
    detect: { label: 'clipboard', conf: 0.95, box: { x: 18, y: 10, w: 64, h: 80 } }
  },
  {
    id: 'ideagraph',
    ckpt: 'ckpt-06_ideagraph.tsx',
    shortTag: 'TOOL',
    title: 'IdeaGraph',
    alias: 'IDEAFORGE_V2 · ARCHITECTURE WORKSPACE',
    year: '2026',
    kind: 'Creative Tool · Systems Design',
    credits: null,
    role: 'Creator, Backend Blueprint Engine & Tactile UI',
    tagline:
      'Tactile skeuomorphic software architecture workspace turning raw project constraints into structured system designs.',
    problem:
      'Early project ideation usually dissolves into messy chat transcripts instead of concrete component graphs, API contracts, and explicit trade-offs.',
    summary:
      'IdeaGraph (IdeaForge_v2) turns constraint inputs (budget, latency targets, team size, and deployment model) into inspectable technical blueprints. A React tactile canvas lets builders manipulate architectural blocks while a FastAPI backend validates dependencies and generates structured specs.',
    architecture: [
      'Constraint-first intake schema forcing explicit non-goals and resource ceilings before architecture generation.',
      'FastAPI blueprint synthesizer emitting structured JSON graphs of services, data stores, and failure modes.',
      'Tactile React node workspace designed around physical hardware controls rather than generic chat bubbles.',
      'Exportable architecture markdown and component checklists ready for repo scaffolding.'
    ],
    stack: [
      { name: 'React', note: 'Interactive workspace for inspecting and editing system nodes.' },
      { name: 'FastAPI', note: 'Structured blueprint generation and schema validation backend.' },
      { name: 'Graph Schema', note: 'Typed service/edge representation catching cyclic or missing dependencies.' },
      { name: 'JSON Contracts', note: 'Deterministic structured outputs separating prose from system topology.' }
    ],
    chart: {
      type: 'radar',
      label: 'COVERAGE RADAR',
      title: 'Blueprint coverage score by engineering dimension',
      unit: '/100',
      labels: ['Topology', 'Data Flow', 'Failure Modes', 'Cost Cap', 'API Spec', 'Test Plan'],
      datasets: [
        { label: 'IdeaGraph Output', data: [92, 88, 84, 90, 86, 78] },
        { label: 'Raw Prompt Baseline', data: [65, 58, 40, 45, 55, 35] }
      ],
      illustrative: true
    },
    links: {
      repo: null,
      live: null
    },
    image: './img/blueprint.jpg',
    detect: { label: 'blueprint', conf: 0.93, box: { x: 10, y: 14, w: 80, h: 72 } }
  },
  {
    id: 'helpdesk-ai',
    ckpt: 'ckpt-07_helpdesk-ai.js',
    shortTag: 'BOT',
    title: 'HELPDESKAI',
    alias: 'CAMPUS CONVERSATIONAL ROUTER',
    year: '2026',
    kind: 'Hybrid NLP · Telegram',
    credits: 'Team 6 · Academic PBL, with A. Akshaya, D. Sowmya, G. Teja Sathya',
    role: 'Team 6 Member, Hybrid Routing & Backend Architecture',
    tagline:
      'Dual-bot Telegram campus helpdesk combining MySQL FULLTEXT lookup, NLP intent routing, and BYOK Gemini RAG.',
    problem:
      'Students flood campus administration with repetitive circular and schedule questions, while centralized LLM chatbots incur token bills colleges will not fund and hallucinate official rules.',
    summary:
      'Built as part of Team 6 (Academic PBL) with A. Akshaya, D. Sowmya, and G. Teja Sathya, HELPDESKAI separates faculty circular ingestion from student queries using two Telegram bots and a 3-tier hybrid router, resolving deterministic FAQs at sub-millisecond speed before falling back to student-supplied BYOK Gemini RAG.',
    architecture: [
      'Dual-bot split: write-only Admin Bot with OCR circular extraction and read-only Student Bot.',
      'Tier 1 MySQL FULLTEXT index handling exact institutional rules with zero LLM tokens or hallucination risk.',
      'Tier 2 NLP intent classifier routing ambiguous queries to structured handlers.',
      'Tier 3 Bring-Your-Own-Key (BYOK) Gemini RAG fallback grounded strictly in faculty-uploaded circulars ($0 college API bill).'
    ],
    stack: [
      { name: 'Node.js / Async Backend', note: 'High-volume webhook and Telegram bot orchestration.' },
      { name: 'Telegram Bot API', note: 'Zero-install dual-bot interface for students and faculty.' },
      { name: 'MySQL FULLTEXT', note: 'Deterministic Tier-1 keyword retrieval for official rules.' },
      { name: 'OCR Pipeline', note: 'Extracts searchable text from scanned PDF and image circulars.' },
      { name: 'BYOK Gemini RAG', note: 'Grounded generative fallback funded by user free-tier keys.' }
    ],
    chart: {
      type: 'doughnut',
      label: 'ROUTING SHARE',
      title: 'Campus query resolution share by routing tier',
      unit: '%',
      labels: ['Tier 1 · Rule / FULLTEXT', 'Tier 2 · NLP Intent', 'Tier 3 · BYOK LLM RAG'],
      datasets: [
        { label: 'Share', data: [58, 24, 18] }
      ],
      illustrative: true
    },
    links: {
      repo: 'https://github.com/rxp017/helpdesk-ai',
      repoLabel: 'GitHub Repo',
      live: null
    },
    image: './img/planes.jpg',
    detect: { label: 'planes', conf: 0.91, box: { x: 12, y: 14, w: 76, h: 72 } }
  },
  {
    id: 'lean-mcts-prover',
    ckpt: 'ckpt-08_lean-mcts.lean',
    shortTag: 'PROVER',
    title: 'Lean 4 + MCTS',
    alias: 'FORMAL THEOREM-PROVING ENGINE',
    year: '2026',
    kind: 'Formal Verification · Search',
    credits: null,
    role: 'Creator, Windows LeanDojo Patches & MCTS Loop',
    tagline:
      'Native Windows Monte Carlo Tree Search loop coupled directly to the Lean 4 proof assistant.',
    problem:
      'Formal verification harnesses like LeanDojo assume Unix process semantics and fail immediately on native Windows due to file locks, missing pexpect.spawn, and CP1252 Unicode crashes on logic glyphs.',
    summary:
      'A programmatic bridge pairing Monte Carlo Tree Search and round-robin Gemini tactic generation with the Lean 4 compiler on native Windows. Every candidate tactic is checked by the Lean kernel: rejected branches trigger a stateful Hermes backtracking stack instead of silent hallucinated proofs.',
    architecture: [
      'Patched LeanDojo file lifecycle releasing Windows write-locks (WinError 32) before spawning Lean.',
      'Replaced Unix pexpect.spawn checks with PopenSpawn .poll() and .returncode lifecycle hooks.',
      'Forced UTF-8 standard streams and tempfiles so Lean logic glyphs never crash Windows consoles.',
      'Hermes backtracking stack plus round-robin Gemini model rotation to navigate rate limits during tree search.'
    ],
    stack: [
      { name: 'Lean 4', note: 'Formal proof assistant kernel acting as an unforgiving truth oracle.' },
      { name: 'MCTS Search Queue', note: 'Tree exploration expanding and scoring proof tactic states.' },
      { name: 'LeanDojo (Patched)', note: 'Custom Windows-compatible REPL bridge with lock and process fixes.' },
      { name: 'Hermes Backtrack', note: 'Stateful undo stack reverting dead-end proof branches cleanly.' },
      { name: 'Python + Gemini', note: 'Tactic proposal engine with round-robin quota management.' }
    ],
    chart: {
      type: 'line',
      label: 'PROOFS CLOSED',
      title: 'Cumulative theorems closed vs MCTS rollout budget',
      unit: 'proofs',
      labels: ['16', '32', '64', '128', '256'],
      datasets: [
        { label: 'MCTS + Hermes', data: [4, 9, 15, 22, 27] },
        { label: 'Linear Greedy', data: [3, 5, 7, 8, 9] }
      ],
      illustrative: true
    },
    links: {
      repo: 'https://github.com/rxp017/lean-mcts-windows',
      repoLabel: 'GitHub Repo',
      live: null
    },
    image: './img/chalk.jpg',
    detect: { label: 'chalk', conf: 0.96, box: { x: 10, y: 20, w: 80, h: 62 } }
  }
];

export const lab = [
  {
    title: 'Slate Release Desk',
    year: '2026',
    line: 'YouTube release-kit generator for AI film & music studios. Plain JS with strict JSON retry and built-in fallback writer.',
    repo: 'https://github.com/rxp017/slate-release-desk',
    live: 'https://slate-release-desk.vercel.app'
  },
  {
    title: 'Rules Live (One More Try)',
    year: '2026',
    line: '3D marble race where gravity, wind, and grip update live every 2.5s via Flagsmith feature flags (Toggle Wars Track 01).',
    repo: 'https://github.com/rxp017/one-more-try',
    live: 'https://one-more-try-lyart.vercel.app'
  },
  {
    title: 'DoubtSahayak',
    year: '2026',
    line: 'Multilingual GATE doubt solver (Telugu, Hindi, English) grounded in a 933-entry GATE 2027 syllabus knowledge base.',
    repo: 'https://github.com/rxp017/DoubtSahayak',
    live: 'https://doubt-sahayak.vercel.app'
  },
  {
    title: 'AuraRoute (AMD Hackathon)',
    year: '2026',
    line: 'Token-efficient Track 1 agent routing 19 tasks to local Qwen2.5-1.5B (GGUF) with audited Fireworks API fallback.',
    repo: 'https://github.com/rxp017/amd-hackathon-auraroute',
    live: null
  },
  {
    title: 'NIDA Intrusion Detection Agent',
    year: '2026',
    line: 'Team of 3. Explainable UNSW-NB15 review queue (XGBoost + Isolation Forest + TreeSHAP) cutting false positives from 33.41% to 4.52% on held-out replay.',
    repo: 'https://github.com/rxp017/Network_intrusion_detection_agent',
    live: null
  },
  {
    title: 'Real-Time Gen AI Support Bot',
    year: '2026',
    line: 'Policy-grounded customer service app with multilingual Tesseract OCR (EN/HI/TE/ES), document checks, and ticket routing.',
    repo: 'https://github.com/rxp017/Real_Time_Gen_AI_Customer_Service_Bot',
    live: null
  }
];

export const pipeline = [
  {
    code: '01',
    epoch: 'EPOCH 01/04',
    title: 'HYPOTHESIS & BENCHMARK',
    short: 'I define the failure mode before writing a single line.',
    body: "I start every build with a falsifiable constraint: a latency ceiling, a VRAM cap, a false-positive threshold, or a leakage probe. If I can't measure success on a holdout test, I cut the scope.",
    status: 'INITIALISING · LR 3e-4'
  },
  {
    code: '02',
    epoch: 'EPOCH 02/04',
    title: 'ARCHITECTURE & PROTOTYPE',
    short: 'I separate deterministic rules from probabilistic models.',
    body: 'I let state machines, parsers, math kernels, and SQL indexes do the deterministic work. LLMs only run where language is actually ambiguous, wrapped in strict JSON contracts and explicit fallback paths.',
    status: 'EPOCH 2 · LOSS FALLING'
  },
  {
    code: '03',
    epoch: 'EPOCH 03/04',
    title: 'LOCAL-FIRST EXECUTION',
    short: 'I prove it runs without a recurring cloud meter.',
    body: 'I run quantized local inference (GGUF, llama.cpp, faster-whisper, Piper), LAN sync, and zero-key browser builds first. I treat cloud APIs as audited fallbacks, never unbudgeted dependencies.',
    status: 'EPOCH 3 · LOCAL LOCKED'
  },
  {
    code: '04',
    epoch: 'EPOCH 04/04',
    title: 'STRESS TEST & SHIP',
    short: 'I audit race conditions, document limits, and ship clean.',
    body: 'I replay adversarial edge cases, patch silent routing failures and timeouts, and publish what the system cannot do alongside what it can. What I ship comes with receipts, not marketing adjectives.',
    status: 'CONVERGED · SHIPPING'
  }
];

export const tour = [
  { date: '2026.11.14', event: 'NASA SPACE APPS CHALLENGE', host: 'MEDCHAL · GALACTIC PROBLEM SOLVER' },
  { date: '2026', event: 'BHARATIYA ANTARIKSH HACKATHON', host: 'ISRO · TEAM LEAD ("REBELLION")' },
  { date: '2026', event: 'AMD DEVELOPER HACKATHON: ACT II', host: 'TRACK 1 · TOKEN-EFFICIENT AGENT' },
  { date: '2026', event: 'HACKWITHHYDERABAD 2.0', host: 'HYDERABAD' },
  { date: '2026', event: 'HACK WITH INDIA', host: 'NATIONAL CIRCUIT' },
  { date: '2026', event: 'HACK YOUR PATH 7.0', host: 'NATIONAL CIRCUIT' },
  { date: '2026', event: 'KL HACKATHON', host: 'KL UNIVERSITY' },
  { date: '2026', event: 'OPENAI BUILD WEEK', host: 'PROTOTYPING SPRINT' },
  { date: '2026', event: 'HACKER HOUSE GOA 26', host: 'GOA · BUILDER HOUSE' }
];

export const receipts = [
  {
    date: '2026.10',
    issuer: 'ELEVANCESKILLS',
    title: 'Data Science Intern (Experience Letter, Training & Internship Certs, LOR)',
    type: 'INTERNSHIP',
    note: 'Oct 13 to Oct 26, 2026. Completed with LOR.'
  },
  {
    date: '2026.08',
    issuer: 'CODEALPHA',
    title: 'Full Stack Development Intern (Node.js, Express, MongoDB, React, Socket.io)',
    type: 'INTERNSHIP',
    note: 'Jul 20 to Aug 20, 2026. Completed with Certificate & LOR.'
  },
  {
    date: '2026',
    issuer: 'GOLDMAN SACHS',
    title: '2026 APAC Insight Series (Engineering & Quant Strats Tracks)',
    type: 'PROGRAM',
    note: 'Selected participant across Engineering & Quant Strats.'
  },
  {
    date: '2026',
    issuer: 'ANTHROPIC',
    title: 'Claude Partner Network (HITAM) & Anthropic Academy (4 Courses)',
    type: 'PROGRAM',
    note: 'Anthropic API, Claude Code in Action, Intro to MCP, Intro to Agent Skills.'
  },
  {
    date: '2026.01',
    issuer: 'AWS APAC · FORAGE',
    title: 'Solutions Architecture Job Simulation',
    type: 'PROGRAM',
    note: 'Jan 14, 2026. Scalable hosting architecture design.'
  },
  {
    date: '2026.01',
    issuer: 'ELECTRONIC ARTS · FORAGE',
    title: 'Software Engineering Job Simulation',
    type: 'PROGRAM',
    note: 'Jan 15, 2026. Feature proposal, C++ class design, live bugfix.'
  },
  {
    date: '2026.11',
    issuer: 'NASA SPACE APPS',
    title: '2026 NASA Space Apps Challenge (Medchal)',
    type: 'HACKATHON',
    note: 'Nov 14-15, 2026. Galactic Problem Solver.'
  },
  {
    date: '2026',
    issuer: 'ISRO',
    title: 'Bharatiya Antariksh Hackathon 2026 (Team Lead, "Rebellion")',
    type: 'HACKATHON',
    note: 'Solar Flare Forecasting using Aditya-L1 SoLEXS/HEL1OS data.'
  },
  {
    date: '2026',
    issuer: 'AMD',
    title: 'AMD Developer Hackathon: ACT II',
    type: 'HACKATHON',
    note: 'Token-efficient local Qwen2.5-1.5B (GGUF) + Fireworks API router.'
  },
  {
    date: '2026',
    issuer: 'INDIA HACKATHON CIRCUIT',
    title: 'HackWithHyderabad 2.0 · Hack With India · Hack Your Path 7.0 · KL Hackathon',
    type: 'HACKATHON',
    note: 'National and regional build sprints.'
  },
  {
    date: '2026',
    issuer: 'BUILDER SPRINTS',
    title: 'OpenAI Build Week · Hacker House Goa 26',
    type: 'HACKATHON',
    note: 'Rapid prototyping & AI systems sprints.'
  },
  {
    date: '2026.03',
    issuer: 'H2O.AI UNIVERSITY',
    title: 'Create Your Own AI Agent with h2oGPTe (90% Score)',
    type: 'CERT',
    note: 'Mar 14, 2026.'
  },
  {
    date: '2026',
    issuer: 'GOOGLE CLOUD SKILLS',
    title: 'Gemini Enterprise App · Gen AI · LLMs · Responsible AI · Cloud Compute',
    type: 'CERT',
    note: '5 Google Cloud Skill & Completion Badges.'
  },
  {
    date: '2026',
    issuer: 'IBM SKILLSBUILD',
    title: 'Machine Learning · Data Analysis with Python · Project Management',
    type: 'CERT',
    note: 'IBM SkillsBuild badges.'
  },
  {
    date: '2026.07',
    issuer: 'UNSTOP · CAMPUSCREW',
    title: 'AI ML Mastery & QuizOff 2026',
    type: 'CERT',
    note: 'Jul 19, 2026. Course completion & national AI quiz.'
  },
  {
    date: '2026.09',
    issuer: 'LABMENTIX',
    title: 'Internship Common Aptitude Test (LCAT)',
    type: 'CERT',
    note: 'Sep 30, 2026.'
  }
];
