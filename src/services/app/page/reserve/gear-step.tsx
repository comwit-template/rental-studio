'use client'

import type { Gear } from '@/lib/studio'
import { GearGrid, pageTitle } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function GearStep({ gear, draft }: { gear: Gear[]; draft: Draft }) {
  return (
    <>
      <h1 className={pageTitle}>장비가 필요하세요?</h1>
      <p className="mt-2 text-body text-soft-foreground">없으면 그대로 넘어가세요. 담은 장비는 홀에 미리 가져다 두어요.</p>
      <GearGrid gear={gear} picked={draft.gear} onChange={(id, count) => draft.go({ gear: { ...draft.gear, [id]: count } })} className="mt-8 sm:grid-cols-3 xl:grid-cols-4" />
    </>
  )
}
