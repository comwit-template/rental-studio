'use client'

import type { Gear } from '@/lib/studio'
import { GearGrid, pageTitle } from '@/services/app/_components'
import type { Draft } from './use-draft'

export function GearStep({ gear, draft }: { gear: Gear[]; draft: Draft }) {
  return (
    <>
      <h1 className={pageTitle}>촬영 장비 선택</h1>
      <p className="mt-2 text-body text-soft-foreground">장비 대여는 선택 사항입니다. 신청한 장비는 홀에 미리 준비합니다.</p>
      <GearGrid gear={gear} picked={draft.gear} onChange={(id, count) => draft.go({ gear: { ...draft.gear, [id]: count } })} className="mt-8 sm:grid-cols-3 xl:grid-cols-4" />
    </>
  )
}
