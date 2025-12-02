import { Home, Book, Wrench, Link as LinkIcon, Library, Code2, ShoppingCart, GraduationCap, Briefcase, Star, Settings, LogOut } from "lucide-react";

export const affiliateLinks = [
  {
    name: "Vercel",
    url: "https://vercel.com",
    category: "Hosting",
    description: "Develop. Preview. Ship. The best platform for Next.js.",
    emoji: "▲"
  },
  {
    name: "Supabase",
    url: "https://supabase.com",
    category: "Database",
    description: "The Open Source Firebase alternative.",
    emoji: "⚡"
  },
  {
    name: "Hostinger",
    url: "https://hostinger.com",
    category: "Hosting",
    description: "Web hosting made easy and affordable.",
    emoji: "🌐"
  },
  {
    name: "DigitalOcean",
    url: "https://digitalocean.com",
    category: "Cloud",
    description: "The simple cloud for developers.",
    emoji: "🌊"
  },
  {
    name: "OpenAI",
    url: "https://openai.com",
    category: "AI",
    description: "Creating safe AGI that benefits all of humanity.",
    emoji: "🧠"
  },
  {
    name: "Cursor",
    url: "https://cursor.sh",
    category: "Tooling",
    description: "The AI-first Code Editor.",
    emoji: "🖱️"
  },
  {
    name: "Figma",
    url: "https://figma.com",
    category: "Design",
    description: "The collaborative interface design tool.",
    emoji: "🎨"
  },
  {
    name: "Icons8",
    url: "https://icons8.com",
    category: "Assets",
    description: "Icons, illustrations, photos, music, and design tools.",
    emoji: "🎱"
  },
  {
    name: "Firebase",
    url: "https://firebase.google.com",
    category: "Backend",
    description: "App development platform by Google.",
    emoji: "🔥"
  },
  {
    name: "GitHub Copilot",
    url: "https://github.com/features/copilot",
    category: "AI",
    description: "Your AI pair programmer.",
    emoji: "🤖"
  }
];

export const templates = [
  {
    id: "tpl-1",
    title: "SaaS Starter Kit",
    description: "Complete SaaS boilerplate with Auth, Stripe, and Dashboard.",
    price: 49,
    tags: ["Next.js", "Stripe", "Tailwind"],
    image: "saas-starter"
  },
  {
    id: "tpl-2",
    title: "Portfolio Pro",
    description: "Minimalist portfolio template for developers and designers.",
    price: 29,
    tags: ["React", "Framer Motion"],
    image: "portfolio-pro"
  },
  {
    id: "tpl-3",
    title: "E-commerce v2",
    description: "Modern e-commerce storefront with cart and checkout.",
    price: 79,
    tags: ["Next.js", "Shopify", "Zustand"],
    image: "ecommerce-v2"
  }
];

export const courses = [
  {
    id: "crs-1",
    title: "Mastering Vibe Coding",
    description: "Learn how to code with AI agents effectively. From prompt engineering to complex architectures.",
    level: "Pro",
    price: 149,
    language: "Vibe Coding",
    lessons: 24
  },
  {
    id: "crs-2",
    title: "React Patterns Advanced",
    description: "Deep dive into composition, performance, and advanced hooks.",
    level: "Mid",
    price: 89,
    language: "React",
    lessons: 18
  },
  {
    id: "crs-3",
    title: "Tailwind CSS Mastery",
    description: "Build beautiful interfaces without leaving your HTML.",
    level: "Beginner",
    price: 49,
    language: "CSS",
    lessons: 12
  }
];

export const tools = [
  {
    id: "tool-1",
    title: "Manifest Generator",
    description: "Generate web app manifests for PWA support instantly.",
    category: "PWA",
    emoji: "📜"
  },
  {
    id: "tool-2",
    title: "Color Converter",
    description: "Convert between HEX, RGB, HSL and CMYK.",
    category: "Design",
    emoji: "🎨"
  },
  {
    id: "tool-3",
    title: "README Generator",
    description: "Create professional README.md files for your GitHub projects.",
    category: "Documentation",
    emoji: "📝"
  }
];

export const guides = [
  {
    id: "guide-1",
    title: "How to talk to Vibe Agent",
    description: "Best practices for prompting and iterating with AI coding agents.",
    readTime: "5 min"
  },
  {
    id: "guide-2",
    title: "Building Apps Step-by-Step",
    description: "A complete walkthrough of the Vibe Coding process.",
    readTime: "10 min"
  },
  {
    id: "guide-3",
    title: "Creating Reusable Components",
    description: "How to structure your UI library for maximum efficiency.",
    readTime: "7 min"
  }
];

export const snippets = [
  {
    id: "snip-1",
    title: "useLocalStorage Hook",
    language: "React",
    code: "const [value, setValue] = useLocalStorage('key', 'default');"
  },
  {
    id: "snip-2",
    title: "Supabase Auth Helper",
    language: "Supabase",
    code: "const { data, error } = await supabase.auth.signInWithOAuth({...})"
  },
  {
    id: "snip-3",
    title: "Fade In Animation",
    language: "Tailwind",
    code: "animate-in fade-in duration-500 slide-in-from-bottom-4"
  }
];

export const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Guides", href: "/guides", icon: Book },
  { name: "Tools", href: "/tools", icon: Wrench },
  { name: "Links", href: "/links", icon: LinkIcon },
  { name: "Library", href: "/library", icon: Library },
  { name: "Snippets", href: "/snippets", icon: Code2 },
  { name: "Marketplace", href: "/marketplace", icon: ShoppingCart },
  { name: "Courses", href: "/courses", icon: GraduationCap },
  { name: "Services", href: "/services", icon: Briefcase },
  { name: "Favorites", href: "/favorites", icon: Star },
];
