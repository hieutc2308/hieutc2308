import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, FileText, FolderGit2 } from "lucide-react";
import content from "@/content/portfolio-content.json";
import { portfolioProjects } from "@/content/portfolio-projects";
import { ProjectHeading } from "@/features/portfolio/components/ProjectHeading";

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

  const isHealthTech = slug === "healthtech-clinic-analytics";

  return (
    <main className="relative min-h-screen px-6 py-24">
      <div className="relative z-10 mx-auto max-w-6xl">
        <Link
          href="/#projects"
          scroll={false}
          className="mb-12 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors duration-150 hover:text-zinc-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          {content.projectDetail.backLabel}
        </Link>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <article>
            <span className="mb-4 block text-xs font-semibold uppercase tracking-widest text-blue-400">
              {content.projectDetail.kicker}
            </span>
            <ProjectHeading>{project.name}</ProjectHeading>

            {isHealthTech && (
              <section aria-labelledby="healthtech-outcome" className="mt-6 sm:mt-8">
                <h2 id="healthtech-outcome" className="text-base font-semibold text-blue-400">
                  {content.projectDetail.measuredOutcomeLabel}
                </h2>
                <dl className="mt-3 grid grid-cols-2 gap-4 border-y border-border py-4 sm:grid-cols-3 sm:gap-5 sm:py-5">
                  {detail.evidence.map((item) => (
                    <div
                      key={item.label}
                      className="last:col-span-2 last:border-t last:border-border last:pt-4 sm:last:col-span-1 sm:last:border-t-0 sm:last:pt-0"
                    >
                      <dt className="text-sm font-medium text-zinc-300">{item.label}</dt>
                      <dd className="mt-1">
                        <span className="block text-4xl font-semibold tabular-nums tracking-tight text-zinc-100">
                          {item.value}
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-zinc-400">{item.note}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-zinc-300">
              {detail.thesis}
            </p>

            <section className={isHealthTech ? "mt-6" : "mt-14"}>
              {!isHealthTech && (
                <div className="grid gap-4 md:grid-cols-3">
                  {detail.evidence.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-ink/[0.08] bg-zinc-950/70 p-5"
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
              )}

              <div className={isHealthTech ? "flex flex-wrap gap-2" : "mt-8 flex flex-wrap gap-2"}>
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
              <div className="rounded-lg border border-ink/[0.08] bg-zinc-950/70 p-6">
                <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.executiveQuestionLabel}</h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                  {detail.executiveQuestion}
                </p>
              </div>

              <div className="rounded-lg border border-ink/[0.08] bg-zinc-950/70 p-6">
                <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.solutionArchitectureLabel}</h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                  {detail.architecture}
                </p>
              </div>

              {!isHealthTech && (
                <div className="rounded-lg border border-ink/[0.08] bg-zinc-950/70 p-6">
                  <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.measuredOutcomeLabel}</h2>
                  <p className="mt-4 text-base leading-relaxed text-zinc-400">
                    {detail.outcome}
                  </p>
                </div>
              )}

              <div className="rounded-lg border border-ink/[0.08] bg-zinc-950/70 p-6">
                <h2 className="text-2xl font-bold text-zinc-100">{content.projectDetail.roleDeliveryLabel}</h2>
                <p className="mt-4 text-base leading-relaxed text-zinc-400">
                  {detail.role}
                </p>
              </div>
            </section>
          </article>

          <aside className="rounded-lg border border-ink/[0.08] bg-zinc-950/75 p-6 lg:sticky lg:top-28">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                {content.projectDetail.businessAreaLabel}
              </p>
              <p className="mt-2 text-sm font-semibold text-zinc-100">{project.businessArea}</p>
              {!isHealthTech && (
                <p className="mt-3 text-xs leading-relaxed text-zinc-500">{project.outcome}</p>
              )}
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
          </aside>
        </div>
      </div>
    </main>
  );
}
