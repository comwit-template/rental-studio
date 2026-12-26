'use client'

import { clock, clockLabel, dayLabel, lengthLabel } from '@/lib/booking'
import { DAY_NOTE, isWeekend, nearestLight, openRange, sortLights, startsByLight, won, type Hall, type Studio } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { HallTabs, pageTitle, RentCalendar, Ruler, Stepper } from '@/services/app/_components'
import type { Draft } from './use-draft'

/** 홀 → 날짜 → 빛으로 고르는 시작 시각 → 이용 시간과 인원 */
export function TimeStep({ studio, halls, draft }: { studio: Studio; halls: Hall[]; draft: Draft }) {
  const { hall, days, asked, askedDay, day, starts, wanted, start, sheet, go } = draft
  const light = nearestLight(hall.lights, start ?? wanted ?? sortLights(hall.lights)[1]?.at ?? 0)
  const range = openRange(studio)
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h1 className={pageTitle}>대관 일정</h1>
        <HallTabs halls={halls} value={hall.id} onChange={({ slug }) => go({ hall: slug })} />
      </div>
      <div className="-mx-5 mt-6 sm:-mx-10 lg:mx-0">
        <img src={light.image.url} width={light.image.width} height={light.image.height} alt={`${hall.name}, ${clockLabel(light.at)}의 빛`} className="block aspect-[21/9] w-full bg-secondary object-cover" />
      </div>
      <p className="mt-3 flex flex-wrap justify-between gap-x-6 text-label text-muted-foreground"><span>{clockLabel(light.at)} 채광 · {light.text}</span><span className="tabular-nums">최소 {lengthLabel(hall.minMinutes)} · {day && isWeekend(day) ? '주말' : '평일'} 시간당 {won(day && isWeekend(day) ? hall.weekendPrice : hall.price)}</span></p>

      <div className="mt-10 grid gap-10 xl:grid-cols-[1fr_1.15fr] xl:gap-14">
        {days ? <RentCalendar key={hall.id} days={days} value={day} onChange={(next) => go({ day: next })} /> : <Skeleton className="h-[26rem] w-full" />}
        <div aria-live="polite" id="times" className="scroll-mt-24">
          {day ? (
            <>
              <h2 className="flex min-h-11 items-center text-title-md font-medium">{dayLabel(day)} 대관 시작 시간</h2>
              {asked ? null : <p className="mb-2 text-label text-muted-foreground">{start === null ? '예약 가능한 가장 가까운 날짜입니다.' : `${clock(start)}에 시작할 수 있는 가장 가까운 날짜입니다.`}</p>}
              {wanted !== null && start === null ? <p className="mb-2 text-label text-destructive">이날은 {clock(wanted)}에 시작할 수 없습니다. 다른 시간이나 날짜를 선택해 주세요.</p> : null}
              <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
                {startsByLight(hall.lights, starts).map(({ light: item, starts: list }) => (
                  <li key={item.at} className={cn(!list.length && 'opacity-45')}>
                    <img src={item.image.thumb ?? item.image.url} width={item.image.width} height={item.image.height} alt={`${clockLabel(item.at)}의 빛`} className="block aspect-[21/9] w-full bg-secondary object-cover" />
                    {list.length ? (
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                        {list.map((one) => {
                          const on = one === start
                          return (
                            <Button key={one} type="button" variant="outline" aria-pressed={on} onClick={() => go({ day, at: one })} className={cn('h-11 px-0 text-body font-normal tabular-nums', on ? 'border-primary bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : 'border-border bg-card')}>
                              {clock(one)}
                            </Button>
                          )
                        })}
                      </div>
                    ) : <p className="mt-2 text-label text-muted-foreground">{clock(item.at)} 시작 불가</p>}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-body text-muted-foreground xl:pt-3">
              {askedDay && askedDay.state !== 'open'
                ? `${dayLabel(askedDay.day)} · ${askedDay.state === 'away' ? `${hall.name}에 ${lengthLabel(hall.minMinutes)} 이상 빈 시간이 없습니다` : askedDay.state === 'closed' ? '휴무일입니다' : `${DAY_NOTE[askedDay.state]}입니다`}. 다른 날짜를 선택해 주세요.`
                : '달력에서 예약 가능한 날짜를 선택해 주세요.'}
            </p>
          )}
        </div>
      </div>
      {day && sheet && start !== null ? <Length studio={studio} draft={draft} range={range} /> : null}
    </>
  )
}

function Length({ studio, draft, range }: { studio: Studio; draft: Draft; range: { from: number; to: number } }) {
  const { hall, sheet, start, minutes, lengths, people, go } = draft
  const at = lengths.indexOf(minutes)
  const end = start! + minutes
  return (
    <section id="length" className="rise mt-12 scroll-mt-24 border-t border-foreground pt-7">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <p className="wide text-[2rem] leading-none tracking-[-0.03em] sm:text-[3rem]">{clock(start!)} – {clock(end)}</p>
        <div className="flex flex-wrap gap-3">
          <Stepper label="이용 시간" value={minutes} text={lengthLabel(minutes)} canLess={at > 0} canMore={at < lengths.length - 1} onLess={() => go({ len: lengths[at - 1] })} onMore={() => go({ len: lengths[at + 1] })} />
          <Stepper label="인원" value={people} text={`${people}명`} canLess={people > 1} canMore={people < hall.maxPeople} onLess={() => go({ people: people - 1 })} onMore={() => go({ people: people + 1 })} />
        </div>
      </div>
      <Ruler from={range.from} to={range.to} busy={sheet!.busy} picked={[start!, end]} className="mt-8" />
      <p className="text-label text-pretty text-muted-foreground">
        {hall.name} 최소 대관 시간은 {lengthLabel(hall.minMinutes)}입니다. {lengthLabel(studio.booking.unit)} 단위로 연장할 수 있습니다. 검은색은 선택한 시간, 빗금은 예약 불가 시간입니다.
        {at === lengths.length - 1 && minutes < hall.maxMinutes ? ' 다음 예약이나 마감 시간 때문에 더 연장할 수 없습니다.' : ''}
      </p>
    </section>
  )
}
