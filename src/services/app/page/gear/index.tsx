'use client'

import { useState } from 'react'
import Link from 'next/link'
import { gearParam, won } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, GearGrid, pageTitle } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

/** 여기서 담은 장비는 주소에 실려 예약으로 넘어간다. */
export default function GearPage() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  const [picked, setPicked] = useState<Record<string, number>>({})
  if (!studio.view.data) return null
  const { gear } = studio.view.data.studio
  const chosen = gear.filter(({ id }) => picked[id])
  const once = chosen.filter(({ per }) => per === 'use').reduce((sum, { id, price }) => sum + price * picked[id], 0)
  const hourly = chosen.filter(({ per }) => per === 'hour').reduce((sum, { id, price }) => sum + price * picked[id], 0)
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn(container, 'pt-8 pb-8 md:pt-14 md:pb-12')}>
        <h1 className={pageTitle}>장비</h1>
        <p className="mt-2 text-body text-pretty text-soft-foreground">대관 신청 시 선택한 장비를 홀에 미리 준비합니다.</p>
      </div>
      <GearGrid gear={gear} picked={picked} onChange={(id, count) => setPicked((now) => ({ ...now, [id]: count }))} className="px-5 sm:px-10 md:grid-cols-4 md:gap-y-16 xl:mx-auto xl:max-w-[1680px]" />
      {chosen.length ? (
        <div className="sticky bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-sticky mt-10 border-y border-foreground bg-card md:bottom-0">
          <div className={cn(container, 'flex items-center justify-between gap-4 py-3')}>
            <p className="min-w-0 text-label"><span className="block truncate font-medium">{chosen.map(({ id, name }) => `${name} ${picked[id]}`).join(', ')}</span><span className="text-muted-foreground tabular-nums">{[once && won(once), hourly && `시간당 ${won(hourly)}`].filter(Boolean).join(' + ')}</span></p>
            <Button asChild className="h-12 shrink-0 px-6 text-body font-medium"><Link href={`/reserve?gear=${gearParam(picked)}`}>예약 일정 선택</Link></Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
