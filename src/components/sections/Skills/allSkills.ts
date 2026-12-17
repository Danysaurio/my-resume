import { DiIllustrator, DiPhotoshop } from "react-icons/di";
import { FaAngular, FaAws, FaCss3Alt, FaFigma, FaHtml5, FaJsSquare, FaReact, FaVuejs } from "react-icons/fa";
import { SiAstro, SiTailwindcss, SiTestinglibrary, SiTypescript, SiVitest } from "react-icons/si";
import { TbAccessible, TbBrandFramerMotion, TbBrandNextjs } from "react-icons/tb";

const tools = [
    "macOS, Linux, Windows",
    "Visual Studio Code",
    "Git (GitHub, GitLab, Bitbucket)",
    "Claude Code, Codex (AI-assisted development)",
    "Vitest, Playwright, Testing Library",
    "Design tokens & design systems",
    "Jira, Trello, Asana",
    "Slack, MS Teams, Zoom",
    "npm, pnpm, Vite",
    "Scrum, Kanban, Agile",
];

const designSkills = [
    {
        title: "Figma",
        icon: FaFigma,
        href: "https://www.figma.com/",
        className: "p-1",
    },
    {
        title: "Photoshop",
        icon: DiPhotoshop,
        href: "https://www.adobe.com/mx/products/photoshop.html",
        className: "p-0.5",
    },
    {
        title: "Illustrator",
        icon: DiIllustrator,
        href: "https://www.adobe.com/mx/products/illustrator.html",
        className: "p-0.5",
    },
];

const devSkills = [
    {
        title: "HTML",
        percentage: 90,
        classColor: "text-[#e44d25]",
        icon: FaHtml5
    },
    {
        title: "CSS",
        percentage: 90,
        classColor: "text-[#274de5]",
        icon: FaCss3Alt
    },
    {
        title: "JavaScript",
        percentage: 90,
        classColor: "text-[#F0DB4F]",
        icon: FaJsSquare
    },
    {
        title: "TypeScript",
        percentage: 85,
        classColor: "text-[#3279c7]",
        icon: SiTypescript
    },
    {
        title: "React",
        percentage: 80,
        classColor: "text-[#60dafa]",
        icon: FaReact
    },
    {
        title: "Next.js",
        percentage: 80,
        classColor: "text-white",
        icon: TbBrandNextjs
    },
    {
        title: "Angular",
        percentage: 60,
        classColor: "text-[#c30131]",
        icon: FaAngular
    },
    {
        title: "Vue",
        percentage: 50,
        classColor: "text-[#41B883]",
        icon: FaVuejs
    },
    {
        title: "Tailwind CSS",
        percentage: 80,
        classColor: "text-[#38bdf9]",
        icon: SiTailwindcss
    },
    {
        title: "AWS",
        percentage: 40,
        classColor: "text-[#ff9903]",
        icon: FaAws
    },
    {
        title: "Astro",
        percentage: 70,
        classColor: "text-[#FF5D01]",
        icon: SiAstro
    },
    {
        title: "Framer Motion",
        percentage: 75,
        classColor: "text-[#E9168C]",
        icon: TbBrandFramerMotion
    },
    {
        title: "Vitest",
        percentage: 70,
        classColor: "text-[#6E9F18]",
        icon: SiVitest
    },
    {
        title: "Testing Library",
        percentage: 65,
        classColor: "text-[#E33332]",
        icon: SiTestinglibrary
    },
    {
        title: "Accessibility (WCAG)",
        percentage: 80,
        classColor: "text-[#4C8BF5]",
        icon: TbAccessible
    },
];


export { designSkills, devSkills, tools };
