'use client'

import { ArrowDownToLine, ArrowRight, LibraryBig, ListFilter, LockKeyhole, Search, UnlockKeyhole } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import type { ToolboxEntry } from '@/features/toolbox/catalog'
import { evidenceLabels, kindLabels, priceLabels, ToolboxDetails } from './ToolboxDetails'

const sections = [
  ['ai-daily', 'AI Daily'],
  ['frontend', 'Frontend Library'],
  ['', 'Browse all'],
] as const

const selectClass = 'min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring'
const smallButton = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-input bg-background px-3 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring'

type CatalogResponse = { items: ToolboxEntry[]; access: 'public' | 'shareable'; version: string }
type SearchResult = { key: string; catalog?: CatalogResponse; error?: boolean }
type EntryResult = { key: string; item?: ToolboxEntry; unavailable?: boolean }

function readQuery(params: URLSearchParams) {
  const section = params.get('section')
  return {
    query: params.get('query') ?? '',
    section: section === 'ai-daily' || section === 'frontend' ? section : '' as const,
    stack: params.get('stack') ?? '',
    kind: params.get('kind') ?? '',
    price: params.get('price') ?? '',
    evidence: params.get('evidence') ?? '',
  }
}

function updateLocation(params: Record<string, string | null>, push = false) {
  const url = new URL(window.location.href)
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value)
    else url.searchParams.delete(key)
  }
  const state = { toolboxDetail: push }
  if (push) window.history.pushState(state, '', url)
  else window.history.replaceState(state, '', url)
}

function CatalogAccess({ access, onChange }: {
  access: CatalogResponse['access']
  onChange: () => void
}) {
  const [showPin, setShowPin] = useState(false)
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const unlock = access === 'public'
    setBusy(true)
    setError('')
    try {
      const response = await fetch(unlock ? '/api/toolbox/unlock' : '/api/toolbox/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: unlock ? JSON.stringify({ pin }) : undefined,
      })
      if (!response.ok) {
        if (response.status === 429) setError('Too many attempts. Try again later.')
        else if (response.status === 401 || response.status === 403) setError('That PIN is not valid.')
        else setError('Unable to change catalog access. Try again.')
        return
      }
      setPin('')
      setShowPin(false)
      onChange()
    } catch {
      setError('Unable to change catalog access. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid shrink-0 gap-2 self-start sm:justify-items-end">
      {access === 'shareable' ? (
        <form onSubmit={submit}>
          <button type="submit" className={smallButton} disabled={busy}>
            <UnlockKeyhole className="size-4" aria-hidden /> Lock catalog
          </button>
        </form>
      ) : showPin ? (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-xs text-[var(--text-secondary)]">
            4-digit PIN
            <input
              className={`${selectClass} w-28`}
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              pattern="[0-9]{4}"
              required
              value={pin}
              onChange={event => setPin(event.target.value.replace(/[^0-9]/g, ''))}
            />
          </label>
          <button type="submit" disabled={busy} className={smallButton}>{busy ? 'Unlocking…' : 'Unlock'}</button>
          <button type="button" className={smallButton} onClick={() => { setShowPin(false); setPin(''); setError('') }}>Cancel</button>
        </form>
      ) : (
        <button type="button" className={smallButton} onClick={() => setShowPin(true)}>
          <LockKeyhole className="size-4" aria-hidden /> Unlock catalog
        </button>
      )}
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </div>
  )
}

