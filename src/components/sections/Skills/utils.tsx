import { IconType } from "react-icons";
import { AiFillLinkedin, AiOutlineGithub } from "react-icons/ai";
import { FaHtml5 } from "react-icons/fa";

interface devProps {
  title: string;
  percentage: number;
  classColor?: string;
  icon?: IconType;
}

const DevSkill = ({
  title,
  classColor,
  icon: Icon = FaHtml5,
}: devProps) => {
  return (
    <div data-robot-skill={title} className="group flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#FFF170]/30 hover:bg-white/8 hover:translate-y-[-2px] transition-all duration-300">
      <Icon className={`text-xl ${classColor}`} />
      <span className="text-sm font-medium">{title}</span>
    </div>
  );
};

const ToolItem = ({ title }: { title: string }) => {
  return (
    <li data-robot-skill={title} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#FFF170]/30 hover:bg-white/8 hover:translate-y-[-2px] transition-all duration-300">
      <span className="w-1.5 h-1.5 rounded-full bg-[#FFF170]/50" />
      <span className="text-sm">{title}</span>
    </li>
  );
};

interface DesignSkillProps {
  title: string;
  icon: IconType;
  href: string;
  className?: string;
}

const DesignSkill = ({
  title,
  icon: Icon,
  href,
}: DesignSkillProps) => {
  return (
    <li data-robot-skill={title}>
      <a
        href={href}
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#FFF170]/30 hover:bg-white/8 hover:translate-y-[-2px] transition-all duration-300"
        target="_blank"
        rel="noopener noreferrer"
        title={title}
        aria-label={title}
      >
        <Icon className="text-lg opacity-70" />
        <span className="text-sm font-medium">{title}</span>
      </a>
    </li>
  );
};

export interface socialMediaItem {
  url: string;
  title: string;
  icon: IconType;
  hoverClass?: string;
}

const socialMedia = [
  {
    url: "https://www.linkedin.com/in/danizavala",
    title: "Linkedin",
    icon: AiFillLinkedin,
    hoverClass: "hover:text-[#0073b1]",
  },
  {
    url: "https://github.com/Danysaurio",
    title: "Github",
    icon: AiOutlineGithub,
    hoverClass: "hover:text-[#8264ff]",
  },
];

export { DesignSkill, DevSkill, ToolItem, socialMedia };
