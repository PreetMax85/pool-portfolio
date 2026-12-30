// Everything the site says about Preet lives in this file. Edit here; every look and mode updates.

export const me = {
  name: 'Preet Jain',
  role: 'Software engineer working on agentic AI and full‑stack products',
  intro: 'I build agents that have to be right, and the full-stack products around them. Three internships so far, and a Bachelor of Engineering in Information Technology due in 2027.',
  email: 'preetjain2200@gmail.com',
  links: [
    ['GitHub', 'https://github.com/PreetMax85'],
    ['LinkedIn', 'https://linkedin.com/in/preetjain2200/'],
    ['preetjain.com', 'https://preetjain.com/'],
  ],
};

const gh = r => ['Source on GitHub', 'https://github.com/PreetMax85/' + r];

const items = {
  1: { name: 'trace', kind: 'Project', line: 'Finds the GST at risk in a month of Razorpay settlements.',
    question: 'This AI agent checks tax, but it never does the sums. So what is it for?',
    answer: 'The leftovers. Arithmetic produces every figure. The model only sorts records arithmetic can’t resolve.',
    points: ['A four-layer agent workflow (detect, investigate, explain, act) that reconciles Razorpay settlements against GSTR-2B.',
      'Plain arithmetic produces every figure. The model only classifies the records that arithmetic cannot resolve, through an MCP tool-calling loop.',
      'Citations to records that are not in the batch get flagged on screen, and every drafted email, GSTR-3B flag and Tally entry is checked against source figures before a person approves it.'],
    stack: ['TypeScript', 'Next.js', 'Vercel AI SDK', 'Claude', 'PostgreSQL', 'Drizzle'],
    links: [['Open trace', 'https://trace-zeta-three.vercel.app/'], gh('trace')] },
  2: { name: 'lecturelens', kind: 'Project', line: 'Ask a course a question. Get the exact lesson and timestamp.',
    question: 'A course in 1,955 pieces, and one question. How many pieces reach the answer?',
    answer: 'Five at most. Search finds ten, a second pass keeps the best.',
    points: ['Open-source question answering over course subtitles: 1,955 chunks indexed locally, with zero embedding API cost.',
      'Retrieval runs in stages: off-topic guardrails, follow-up resolution, HyDE query expansion, then an LLM rerank from 10 passages to the best 5 or fewer.',
      'Every answer points to the lesson and timestamp it came from.'],
    stack: ['Node.js', 'Qdrant', 'Transformers.js', 'Gemini', 'React'], links: [gh('lecturelens')] },
  3: { name: 'formforge', kind: 'Project', line: 'A drag-and-drop form builder that feels like a game engine inspector.',
    question: 'You tick a box and a question appears. Then the box disappears. Does the question stay?',
    answer: 'No. A rule on a hidden field counts as false. The server checks too.',
    points: ['Ten field types, eight visual themes and conditional logic that the server validates too.',
      'Type safety from database to browser with tRPC and shared Zod schemas, in a Turborepo monorepo.',
      'Funnel analytics show where people drop off, question by question.'],
    stack: ['TypeScript', 'Next.js', 'tRPC', 'Express', 'Drizzle', 'PostgreSQL'],
    links: [['Open formforge', 'https://formforge.jdevs.codes'], gh('formforge')] },
  4: { name: 'commonplace', kind: 'Project', line: 'A research notebook whose citations jump to the exact page or second.',
    question: 'An AI says William James wrote it. How do you know he did?',
    answer: 'You tap the number. The source opens at the exact page.',
    points: ['Upload PDFs, web pages, YouTube videos and transcripts into separate notebooks, then ask questions across them.',
      'Answers stream in with clickable citations that open the source at the right page, timestamp or passage.'],
    stack: ['Next.js', 'Supabase', 'pgvector', 'Groq'],
    links: [['Open commonplace', 'https://commonplace-lm.vercel.app'], gh('commonplace')] },
  5: { name: 'hexathlon', kind: 'Project', line: 'A gym for the small skills behind hex-board trading games.',
    question: 'Red numbers come up the most. Should you always build on one?',
    answer: 'No. A corner earns from all three hexes it touches. Here 5, 9 and 10 make 11 pips. The best red corner has 9.',
    points: ['Three formats: read the pips, trade efficiently at ports, and count a rival’s hand.',
      'A daily set for each format that is the same for everyone, 13-puzzle rush runs, and challenge links to send to friends.'],
    stack: ['Mobile-first', 'No AI at runtime'], links: [gh('hexathlon')] },
  6: { name: 'teawindcss', kind: 'Hackathon winner', line: 'A utility-first CSS engine that runs in the browser. Every class starts with chai-.',
    question: 'This code deletes your class names. Why does the page still look right?',
    answer: 'It turns each class into a style first.',
    points: ['First place at a ChaiCode hackathon.',
      'Zero build step: it scans the page, turns class names into styles and caches what it has already worked out.'],
    stack: ['Vanilla JavaScript'], links: [['See the showcase', 'https://preetmax85.github.io/teawindcss/'], gh('teawindcss')] },
  7: { name: 'stellar-tickets', kind: 'Hackathon winner', line: 'Movie seat booking where two people can never get the same seat.',
    question: 'Two people tap the same seat at the same instant. Who gets it?',
    answer: 'Whoever the database reaches first. It only sells free seats, so the second request changes nothing.',
    points: ['First place at a ChaiCode hackathon.', 'Atomic seat booking, access and refresh tokens, and schema validation on every request.'],
    stack: ['TypeScript', 'Express', 'PostgreSQL', 'Drizzle', 'Zod'], links: [gh('stellar-tickets')] },
  9: { name: 'Elex Exchange', kind: 'Work', when: 'Oct to Nov 2026', role: 'Software engineer intern, remote',
    line: 'Sole engineer on Bookit, a fintech platform built from zero.',
    points: ['27-module NestJS and GraphQL API, a PostgreSQL schema with 65 migrations, and three Next.js apps across four TypeScript repos.',
      'Double-entry ledger in paise, state machines enforced by the database, idempotent REST APIs and maker-checker payouts.',
      'Ran a Claude Code multi-agent harness to ship 1,200+ unit and end-to-end tests, with schema and row-level security gates in CI/CD.'],
    stack: ['NestJS', 'GraphQL', 'PostgreSQL', 'Next.js', 'Jest', 'Playwright'], links: [] },
  10: { name: 'ConnectWise', kind: 'Work', when: 'Jun to Aug 2026', role: 'Software engineer intern (DevOps), on-site',
    line: 'Extended an autonomous SRE agent that cut time to resolve from 3 hours to 15 minutes.',
    points: ['Added MCP integrations for Dynatrace, OpenSearch and AWS, automating triage, root-cause analysis and mitigation planning across 50+ production incidents.',
      'Measured 90 to 95% root-cause accuracy against senior engineers in live war rooms.',
      'Built the Teams notifier from scratch, so engineers hear when an investigation completes, fails or times out.'],
    stack: ['MCP', 'Dynatrace', 'OpenSearch', 'AWS'], links: [] },
  11: { name: 'Annam.ai', kind: 'Work', when: 'Jun to Aug 2025', role: 'Software engineer intern, remote (IIT Ropar)',
    line: 'Real-time polls, live in every browser at once.',
    points: ['Built React workflows, Node and Express REST APIs, and Socket.io sync for a poll platform.'],
    stack: ['React', 'Node.js', 'Express', 'Socket.io'], links: [] },
  12: { name: 'Education', kind: 'Life', when: '2023 to 2027', role: 'B.E. in Information Technology',
    line: 'D.Y. Patil College of Engineering, Akurdi. CGPA 9.46 out of 10.',
    points: ['Top 5% in NPTEL’s “Programming in Java” certification.', 'Gold medals in NSTSE and UIEO, plus medals in the SOF maths, English and science olympiads.'], stack: [], links: [] },
  13: { name: 'Toolkit', kind: 'Skills', line: 'What I reach for.', points: [], links: [], stack: [],
    groups: [['Full-stack', 'TypeScript, JavaScript, SQL, Python, Node.js, NestJS, Express, Next.js, React, tRPC, GraphQL'],
      ['Agentic AI', 'MCP, agent harnesses, tool calling, RAG, evals, guardrails, Vercel AI SDK, Qdrant'],
      ['Infrastructure', 'PostgreSQL, Redis, Drizzle, AWS (ECS, ECR, CloudWatch), Docker, Kubernetes, CI/CD, Jest, Playwright']] },
  14: { name: 'Super selector', kind: 'Life', line: 'Top 0.15% of 28,000+.',
    points: ['Made the additional top 25, picked after the first 16, in Rajasthan Royals’ SupeRR Selector, season 2, a data analytics hackathon.'], stack: [], links: [] },
  15: { name: 'Chess', kind: 'Life', line: 'Pool is chess with worse lighting.',
    points: ['Second runner-up at the SMCA tournament, in a field of 200+.', 'Played at district and state level.'], stack: [], links: [] },
};


