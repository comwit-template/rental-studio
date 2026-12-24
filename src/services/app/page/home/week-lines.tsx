'use client'

import Link from 'next/link'
import { dayLabel, WEEKDAYS, weekday, type Minute, type Span } from '@/lib/booking'
import { DAY_NOTE, openRange, rentDays, sheetOf, type Hall, type Studio } from '@/lib/studio'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, sectionTitle, useRents } from '@/services/app/_components'

const DAYS = 7
const row = 'grid min-h-16 grid-cols-[3.5rem_1fr_3rem] items-center gap-4 border-b border-border py-3 md:grid-cols-[7rem_1fr_4rem] md:gap-8'

/** 오늘부터 이레. 하루가 눈금 한 줄이고, 찬 시간만 굵다. 예약 달력과 같은 함수로 정한 상태를 적는다. */
export function WeekLines({ studio, halls }: { studio: Studio; halls: Hall[] }) {
  const { calendar, failed } = useRents()
  if (failed) return null
  const range = openRange(studio)
  const days = calendar ? rentDays(studio, halls, calendar).slice(0, DAYS) : null
  return (
    <section className={cn(container, 'pt-24 md:pt-40')}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
        <h2 className={sectionTitle}>이번 주에 빈 시간</h2>
        <p className="text-label text-muted-foreground">가는 선이 비어 있는 시간, 굵은 선이 찬 시간이에요.</p>
      </div>
      <div aria-hidden="true" className="mt-8 grid grid-cols-[3.5rem_1fr_3rem] gap-4 text-caption text-muted-foreground md:grid-cols-[7rem_1fr_4rem] md:gap-8">
        <span />
        <span className="wide flex justify-between font-[400]"><span>{range.from / 60}</span><span>{Math.round((range.from + range.to) / 120)}</span><span>{range.to / 60}</span></span>
      </div>
      <ul className="mt-2 border-t border-foreground">
        {days && calendar
          ? days.map(({ day, state }, index) => {
              const open = state === 'open'
              const body = (
                <>
                  <span className="flex items-baseline gap-2 md:gap-4"><span className="wide text-title-lg font-[300]">{Number(day.slice(8))}</span><span className="text-label text-muted-foreground">{index ? WEEKDAYS[weekday(day)] : '오늘'}</span></span>
                  <span className="space-y-3">
                    {state === 'closed' ? null : halls.map((hall) => <DayLine key={hall.id} name={hall.name} busy={sheetOf(calendar, hall, day)?.busy ?? []} range={range} />)}
                  </span>
                  <span className={cn('text-right text-label', open ? 'font-medium' : 'text-muted-foreground')}>{DAY_NOTE[state]}</span>
                </>
              )
              return (
                <li key={day}>
                  {open ? <Link href={`/reserve?day=${day}`} aria-label={`${dayLabel(day)} 예약하기`} className={cn(row, 'transition-colors hover:bg-card', focusRing)}>{body}</Link> : <span className={cn(row, 'opacity-60')}>{body}</span>}
                </li>
              )
            })
          : Array.from({ length: DAYS }, (_, index) => <li key={index} className={row}><Skeleton className="col-span-3 h-4 w-full" /></li>)}
      </ul>
    </section>
  )
}

function DayLine({ name, busy, range }: { name: string; busy: Span[]; range: { from: Minute; to: Minute } }) {
  const part = (minute: Minute) => ((Math.min(range.to, Math.max(range.from, minute)) - range.from) / (range.to - range.from)) * 100
  return (
    <span className="flex items-center gap-3">
      <span className="w-7 shrink-0 text-caption text-muted-foreground">{name}</span>
      <span className="relative h-1.5 flex-1">
        <span className="absolute inset-x-0 top-1/2 h-px bg-border-strong" />
        {busy.map(([from, to]) => <span key={from} style={{ left: `${part(from)}%`, width: `${part(to) - part(from)}%` }} className="absolute inset-y-0 bg-foreground" />)}
      </span>
    </span>
  )
}
