export interface SkillItem {
  id: string;
  name: string;
  category: string;
  usedIn: string[];
  whatUsedFor: string;
  note?: string;
  isCore?: boolean;
}

export interface SkillCategory {
  num: string;
  title: string;
  badge?: string;
  skills: SkillItem[];
  isAiCategory?: boolean;
}

export const skillCategories: SkillCategory[] = [
  {
    num: '01',
    title: 'Languages',
    skills: [
      {
        id: 'python',
        name: 'Python',
        category: 'Languages',
        usedIn: ['Nexus', 'School'],
        whatUsedFor: 'Building Nexus with Python and learning Python in school.',
        isCore: true,
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        category: 'Languages',
        usedIn: ['Avero'],
        whatUsedFor: 'Primary language for type-safe application logic in Avero.',
        isCore: true,
      },
      {
        id: 'sql',
        name: 'SQL',
        category: 'Languages',
        usedIn: ['Avero'],
        whatUsedFor: 'Relational data modeling, indexing, and queries in PostgreSQL.',
      },
    ],
  },
  {
    num: '02',
    title: 'Web / Frontend',
    skills: [
      {
        id: 'react',
        name: 'React',
        category: 'Web / Frontend',
        usedIn: ['Avero'],
        whatUsedFor: 'Building the application interface and frontend.',
        isCore: true,
      },
      {
        id: 'vite',
        name: 'Vite',
        category: 'Web / Frontend',
        usedIn: ['Avero'],
        whatUsedFor: 'Fast modern build tooling and development environment.',
      },
      {
        id: 'tailwind',
        name: 'Tailwind CSS',
        category: 'Web / Frontend',
        usedIn: ['Avero'],
        whatUsedFor: 'Rapid utility-first design systems and responsive layouts.',
      },
      {
        id: 'react-router',
        name: 'React Router',
        category: 'Web / Frontend',
        usedIn: ['Avero'],
        whatUsedFor: 'Client-side navigation and route management.',
      },
      {
        id: 'leaflet',
        name: 'Leaflet',
        category: 'Web / Frontend',
        usedIn: ['Avero'],
        whatUsedFor: 'Interactive mapping engine for geospatial views.',
      },
      {
        id: 'react-leaflet',
        name: 'React Leaflet',
        category: 'Web / Frontend',
        usedIn: ['Avero'],
        whatUsedFor: 'React bindings for Leaflet map controls and overlays.',
      },
      {
        id: 'html',
        name: 'HTML',
        category: 'Web / Frontend',
        usedIn: ['Web development / projects'],
        whatUsedFor: 'Semantic markup and web accessibility foundations.',
      },
    ],
  },
  {
    num: '03',
    title: 'Backend & Data',
    skills: [
      {
        id: 'supabase',
        name: 'Supabase',
        category: 'Backend & Data',
        usedIn: ['Avero'],
        whatUsedFor: 'Auth, database management, and real-time syncing in Avero.',
        isCore: true,
      },
      {
        id: 'postgresql',
        name: 'PostgreSQL',
        category: 'Backend & Data',
        usedIn: ['Avero'],
        whatUsedFor: 'Relational storage, triggers, and foreign key relations.',
      },
      {
        id: 'edge-functions',
        name: 'Supabase Edge Functions',
        category: 'Backend & Data',
        usedIn: ['Avero'],
        whatUsedFor: 'Serverless backend logic running at the edge.',
      },
      {
        id: 'deno',
        name: 'Deno',
        category: 'Backend & Data',
        usedIn: ['Avero'],
        whatUsedFor: 'TypeScript runtime powering edge microservices.',
      },
    ],
  },
  {
    num: '04',
    title: 'Infrastructure & Deployment',
    skills: [
      {
        id: 'cf-pages',
        name: 'Cloudflare Pages',
        category: 'Infrastructure & Deployment',
        usedIn: ['Avero', 'Portfolio', 'Other deployments'],
        whatUsedFor: 'Global edge hosting with instant CI/CD deployments.',
      },
      {
        id: 'cf-workers',
        name: 'Cloudflare Workers',
        category: 'Infrastructure & Deployment',
        usedIn: ['Avero'],
        whatUsedFor: 'Low-latency serverless routing and proxy handling.',
      },
      {
        id: 'backblaze',
        name: 'Backblaze B2',
        category: 'Infrastructure & Deployment',
        usedIn: ['Avero'],
        whatUsedFor: 'S3-compatible persistent object and media storage.',
      },
      {
        id: 'wrangler',
        name: 'Wrangler',
        category: 'Infrastructure & Deployment',
        usedIn: ['Avero'],
        whatUsedFor: 'Cloudflare command-line deployment and environment tooling.',
      },
    ],
  },
  {
    num: '05',
    title: 'Mobile & Native',
    badge: 'beyond the browser',
    skills: [
      {
        id: 'flutter',
        name: 'Flutter',
        category: 'Mobile & Native',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Building the main mobile application.',
        note: 'Learned while building SoundMesh.',
        isCore: true,
      },
      {
        id: 'dart',
        name: 'Dart',
        category: 'Mobile & Native',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Reactive client architecture and cross-platform UI logic.',
        isCore: true,
      },
      {
        id: 'kotlin',
        name: 'Kotlin',
        category: 'Mobile & Native',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Android-native integration and platform-specific work.',
        note: 'Android native background audio and service binding.',
        isCore: true,
      },
      {
        id: 'android-studio',
        name: 'Android Studio',
        category: 'Mobile & Native',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Native SDK configurations, profiling, and build toolchains.',
      },
      {
        id: 'android-native',
        name: 'Android Native Development',
        category: 'Mobile & Native',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Platform channels, native threads, and Android system services.',
      },
      {
        id: 'swift',
        name: 'Swift',
        category: 'Mobile & Native',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Native iOS target exploration and AVFoundation audio research.',
      },
    ],
  },
  {
    num: '06',
    title: 'Systems / Networking / Audio',
    badge: 'SoundMesh',
    skills: [
      {
        id: 'tcp-net',
        name: 'Networking / TCP',
        category: 'Systems / Networking / Audio',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Local device connections, discovery, TCP connections, handshakes and communication.',
      },
      {
        id: 'audio-eng',
        name: 'Audio Engineering',
        category: 'Systems / Networking / Audio',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Audio capture, transport, receiving and playback.',
      },
      {
        id: 'sync',
        name: 'Synchronization',
        category: 'Systems / Networking / Audio',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Synchronized playback and monotonic timing across devices.',
      },
      {
        id: 'adb',
        name: 'Android Debugging / ADB',
        category: 'Systems / Networking / Audio',
        usedIn: ['SoundMesh'],
        whatUsedFor: 'Testing and debugging real Android devices over USB and Wi-Fi ADB.',
      },
      {
        id: 'testing',
        name: 'Testing / Contract Testing',
        category: 'Systems / Networking / Audio',
        usedIn: ['SoundMesh', 'App development'],
        whatUsedFor: 'Ensuring packet integrity and cross-device communication reliability.',
      },
    ],
  },
  {
    num: '07',
    title: 'Development Tools',
    skills: [
      {
        id: 'git',
        name: 'Git',
        category: 'Development Tools',
        usedIn: ['Avero', 'SoundMesh', 'Nexus', 'Portfolio', 'Basically everything'],
        whatUsedFor: 'Basically everything.',
        note: 'My go-to tool.',
        isCore: true,
      },
      {
        id: 'github',
        name: 'GitHub',
        category: 'Development Tools',
        usedIn: ['Avero', 'SoundMesh', 'Nexus', 'Portfolio', 'Basically everything'],
        whatUsedFor: 'Code hosting, version history, branches, and issue tracking.',
      },
      {
        id: 'playwright',
        name: 'Playwright',
        category: 'Development Tools',
        usedIn: ['Testing apps with AI'],
        whatUsedFor: 'Automated end-to-end browser workflows and AI validation.',
      },
      {
        id: 'eslint',
        name: 'ESLint',
        category: 'Development Tools',
        usedIn: ['Mostly Avero'],
        whatUsedFor: 'Static syntax validation and lint enforcement.',
      },
    ],
  },
  {
    num: '08',
    title: 'AI & Development',
    badge: 'daily workflow',
    isAiCategory: true,
    skills: [
      {
        id: 'kilo-code',
        name: 'Kilo Code',
        category: 'AI & Development',
        usedIn: ['Building apps and tools'],
        whatUsedFor: 'Code generation and prototyping agent for software scaffolding.',
      },
      {
        id: 'claude',
        name: 'Claude',
        category: 'AI & Development',
        usedIn: ['Building / experimenting'],
        whatUsedFor: 'Brainstorming, prompt engineering, and figuring things out while building.',
      },
      {
        id: 'gemini',
        name: 'Gemini',
        category: 'AI & Development',
        usedIn: ['Studying'],
        whatUsedFor: 'Mostly school/study work.',
      },
      {
        id: 'nvidia-nim',
        name: 'NVIDIA NIM',
        category: 'AI & Development',
        usedIn: ['AI development'],
        whatUsedFor: 'My AI provider.',
      },
      {
        id: 'lm-studio',
        name: 'LM Studio',
        category: 'AI & Development',
        usedIn: ['Local AI experiments'],
        whatUsedFor: 'Experimenting with tiny locally hosted AI models.',
      },
    ],
  },
];
