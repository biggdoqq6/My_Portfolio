export type SectionId =
  "home" | "about" | "skills" | "projects" | "education" | "contact";
export type SkillId =
  | "languages"
  | "frontend"
  | "backend"
  | "frameworks"
  | "databases"
  | "tools"
  | "ai";

export interface SkillCategory {
  id: SkillId;
  title: string;
  description: string;
  items: string[];
  placeholder: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  thumbnail: { src: string; alt: string } | null;
  visual: "interface" | "network" | "database";
  githubUrl: string | null;
  demoUrl: string | null;
  isPlaceholder: boolean;
}

export interface SoftwareProject {
  id: "video-dubbing" | "video-processing" | "video-cutting" | "developer-tools";
  title: string;
  description: string;
}

export interface EducationEntry {
  id: string;
  kind: "education" | "experience";
  title: string;
  organization: string;
  period: string;
  description: string;
  isPlaceholder: boolean;
}

export interface SocialLink {
  kind: "github" | "linkedin" | "other";
  label: string;
  url: string | null;
}

interface SectionIntro {
  eyebrow: string;
  title: string;
  description: string;
}

export interface PortfolioContent {
  brand: string;
  metadata: { title: string; description: string };
  navigation: { id: SectionId; label: string }[];
  profile: { name: string; role: string; introduction: string; bio: string[] };
  hero: {
    headline: string[];
    primaryCta: string;
    secondaryCta: string;
    scrollLabel: string;
  };
  about: SectionIntro & {
    quote: string;
    details: { title: string; text: string }[];
    note: string;
    interests: { title: string; items: string[] };
  };
  skills: SectionIntro & { categories: SkillCategory[] };
  projects: SectionIntro & {
    placeholderLabel: string;
    missingLinks: string;
    items: Project[];
    softwareWork: {
      title: string;
      description: string;
      items: SoftwareProject[];
    };
  };
  education: SectionIntro & { entries: EducationEntry[] };
  contact: SectionIntro & {
    email: string | null;
    socialLinks: SocialLink[];
    unavailable: string;
    formNote: string;
  };
  footer: { note: string; backToTop: string };
}