// Skills the `stack` lists don't name, each backed by that project's or job's own text above, or by its public repo.
export const alsoUsed = {
  RAG: ['lecturelens'], evals: ['lecturelens'], guardrails: ['lecturelens'],   // retrieval stages and off-topic guardrails in the text; eval/results.json in the repo
  'tool calling': ['trace'],                                                   // "an MCP tool-calling loop"
  'agent harnesses': ['Elex Exchange'],                                        // "a Claude Code multi-agent harness"
  JavaScript: ['teawindcss'],                                                  // its stack says "Vanilla JavaScript"
  SQL: ['Elex Exchange'],                                                      // a PostgreSQL schema with 65 migrations and row-level security
};

// Five balls, five sections. `n` is the number on the ball.
export const sections = [
  { n: 1, id: 'projects', name: 'Projects', note: 'Seven projects, two hackathon wins', title: 'Things I built', items: [1, 2, 3, 4, 5, 6, 7].map(i => items[i]), fold: true },
  { n: 2, id: 'work', name: 'Work', note: 'ConnectWise, Elex Exchange, Annam.ai', title: 'Where I’ve worked', items: [10, 9, 11].map(i => items[i]) },
  { n: 3, id: 'skills', name: 'Skills', note: 'Full-stack, agentic AI and infrastructure', title: 'What I reach for', groups: items[13].groups },
  { n: 5, id: 'about', name: 'About', note: 'Chess, and a degree due in 2027', title: 'Off the clock', intro: me.intro, items: [15, 12, 14].map(i => items[i]) },
  { n: 8, id: 'contact', name: 'Contact', note: me.email, title: 'Your break', intro: 'Potting the 8 usually ends the game. Here it starts a conversation. Email is the fastest way to reach me.', contact: true },
];
