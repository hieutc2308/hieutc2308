import { GithubIcon, LinkedinIcon, GmailIcon, NextIcon, TailwindIcon, VercelIcon } from "@/shared/ui/icons";
import content from "@/content/portfolio-content.json";

const builtWithIcons = {
  "Next.js": NextIcon,
  "Tailwind CSS": TailwindIcon,
  Vercel: VercelIcon,
};

const socialIcons = {
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
  Gmail: GmailIcon,
};

const iconBtn = "w-10 h-10 flex items-center justify-center rounded-full border border-zinc-700 text-zinc-400 hover:text-zinc-100 hover:border-zinc-500 transition-all duration-200";

export function Footer() {
  return (
    <footer className="border-t border-zinc-800 pt-12 pb-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Main row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10 mb-10">
          {/* Socials */}
          <div className="flex items-center gap-3">
            {content.footer.socials.map(({ href, label }) => {
              const Icon = socialIcons[label as keyof typeof socialIcons];
              return (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={iconBtn}>
                <Icon />
              </a>
              );
            })}
          </div>

          {/* Built with */}
          <div className="flex flex-col gap-2">
            {content.footer.builtWith.map((label) => {
              const Icon = builtWithIcons[label as keyof typeof builtWithIcons];
              return (
              <div key={label} className="flex items-center gap-2 text-sm text-zinc-500">
                <Icon />
                <span>{label}</span>
              </div>
              );
            })}
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t border-zinc-800/60 pt-6 text-center text-xs text-zinc-600">
          © {new Date().getFullYear()} {content.basics.name}. {content.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