// Replace bracketed text with your real details. Null links never render as clickable links.
export const portfolio: PortfolioContent = {
  brand: "Heang",
  metadata: {
    title: "Heang — Software Engineering Student & Developer",
    description:
      "Heang's developer portfolio: a Computer Software Engineering student at BELTEI University of Phnom Penh, building web applications, AI tools, and automation projects.",
  },
  navigation: [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "education", label: "Education" },
    { id: "contact", label: "Contact" },
  ],
  profile: {
    name: "Heang",
    role: "Computer Software Engineering Student & Developer",
    introduction:
      "I study at BELTEI University of Phnom Penh. I build websites, AI tools, and software that speeds up video editing.",
    bio: [
      "I’m Heang. I like working on both sides of an app, from the first screen someone sees to the code that makes it work.",
      "Two questions have shaped my projects. How can a beginner try code in Khmer without installing anything? How much of a repetitive video edit can I automate?",
    ],
  },
  hero: {
    headline: ["A curious mind.", "Ideas into code."],
    primaryCta: "View Projects",
    secondaryCta: "Contact Me",
    scrollLabel: "Scroll to explore",
  },
  about: {
    eyebrow: "ABOUT",
    title: "I learn by building.",
    description:
      "I learn by building things people can use, from Khmer programming lessons to tools for editing video.",
    quote: "Learn with curiosity.\nBuild with purpose.",
    details: [
      {
        title: "What I study",
        text: "Computer Software Engineering at BELTEI University of Phnom Penh.",
      },
      {
        title: "What I build",
        text: "Learning platforms, digital storefronts, and tools for cutting and dubbing video.",
      },
      {
        title: "What I’m working toward",
        text: "I want to take an idea from a first sketch to a working app that people use every day.",
      },
    ],
    note: "Currently exploring React, TypeScript, FastAPI, Flutter, and AI automation.",
    interests: {
      title: "TECHNICAL INTERESTS",
      items: [
        "Software Development",
        "Web Development",
        "AI & Automation",
        "Video Processing",
        "Developer Tools",
        "Networking & Cybersecurity",
        "Digital Products",
      ],
    },
  },
  skills: {
    eyebrow: "SKILLS & TECHNOLOGIES",
    title: "A growing toolkit.",
    description:
      "I use React and TypeScript for the web, Python for automation, and FFmpeg for audio and video.",
    categories: [
      {
        id: "languages",
        title: "Programming Languages",
        description: "I can work in any programming language. Here are a few I use.",
        items: ["C", "C++", "Python", "JavaScript", "TypeScript", "Dart"],
        placeholder: "[Add your languages]",
      },
      {
        id: "frontend",
        title: "Frontend",
        description: "Interfaces, experiences, and everything in between.",
        items: ["HTML", "CSS", "React", "Vite", "Tailwind CSS"],
        placeholder: "[Add frontend skills]",
      },
      {
        id: "backend",
        title: "Backend",
        description: "Tools I use to explore backend services and application logic.",
        items: ["Node.js", "FastAPI"],
        placeholder: "[Add backend skills]",
      },
      {
        id: "frameworks",
        title: "Frameworks",
        description: "Frameworks for mobile applications and desktop interfaces.",
        items: ["Flutter", "PySide6 / Qt", "PyQt"],
        placeholder: "[Add frameworks]",
      },
      {
        id: "databases",
        title: "Databases",
        description: "Organizing information into something useful.",
        items: ["SQLite"],
        placeholder: "[Add databases]",
      },
      {
        id: "tools",
        title: "Tools",
        description: "Version control, collaboration, and media-processing workflows.",
        items: ["Git", "GitHub", "FFmpeg"],
        placeholder: "[Add your tools]",
      },
      {
        id: "ai",
        title: "AI / Developer Tools",
        description: "Areas I explore through personal tools and software experiments.",
        items: ["AI & Automation", "Video / Audio Processing", "Developer Tools"],
        placeholder: "[Add AI & developer tools]",
      },
    ],
  },
  projects: {
    eyebrow: "PROJECTS",
    title: "Selected work.",
    description:
      "Three live websites for learning to code in Khmer, shopping for digital products, and topping up games.",
    placeholderLabel: "PROJECT PLACEHOLDER",
    missingLinks: "Project links coming soon",
    items: [
      {
        id: "khmer-code-academy",
        title: "Khmer Code Academy",
        description:
          "Learn programming in Khmer, try examples in the browser, and check your understanding with quizzes.",
        technologies: [],
        thumbnail: {
          src: "/projects/khmer-code-academy.png",
          alt: "Khmer Code Academy artwork featuring Heang and a programming platform preview.",
        },
        visual: "interface",
        githubUrl: null,
        demoUrl: "https://khmer-code-academy-kf62.vercel.app/",
        isPlaceholder: false,
      },
      {
        id: "heang-store",
        title: "HeangStore",
        description:
          "Browse digital products, check availability, and manage a cart, orders, and a wallet in one storefront.",
        technologies: [],
        thumbnail: {
          src: "/projects/heang-store.png",
          alt: "HeangStore artwork featuring Heang and a digital product storefront preview.",
        },
        visual: "network",
        githubUrl: null,
        demoUrl: "https://heang.site/",
        isPlaceholder: false,
      },
      {
        id: "biggdoqq-topup",
        title: "Biggdoqq Topup",
        description:
          "Find a game, explore top-up offers, and review past orders. Players can also reach support through Telegram.",
        technologies: [],
        thumbnail: {
          src: "/projects/biggdoqq-topup.png",
          alt: "Biggdoqq Topup artwork featuring Heang, game characters, and top-up interface previews.",
        },
        visual: "database",
        githubUrl: null,
        demoUrl: "https://biggdoqq.com/",
        isPlaceholder: false,
      },
    ],
    softwareWork: {
      title: "Beyond the browser.",
      description: "I also build small tools to speed up the work behind each video or software project.",
      items: [
        {
          id: "video-dubbing",
          title: "AI Video Dubbing Tools",
          description: "Experiments with AI-assisted dubbing and audio processing for video.",
        },
        {
          id: "video-processing",
          title: "Video Processing",
          description: "Tools for downloading and preparing footage for editing.",
        },
        {
          id: "video-cutting",
          title: "Automatic Video Cutting",
          description: "Automated cuts for repetitive editing tasks.",
        },
        {
          id: "developer-tools",
          title: "Developer Tools & Automation",
          description: "Utilities that automate the steps I repeat while coding.",
        },
      ],
    },
  },
  education: {
    eyebrow: "EDUCATION",
    title: "How I’m learning.",
    description:
      "At university I study software engineering. My independent projects give me a place to apply what I learn.",
    entries: [
      {
        id: "education",
        kind: "education",
        title: "Computer Software Engineering",
        organization: "BELTEI University of Phnom Penh",
        period: "IN PROGRESS",
        description:
          "I put programming concepts into practice by building web applications and software tools alongside my studies.",
        isPlaceholder: false,
      },
      {
        id: "experience",
        kind: "experience",
        title: "Independent Software Projects",
        organization: "Self-directed learning",
        period: "ONGOING",
        description:
          "I’ve built online stores and a Khmer coding platform, and experimented with AI dubbing and automatic video cutting.",
        isPlaceholder: false,
      },
    ],
  },
  contact: {
    eyebrow: "CONTACT",
    title: "Let’s talk.",
    description:
      "Have a project in mind or a question about my work? I’d love to hear from you.",
    email: process.env.CONTACT_EMAIL?.trim() || null,
    socialLinks: [
      { kind: "github", label: "GitHub", url: null },
      { kind: "linkedin", label: "LinkedIn", url: null },
    ],
    unavailable: "Contact details coming soon",
    formNote: "This form opens your email app. Review the draft there before sending.",
  },
  footer: {
    note: "Always learning. Always looking ahead.",
    backToTop: "Back to top",
  },
};
