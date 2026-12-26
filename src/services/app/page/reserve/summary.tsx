'use client'

import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { QuoteLines } from '@/services/app/_components'
import { NextButton, type BarProps } from './next-bar'

/** 넓은 화면의 옆칸. 고를 때마다 총액이 바뀐다. */
export function Summary(props: BarProps) {
  const { hall, day, start, minutes, people, price } = props.draft
  return (
    <aside aria-label="대관 내역" className="hidden self-start lg:sticky lg:top-28 lg:block">
      <p className="text-title-lg font-normal">{hall.name}</p>
      <p className="mt-1 text-body text-soft-foreground">{day ? dayLabel(day) : '날짜 미선택'}</p>
      <p className="wide mt-4 text-[1.75rem] leading-none tracking-[-0.03em]">{start === null ? '––:––' : `${clock(start)} – ${clock(start + minutes)}`}</p>
      <p className="mt-3 mb-5 text-label text-muted-foreground">{people}명 · {lengthLabel(minutes)}{start === null ? ' 기준 예상 금액' : ''}</p>
      <QuoteLines {...price} />
      <div className="mt-6"><NextButton {...props} /></div>
    </aside>
  )
}
