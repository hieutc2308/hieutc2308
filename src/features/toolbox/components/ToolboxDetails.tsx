'use client'

import { ArrowUpRight, CircleHelp, X } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import type { ToolboxEntry } from '@/features/toolbox/catalog'

export const evidenceLabels: Record<ToolboxEntry['evidence'], string> = {
  source: 'Source identified',
  documented: 'Docs reviewed',
  tested: 'Tested',
  limited: 'Limited evidence',
  unknown: 'Evidence pending',
}

export const kindLabels: Record<ToolboxEntry['kind'], string> = {
  tool: 'Tool', repo: 'Repository', skill: 'Skill', reference: 'Reference', motion: 'Motion',
}

export const priceLabels = {
  free: 'Free', freemium: 'Freemium', paid: 'Paid', 'oss-self-host': 'Open source · self-host', unknown: 'Unverified',
}

function safeLink(url: string) {
  try {
    const link = new URL(url)
    return link.protocol === 'https:' || link.protocol === 'http:' ? link.href : null
  } catch {
    return null
  }
}

function SourceLink({ url, children }: { url: string; children: ReactNode }) {
  const href = safeLink(url)
  return href && (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-[var(--accent-blue-soft)] underline-offset-4 hover:underline">
      <span className="min-w-0 break-all">{children}</span>
      <ArrowUpRight className="size-4 shrink-0" aria-hidden />
    </a>
  )
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-b border-[var(--border-subtle)] py-6 last:border-b-0">
      <h3 className="text-base font-semibold tracking-normal">{title}</h3>
      {children}
    </section>
  )
}

const detailClass = 'text-sm leading-relaxed text-[var(--text-secondary)]'

function EntryContent({ item }: { item: ToolboxEntry }) {
  const preview = item.previewUrl && safeLink(item.previewUrl) && (
    <DetailSection title="Preview">
      <SourceLink url={item.previewUrl}>Open preview</SourceLink>
    </DetailSection>
  )
  const showPreviewFirst = item.kind === 'reference' || item.kind === 'motion'
  const repo = item.repoStats
  const sources = [...new Set([item.canonicalUrl, ...item.sourceUrls])].filter(safeLink)
  const unavailable = item.disposition === 'blocked' || item.disposition === 'skip'

  return (
    <>
      {showPreviewFirst && preview}
      <DetailSection title="When to use">
        <p className={detailClass}>{item.useWhen ?? item.description}</p>
        {item.avoidWhen && <p className={detailClass}><strong className="text-foreground">When to skip:</strong> {item.avoidWhen}</p>}
        {unavailable && (
          <p className={detailClass}>{item.disposition === 'blocked' ? 'Blocked. Check the source and access before use.' : 'Skipped by default for the recorded use case.'}</p>
        )}
        {!!item.alternatives?.length && (
          <div className={detailClass}>
            <strong className="text-foreground">Alternatives</strong>
            <ul className="ml-5 list-disc">{item.alternatives.map(alternative => <li key={alternative}>{alternative}</li>)}</ul>
          </div>
        )}
      </DetailSection>
      {!showPreviewFirst && preview}
      <DetailSection title="Technical details">
        <dl className="grid gap-x-7 gap-y-3 text-sm sm:grid-cols-2">
          {!!item.stacks.length && <div><dt className="text-[var(--text-secondary)]">Stack</dt><dd>{item.stacks.join(', ')}</dd></div>}
          <div>
            <dt className="text-[var(--text-secondary)]">Price</dt>
            <dd>{item.price ? priceLabels[item.price.model] : 'Unverified'}</dd>
            {item.price?.notes && <dd className={detailClass}>{item.price.notes}</dd>}
            {item.price?.verifiedOn && <dd className={detailClass}>Checked {item.price.verifiedOn}</dd>}
            {item.price?.sourceUrl && <dd><SourceLink url={item.price.sourceUrl}>Pricing source</SourceLink></dd>}
          </div>
          <div>
            <dt className="text-[var(--text-secondary)]">License</dt>
            <dd>{item.license?.name ?? 'Unverified'}</dd>
            {item.license?.verifiedOn && <dd className={detailClass}>Checked {item.license.verifiedOn}</dd>}
            {item.license?.sourceUrl && <dd><SourceLink url={item.license.sourceUrl}>License source</SourceLink></dd>}
          </div>
        </dl>
      </DetailSection>
      {repo?.verifiedOn && (
        <DetailSection title="Repository activity">
          <p className={detailClass}>
            {[
              repo.stars === undefined ? null : `${repo.stars.toLocaleString('en')} stars`,
              repo.forks === undefined ? null : `${repo.forks.toLocaleString('en')} forks`,
              repo.createdOn && `Created ${repo.createdOn}`,
              repo.lastPushOn && `Last push ${repo.lastPushOn}`,
              repo.language,
              ...repo.topics ?? [],
            ].filter(Boolean).join(' · ')}
          </p>
          <p className={detailClass}>Checked {repo.verifiedOn}</p>
          {repo.sourceUrl && <SourceLink url={repo.sourceUrl}>Repository statistics source</SourceLink>}
        </DetailSection>
      )}
      <DetailSection title="Sources">
        {item.verifiedOn && <p className={detailClass}>Checked {item.verifiedOn}</p>}
        <ul className="grid gap-2">
          {sources.map(source => (
            <li key={source}><SourceLink url={source}>{source === item.canonicalUrl ? `Primary source · ${new URL(source).hostname}` : source}</SourceLink></li>
          ))}
        </ul>
      </DetailSection>
    </>
  )
}

export function ToolboxDetails({ id, detail, children, close, restoreFocus }: {
  id: string | null
  detail: { item?: ToolboxEntry; unavailable?: boolean } | null
  children: ReactNode
  close: () => void
  restoreFocus: (event: Event) => void
}) {
  const item = detail?.item
  return (
    <Dialog.Root open={!!id} onOpenChange={open => { if (!open) close() }}>
      {children}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in" />
        <Dialog.Content
          onCloseAutoFocus={restoreFocus}
          className="fixed inset-x-2 bottom-2 top-2 z-[71] mx-auto flex min-w-0 max-w-2xl flex-col rounded-2xl border border-[var(--border-strong)] bg-popover text-popover-foreground shadow-2xl outline-none sm:bottom-auto sm:top-[6vh] sm:max-h-[88dvh] motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in"
        >
          <header className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-7 sm:py-5">
            <div className="min-w-0">
              {item && <p className="mb-1 text-xs font-medium text-[var(--accent-blue-soft)]">{kindLabels[item.kind]} · {evidenceLabels[item.evidence]}</p>}
              <Dialog.Title className="break-words text-xl font-semibold sm:text-2xl">{item?.name ?? 'Toolbox details'}</Dialog.Title>
              <Dialog.Description className="mt-1 text-sm text-[var(--text-secondary)]">
                {item?.description ?? 'Details from the current catalog.'}
              </Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close details" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
              <X className="size-5" aria-hidden />
            </Dialog.Close>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-7">
            {item ? <EntryContent item={item} /> : (
              <div role="status" className={`flex items-center gap-3 py-9 ${detailClass}`}>
                <CircleHelp aria-hidden className="size-4 shrink-0" />
                {detail?.unavailable ? 'This entry isn’t available in the current catalog.' : 'Loading entry…'}
              </div>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
