'use client'

import { useState } from 'react'
import Link from 'next/link'
import { lengthLabel } from '@/lib/booking'
import { PER, quote, rentLengths, won, type Hall, type Studio } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { SegmentedControl } from '@/lib/components/ui/segmented-control'
import { cn } from '@/lib/utils'
import { container, HallTabs, HoursTable, pageTitle, QuoteLines, sectionTitle, Stepper } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function PricePage() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data?.halls.length) return null
  const { studio: info, halls } = studio.view.data
  return (
    <div className={cn(container, 'pt-8 pb-24 md:pt-14 md:pb-36')}>
      <h1 className={pageTitle}>요금</h1>
      {info.priceNote ? <p className="mt-2 text-body text-pretty text-soft-foreground">{info.priceNote}</p> : null}
      <ul className="mt-8 border-t border-foreground md:mt-14">
        {halls.map((hall) => (
          <li key={hall.id} className="grid gap-x-10 gap-y-3 border-b border-border py-7 md:grid-cols-[1fr_auto_auto] md:items-end md:py-10">
            <div>
              <h2 className="text-title-lg font-normal">{hall.name}</h2>
              <p className="mt-1 text-body text-pretty text-soft-foreground">최소 {lengthLabel(hall.minMinutes)} · 기본 {hall.basePeople}명 · 최대 {hall.maxPeople}명<br />기준 인원 초과 시 1인당 시간당 {won(hall.extraPrice)} 추가</p>
            </div>
            <Hourly name="평일 시간당" amount={hall.price} />
            <Hourly name="주말 시간당" amount={hall.weekendPrice} />
          </li>
        ))}
      </ul>
      <Calculator studio={info} halls={halls} />
      <div className="grid gap-14 pt-24 md:grid-cols-3 md:gap-12 md:pt-40">
        <section>
          <h2 className={sectionTitle}>장비 대여료</h2>
          <dl className="mt-5 border-t border-foreground text-body">
            {info.gear.map(({ id, name, price, per }) => (
              <div key={id} className="flex justify-between gap-4 border-b border-border py-3"><dt>{name}</dt><dd className="text-right tabular-nums">{won(price)}<span className="ml-2 inline-block w-14 text-label text-muted-foreground">{PER[per]}</span></dd></div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className={sectionTitle}>운영 시간</h2>
          <HoursTable hours={info.hours} className="mt-5" />
          <p className="mt-4 text-label text-pretty text-muted-foreground">예약 사이에 준비와 정리 시간 {lengthLabel(info.booking.before + info.booking.after)}을 둡니다. 이 시간에는 요금을 받지 않습니다.</p>
        </section>
        <section>
          <h2 className={sectionTitle}>취소 및 환불</h2>
          <dl className="mt-5 border-t border-foreground text-body">
            {info.refunds.map(({ when, back }) => <div key={when} className="flex justify-between gap-4 border-b border-border py-3.5"><dt className="text-soft-foreground">{when}</dt><dd className="text-right">{back}</dd></div>)}
          </dl>
        </section>
      </div>
    </div>
  )
}

const Hourly = ({ name, amount }: { name: string; amount: number }) => (
  <p className="flex items-baseline justify-between gap-6 md:block md:text-right">
    <span className="text-label text-muted-foreground">{name}</span>
    <span className="block text-[1.75rem] leading-tight font-light tracking-[-0.03em] tabular-nums md:mt-1 md:text-[2.5rem]">{won(amount)}</span>
  </p>
)

/** 미리 셈해 보기. 예약과 서버가 쓰는 `quote` 를 그대로 쓴다. */
function Calculator({ studio, halls }: { studio: Studio; halls: Hall[] }) {
  const [hall, setHall] = useState(halls[0])
  const [weekend, setWeekend] = useState(false)
  const [length, setLength] = useState(halls[0].minMinutes)
  const [people, setPeople] = useState(4)
  const lengths = rentLengths(studio, hall, undefined, null)
  const minutes = lengths.includes(length) ? length : hall.minMinutes
  const crew = Math.min(people, hall.maxPeople)
  const at = lengths.indexOf(minutes)
  // 2023-01-02 는 월요일, 2023-01-07 은 토요일이다.
  const { lines, total } = quote(hall, studio.gear, { day: weekend ? '2023-01-07' : '2023-01-02', minutes, people: crew, gear: {} })
  return (
    <section className="grid gap-10 pt-24 md:grid-cols-2 md:gap-20 md:pt-40">
      <div>
        <h2 className={sectionTitle}>예상 대관료</h2>
        <p className="mt-2 text-label text-muted-foreground">장비 대여료는 별도입니다. 실제 요금은 선택한 날짜와 이용 시간에 따라 달라집니다.</p>
        <HallTabs halls={halls} value={hall.id} onChange={setHall} className="mt-6" />
        <div className="mt-7 flex flex-wrap gap-4">
          <SegmentedControl aria-label="요일" size="md" options={[{ value: 'week', label: '평일' }, { value: 'end', label: '주말' }]} value={weekend ? 'end' : 'week'} onValueChange={(value) => setWeekend(value === 'end')} className="h-12 rounded-none" />
          <Stepper label="이용 시간" value={minutes} text={lengthLabel(minutes)} canLess={at > 0} canMore={at < lengths.length - 1} onLess={() => setLength(lengths[at - 1])} onMore={() => setLength(lengths[at + 1])} />
          <Stepper label="인원" value={crew} text={`${crew}명`} canLess={crew > 1} canMore={crew < hall.maxPeople} onLess={() => setPeople(crew - 1)} onMore={() => setPeople(crew + 1)} />
        </div>
      </div>
      <div>
        <QuoteLines lines={lines} total={total} />
        <Button asChild className="mt-7 h-13 w-full text-body font-medium"><Link href={`/reserve?hall=${hall.slug}&len=${minutes}&people=${crew}`}>예약 날짜 선택</Link></Button>
      </div>
    </section>
  )
}