export function CatalogBrowser({ initialQuery }: { initialQuery: string }) {
  const [filters, setFilters] = useState(() => readQuery(new URLSearchParams(initialQuery)))
  const [selectedId, setSelectedId] = useState(() => new URLSearchParams(initialQuery).get('item'))
  const [showFilters, setShowFilters] = useState(() => Boolean(filters.stack || filters.kind || filters.price || filters.evidence))
  const [result, setResult] = useState<SearchResult | null>(null)
  const [detail, setDetail] = useState<EntryResult | null>(null)
  const [revision, setRevision] = useState(0)
  const activeTrigger = useRef<HTMLButtonElement | null>(null)
  const searchInput = useRef<HTMLInputElement | null>(null)

  const parameterString = new URLSearchParams(Object.entries(filters).filter(([, value]) => value.trim())).toString()
  const searchKey = `${revision}:${parameterString}`
  const detailKey = `${revision}:${selectedId}`
  const currentResult = result?.key === searchKey ? result : null
  const access = result?.catalog?.access ?? 'public'

  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search)
      const item = params.get('item')
      if (item) {
        const trigger = document.getElementById(`toolbox-card-${item}`)
        activeTrigger.current = trigger instanceof HTMLButtonElement ? trigger : null
      }
      setSelectedId(item)
      setFilters(readQuery(params))
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    const abort = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/toolbox/items?${parameterString}`, { signal: abort.signal, cache: 'no-store' })
        if (!response.ok) throw new Error('Catalog failed to load')
        const catalog = await response.json() as CatalogResponse
        if (!abort.signal.aborted) setResult({ key: searchKey, catalog })
      } catch {
        if (!abort.signal.aborted) setResult({ key: searchKey, error: true })
      }
    }, 160)
    return () => { clearTimeout(timer); abort.abort() }
  }, [parameterString, searchKey])

  useEffect(() => {
    if (!selectedId) return
    const endpoint = `/api/toolbox/items/${encodeURIComponent(selectedId)}`
    const abort = new AbortController()
    async function load() {
      try {
        const response = await fetch(endpoint, { signal: abort.signal, cache: 'no-store' })
        if (!response.ok) throw new Error('Entry unavailable')
        const { item } = await response.json() as { item: ToolboxEntry }
        if (!abort.signal.aborted) setDetail({ key: detailKey, item })
      } catch {
        if (!abort.signal.aborted) setDetail({ key: detailKey, unavailable: true })
      }
    }
    void load()
    return () => abort.abort()
  }, [selectedId, detailKey])

  function changeFilters(next: typeof filters) {
    setFilters(next)
    updateLocation(next)
  }

  function openItem(event: MouseEvent<HTMLButtonElement>, id: string) {
    activeTrigger.current = event.currentTarget
    updateLocation({ item: id }, true)
    setSelectedId(id)
  }

  function closeItem() {
    setSelectedId(null)
    if (window.history.state?.toolboxDetail) window.history.back()
    else updateLocation({ item: null })
  }

  function restoreFocus(event: Event) {
    event.preventDefault()
    const target = activeTrigger.current?.isConnected ? activeTrigger.current : searchInput.current
    target?.focus({ preventScroll: true })
    activeTrigger.current = null
  }

  function refreshAccess() {
    setResult(null)
    setDetail(null)
    setRevision(value => value + 1)
  }

  const visibleItems = currentResult?.catalog?.items

  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-6xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
      <ToolboxDetails
        id={selectedId}
        detail={detail?.key === detailKey ? detail : null}
        close={closeItem}
        restoreFocus={restoreFocus}
      >
        <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 sm:mb-10">
          <div className="min-w-0">
            <div className="mb-4 inline-grid size-10 place-items-center rounded-lg border border-[var(--border-strong)] bg-accent text-[var(--accent-blue-soft)]">
              <LibraryBig aria-hidden className="size-5" />
            </div>
            <h1 className="text-[2.65rem] font-semibold leading-none sm:text-6xl">Capy Toolbox</h1>
            <p className="mt-4 text-base text-[var(--text-secondary)]">Find tools, skills, and references by what you need to do.</p>
          </div>
          <CatalogAccess access={access} onChange={refreshAccess} />
        </header>
        <div role="search" className="relative">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            ref={searchInput}
            type="search"
            aria-label="Search Toolbox"
            placeholder="Search by task, name, or stack"
            value={filters.query}
            onChange={event => changeFilters({ ...filters, query: event.target.value })}
            className="w-full rounded-xl border border-[var(--border-strong)] bg-card py-4 pl-12 pr-4 text-base placeholder:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-ring"
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 sm:justify-between">
          <div role="group" aria-label="Browse catalog" className="flex flex-wrap gap-2">
            {sections.map(([id, name]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filters.section === id}
                onClick={() => changeFilters({ ...filters, section: id })}
                className="min-h-11 cursor-pointer rounded-lg border border-transparent px-2.5 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring aria-pressed:border-[var(--border-strong)] aria-pressed:bg-accent aria-pressed:text-[var(--accent-blue-soft)] sm:px-3"
              >
                {name}
              </button>
            ))}
          </div>
          <button type="button" className={smallButton} aria-expanded={showFilters} aria-controls="toolbox-filters" onClick={() => setShowFilters(open => !open)}>
            <ListFilter className="size-4" aria-hidden /> Filters
          </button>
        </div>
        <div id="toolbox-filters" hidden={!showFilters} className={showFilters ? 'mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4' : 'hidden'}>
          <label className="grid gap-1 text-sm">Stack
            <input className={selectClass} placeholder="e.g. React" value={filters.stack} onChange={event => changeFilters({ ...filters, stack: event.target.value })} />
          </label>
          {([
            ['kind', 'Type', kindLabels],
            ['price', 'Price', priceLabels],
            ['evidence', 'Evidence', evidenceLabels],
          ] as const).map(([key, label, options]) => (
            <label key={key} className="grid gap-1 text-sm">{label}
              <select className={selectClass} value={filters[key]} onChange={event => changeFilters({ ...filters, [key]: event.target.value })}>
                <option value="">All</option>
                {Object.entries(options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          ))}
        </div>
        <section aria-label="Catalog results" className="mt-7 border-t border-[var(--border-strong)]">
          <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-sm text-[var(--text-secondary)]">
            <p role="status">{visibleItems ? `${visibleItems.length} ${visibleItems.length === 1 ? 'entry' : 'entries'}` : currentResult?.error ? 'Could not load the catalog.' : 'Loading catalog…'}</p>
            <p>{access === 'shareable' ? 'Shared catalog' : 'Public shortlist'}</p>
          </div>
          {!!visibleItems?.length && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {visibleItems.map(item => (
                <li key={item.id} className="min-w-0">
                  <DialogTrigger item={item} openItem={openItem} />
                </li>
              ))}
            </ul>
          )}
          {visibleItems?.length === 0 && (
            <p className="rounded-xl border border-dashed border-[var(--border-strong)] px-5 py-8 text-sm text-[var(--text-secondary)]">
              {parameterString ? 'No entries match this search. Try a broader task or remove a filter.' : 'There are no published entries in this catalog yet.'}
            </p>
          )}
        </section>
        <footer className="mt-10 flex flex-wrap items-center gap-4 border-t border-[var(--border-subtle)] pt-4 text-sm">
          <Link href="/toolbox/connect" className="text-[var(--accent-blue-soft)] hover:underline">Connect an AI client</Link>
          <a href="/api/toolbox/export?scope=public&format=markdown" className="inline-flex items-center gap-2 text-[var(--text-secondary)] hover:underline">
            <ArrowDownToLine aria-hidden className="size-4" /> Public Markdown
          </a>
          <a href="/api/toolbox/export?scope=public&format=json" className="text-[var(--text-secondary)] hover:underline">Public JSON</a>
        </footer>
      </ToolboxDetails>
    </main>
  )
}

function DialogTrigger({ item, openItem }: { item: ToolboxEntry; openItem: (event: MouseEvent<HTMLButtonElement>, id: string) => void }) {
  return (
    <button
      id={`toolbox-card-${item.id}`}
      type="button"
      aria-label={`View ${item.name}`}
      aria-haspopup="dialog"
      onClick={event => openItem(event, item.id)}
      className="group flex size-full min-w-0 cursor-pointer items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-card p-4 text-left hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-ring sm:p-5"
    >
      <span className="grid min-w-0 flex-1 gap-1.5">
        <span className="text-xs font-medium text-[var(--accent-blue-soft)]">{kindLabels[item.kind]} · {evidenceLabels[item.evidence]}</span>
        <span className="break-words text-lg font-semibold leading-tight">{item.name}</span>
        <span className="break-words text-sm leading-relaxed text-[var(--text-secondary)]">{item.description}</span>
        {(item.disposition === 'blocked' || item.disposition === 'skip') && <span className="text-xs text-[var(--text-secondary)]">{item.disposition === 'blocked' ? 'Blocked' : 'Skip'}</span>}
      </span>
      <ArrowRight aria-hidden className="size-4 shrink-0 text-[var(--text-secondary)] transition-transform motion-safe:group-hover:translate-x-0.5" />
    </button>
  )
}
