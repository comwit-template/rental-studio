'use client'

import { useState } from 'react'
import Link from 'next/link'
import { clock, clockLabel } from '@/lib/booking'
import { closestStart, lightStarts, sortLights } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, HallTabs, pageTitle, textLink, useRents } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

/** 하루를 필름처럼 위에서 아래로 늘어놓는다. 같은 자리라 빛만 달라 보인다. */
export default function LightPage() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  const { calendar } = useRents()
  const [picked, setPicked] = useState<string | null>(null)
  if (!studio.view.data) return null
  const { studio: info, halls } = studio.view.data
  const hall = halls.find(({ id }) => id === picked) ?? halls[0]
  if (!hall) return null
  const starts = calendar ? lightStarts(info, hall, calendar) : []
  return (
    <div className="pb-24 md:pb-36">
      <div className={cn(container, 'flex flex-wrap items-end justify-between gap-x-10 gap-y-4 pt-8 pb-7 md:pt-14 md:pb-10')}>
        <div>
          <h1 className={pageTitle}>시간대별 채광</h1>
          <p className="mt-2 text-body text-pretty text-soft-foreground">{info.lightNote}</p>
        </div>
        <HallTabs halls={halls} value={hall.id} onChange={({ id }) => setPicked(id)} />
      </div>
      <ol>
        {sortLights(hall.lights).map(({ at, text, image, mobileImage }, index) => {
          const start = closestStart(starts, at)
          return (
            <li key={`${hall.id}${at}`} className="relative">
              <picture>
                <source media="(min-width: 768px)" srcSet={image.url} width={image.width} height={image.height} />
                <img src={mobileImage.url} width={mobileImage.width} height={mobileImage.height} alt={`${hall.name}, ${clockLabel(at)}`} loading={index ? 'lazy' : 'eager'} className="block aspect-[4/5] w-full bg-secondary object-cover md:aspect-[21/9]" />
              </picture>
              <div className={cn(container, 'grid grid-cols-[1fr_auto] items-center gap-x-6 pt-4 pb-14 md:grid-cols-[14rem_1fr_auto] md:pt-6 md:pb-24')}>
                <p className="wide text-[2.25rem] leading-none tracking-[-0.03em] md:text-[3.25rem]">{clock(at)}</p>
                <p className="text-body text-pretty text-soft-foreground max-md:order-last max-md:col-span-2 max-md:mt-2">{text}</p>
                <Link href={`/reserve?hall=${hall.slug}${start === null ? '' : `&at=${clock(start)}`}`} className={textLink}>
                  {start === null ? '예약 가능 일정 보기' : `${clock(start)} 시작 일정 보기`}
                </Link>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
