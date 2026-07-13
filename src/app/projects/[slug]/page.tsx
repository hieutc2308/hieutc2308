import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText, FolderGit2 } from "lucide-react";
import content from "@/content/portfolio-content.json";
import { portfolioProjects } from "@/content/portfolio-projects";
import { RichCaseStudy } from "@/features/portfolio/components/RichCaseStudy";
import { CaseStudyScroller, ProjectProfilePopover } from "@/features/portfolio/components/ProjectCaseStudyTools";

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return content.projects
    .filter((p) => p.slug)
    .map((p) => ({ slug: p.slug }));
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = content.projects.find((p) => p.slug === slug);
  const detail = portfolioProjects[slug];

  if (!project || !detail) notFound();

  return (
    <main className="relative min-h-screen px-6 py-24">
      <div className="relative z-10 mx-auto max-w-6xl">
        <Link
          href="/#projects"
          className="mb-12 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors duration-150 hover:text-zinc-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {content.projectDetail.backLabel}
        </Link>

        <div className="mx-auto max-w-4xl">
          <article>
            <span className="mb-4 block text-xs font-semibold uppercase tracking-widest text-blue-400">
              {content.projectDetail.kicker}
            </span>
            <h1 className="max-w-4xl text-4xl font-bold leading-tight text-zinc-100 md:text-6xl">
              {project.name}
            </h1>
            {detail.caseStudy && (
              <div className="mt-5 max-w-3xl space-y-3">
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-blue-400/15 bg-blue-500/[0.06] px-4 py-3">
                  <ProjectProfilePopover caseStudy={detail.caseStudy} />
                  <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">{detail.caseStudy.badge}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{detail.caseStudy.disclosure}</p>
                  </div>
                </div>
                {detail.caseStudy.implementationUrl && (
                  <a
                    href={detail.caseStudy.implementationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex w-full items-center justify-between rounded-xl border border-blue-400/35 bg-blue-500 px-5 py-4 text-sm font-bold text-zinc-950 transition-colors duration-200 hover:bg-blue-400 sm:w-auto sm:min-w-80"
                  >
                    <span>View implementation on GitHub</span>
                    <ExternalLink className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                  </a>
                )}
              </div>
            )}
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-zinc-300">
              {detail.thesis}
            </p>

            <section className="mt-14">
              <div className="grid gap-4 md:grid-cols-3">
                {detail.evidence.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-white/[0.08] bg-zinc-950/70 p-5"
                  >
                    <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                      {item.label}
                    </p>
                    <p className="mt-3 text-3xl font-extrabold tracking-[-0.04em] text-zinc-100">
                      {item.value}
                    </p>
                    {item.note && (
                      <p className="mt-2 text-xs leading-relaxed text-zinc-500">{item.note}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {project.tech.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs font-medium text-zinc-300"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </section>

            <section className="mt-14 grid gap-4">
              <div className="rounded-lg border border-white/[0.08] bg-zinc-950/70 p-6">
                <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.executiveQuestionLabel}</h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                  {detail.executiveQuestion}
                </p>
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-zinc-950/70 p-6">
                <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.solutionArchitectureLabel}</h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                  {detail.architecture}
                </p>
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-zinc-950/70 p-6">
                <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.measuredOutcomeLabel}</h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                  {detail.outcome}
                </p>
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-zinc-950/70 p-6">
                <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.roleDeliveryLabel}</h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                  {detail.role}
                </p>
              </div>
            </section>

            {detail.caseStudy && <RichCaseStudy caseStudy={detail.caseStudy} />}
          </article>

          {!detail.caseStudy && <aside className="rounded-lg border border-white/[0.08] bg-zinc-950/75 p-6 lg:sticky lg:top-28">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                {content.projectDetail.businessAreaLabel}
              </p>
              <p className="mt-2 text-sm font-semibold text-zinc-100">{project.businessArea}</p>
              <p className="mt-3 text-xs leading-relaxed text-zinc-500">{project.outcome}</p>
            </div>

            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-blue-400">
              <FileText className="h-4 w-4" aria-hidden />
              {content.projectDetail.documentsLabel}
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
                <div className="flex items-start gap-3">
                  <FolderGit2 className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">{content.projectDetail.projectFolderLabel}</p>
                    <p className="mt-1 break-all font-mono text-xs text-zinc-500">
                      {detail.folderPath}
                    </p>
                  </div>
                </div>
              </div>

              {detail.repoUrl ? (
                <a
                  href={detail.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 text-sm font-semibold text-zinc-100 transition-colors hover:border-blue-500/40"
                >
                  {content.projectDetail.repositoryLabel}
                  <ExternalLink className="h-4 w-4 text-zinc-500" aria-hidden />
                </a>
              ) : (
                <div className="rounded-lg border border-dashed border-zinc-800 bg-zinc-900/30 p-4">
                  <p className="text-sm font-semibold text-zinc-100">{content.projectDetail.repositoryLabel}</p>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                    {content.projectDetail.missingRepositoryNote}
                  </p>
                </div>
              )}

              {detail.documents.map((document) => (
                <div
                  key={`${document.type}-${document.label}`}
                  className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                    {document.type}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-zinc-100">{document.label}</p>
                  {document.note && (
                    <p className="mt-2 text-xs leading-relaxed text-zinc-500">{document.note}</p>
                  )}
                </div>
              ))}
            </div>
          </aside>}
        </div>
      </div>
      {detail.caseStudy && <CaseStudyScroller caseStudy={detail.caseStudy} />}
    </main>
  );
}
