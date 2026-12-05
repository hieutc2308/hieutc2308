import type { Metadata } from 'next'
import { CatalogBrowser } from '@/features/toolbox/components/CatalogBrowser'

export const metadata: Metadata = {
  title: 'Capy Toolbox | Tran Chi Hieu',
  description: 'Find tools, skills, and references for AI and frontend work.',
}

export default async function ToolboxPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === 'string') params.set(key, value)
  }

  return <CatalogBrowser initialQuery={params.toString()} />
}
