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
      "I study at BELTEI University of Phnom Penh and build websites, AI tools, and software that automates everyday tasks.",
    bio: [
      "I’m Heang, a Computer Software Engineering student at BELTEI University of Phnom Penh. I enjoy working on both the interface people see and the software behind it.",
      "My projects let me explore different problems. How can a beginner try code in the browser? Which steps in video editing can I automate?",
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
    title: "Driven by curiosity.\nShaped by learning.",
    description:
      "I learn by building things people can use, from Khmer programming lessons to tools for editing video.",
    quote: "Learn with curiosity.\nBuild with purpose.",
    details: [
      {
        title: "My education",
        text: "Computer Software Engineering student at BELTEI University of Phnom Penh.",
      },
      {
        title: "My developer journey",
        text: "Learning through personal software projects, web applications, video tools, and experiments with new technologies.",
      },
      {
        title: "What I’m working toward",
        text: "Becoming a strong software engineer who can design, build, and deploy useful real-world applications.",
      },
    ],
    note: "Currently exploring React + TypeScript, FastAPI, Flutter, AI-powered applications, automation, and SaaS products.",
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
      "I use these languages and tools to build web apps, experiment with AI, and automate video and audio processing.",
    categories: [
      {
        id: "languages",
        title: "Programming Languages",
        description: "I can code in any programming language.",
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
      "Explore a Khmer coding platform, a digital storefront, and a game top-up site. Each project has a live demo.",
    placeholderLabel: "PROJECT PLACEHOLDER",
    missingLinks: "Project links coming soon",
    items: [
      {
        id: "khmer-code-academy",
        title: "Khmer Code Academy",
        description:
          "A Khmer-language programming learning platform with structured courses, code examples, quizzes, and an in-browser playground.",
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
          "A digital product storefront with a browsable catalog, stock information, shopping cart, and order and wallet interfaces.",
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
          "A game top-up website with a game catalog, promotional banners, order-history access, and Telegram support.",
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
      description: "Personal software projects I’ve worked on while exploring AI, media processing, and developer workflows.",
      items: [
        {
          id: "video-dubbing",
          title: "AI Video Dubbing Tools",
          description: "Personal tools for experimenting with AI-assisted video dubbing and video/audio processing.",
        },
        {
          id: "video-processing",
          title: "Video Downloading & Processing",
          description: "Tools for downloading videos and working with video-processing workflows.",
        },
        {
          id: "video-cutting",
          title: "Automatic Video Cutting",
          description: "Tools that automate video cutting and repetitive editing tasks.",
        },
        {
          id: "developer-tools",
          title: "Developer Tools & Automation",
          description: "Personal developer tools and experiments to simplify recurring development workflows.",
        },
      ],
    },
  },
  education: {
    eyebrow: "EDUCATION",
    title: "How I’m learning.",
    description:
      "My university studies and hands-on experience from independent software projects.",
    entries: [
      {
        id: "education",
        kind: "education",
        title: "Computer Software Engineering Student",
        organization: "BELTEI University of Phnom Penh",
        period: "IN PROGRESS",
        description:
          "Studying Computer Software Engineering while developing my programming and software engineering skills through personal projects.",
        isPlaceholder: false,
      },
      {
        id: "experience",
        kind: "experience",
        title: "Independent Software Projects",
        organization: "Personal projects & self-directed learning",
        period: "ONGOING LEARNING",
        description:
          "Hands-on work with AI video dubbing, video downloading and processing, automatic video cutting, web applications, developer tools, and digital-commerce projects.",
        isPlaceholder: false,
      },
    ],
  },
  contact: {
    eyebrow: "CONTACT",
    title: "Let’s talk.",
    description:
      "Have an idea, a question, or a learning opportunity? I’m interested in conversations about software, AI, automation, and useful digital products.",
    email: process.env.CONTACT_EMAIL?.trim() || null,
    socialLinks: [
      { kind: "github", label: "GitHub", url: null },
      { kind: "linkedin", label: "LinkedIn", url: null },
    ],
    unavailable: "Contact details coming soon",
    formNote: "This form opens your email app with a prepared message.",
  },
  footer: {
    note: "Always learning. Always looking ahead.",
    backToTop: "Back to top",
  },
};
