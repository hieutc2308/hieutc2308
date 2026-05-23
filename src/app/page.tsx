import { SectionNav } from "@/shared/ui/section-nav";
import { TechMarquee } from "@/shared/ui/tech-marquee";
import { Hero } from "@/features/portfolio/components/Hero";
import { About } from "@/features/portfolio/components/About";
import { Experience } from "@/features/portfolio/components/Experience";
import { Skills } from "@/features/portfolio/components/Skills";
import { Projects } from "@/features/portfolio/components/Projects";
import { Testimonials } from "@/features/portfolio/components/Testimonials";
import { Certifications } from "@/features/portfolio/components/Certifications";
import { Contact } from "@/features/portfolio/components/Contact";
import { Footer } from "@/features/portfolio/components/Footer";
import content from "@/content/portfolio-content.json";

export default function HomePage() {
  return (
    <>
      <SectionNav sections={content.site.sectionNavigation} />

      <main className="relative z-10 overflow-x-clip">
        <Hero />
        <About />
        <Experience />
        <TechMarquee />
        <Skills />
        <Projects />
        <Testimonials />
        <Certifications />
        <Contact />
        <Footer />
      </main>
    </>
  );
}
