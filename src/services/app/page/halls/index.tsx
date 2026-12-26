'use client'

import { useState } from 'react'
import Link from 'next/link'
import { clock, clockLabel, lengthLabel } from '@/lib/booking'
import { lightRange, nearestLight, openRange, sortLights, won, workDays, type Hall, type Studio } from '@/lib/studio'
import { Button } from '@/lib/components/ui/button'
import { cn } from '@/lib/utils'
import { container, LightStage, pageTitle, Photo, Ruler, sectionTitle } from '@/services/app/_components'
import { useStudio } from '@/services/app/state/studio'

export default function Halls() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { studio: info, halls } = studio.view.data
  return (
    <div className="pb-24 md:pb-36">
      <h1 className="sr-only">공간</h1>
      {halls.map((hall, index) => <HallSection key={hall.id} studio={info} hall={hall} first={index === 0} />)}
      {info.places.length ? (
        <section className={cn(container, 'pt-24 md:pt-40')}>
          <h2 className={sectionTitle}>공용 시설</h2>
          <ul className="mt-7 grid gap-10 md:mt-12 md:grid-cols-2">
            {info.places.map(({ name, text, image }) => (
              <li key={name}>
                <Photo image={image} alt={name} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[3/2] w-full" />
                <p className="mt-4 text-title-md font-medium">{name}</p>
                <p className="mt-1 text-body text-pretty text-soft-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

function HallSection({ studio, hall, first }: { studio: Studio; hall: Hall; first: boolean }) {
  const { from, to } = lightRange(hall)
  const [at, setAt] = useState(() => sortLights(hall.lights)[Math.floor(hall.lights.length / 2)].at)
  const range = openRange(studio)
  const rows = [
    ['시간당 요금', `평일 ${won(hall.price)}, 주말 ${won(hall.weekendPrice)}`],
    ['최소 이용 시간', lengthLabel(hall.minMinutes)],
    ['인원', `${hall.basePeople}명까지 기본, 최대 ${hall.maxPeople}명`],
    ['운영 시간', `${workDays(studio, hall.week)}, ${clock(range.from)} – ${clock(range.to)}`],
    ...hall.specs.map(({ name, value }) => [name, value]),
  ]
  return (
    <section id={hall.slug} aria-label={hall.name} className={cn('scroll-mt-20', first ? '' : 'pt-24 md:pt-40')}>
      <LightStage lights={hall.lights} at={at} alt={`${hall.name}, ${clockLabel(at)}`} eager={first} />
      <div className={container}>
        <div className="mt-10 grid gap-x-10 gap-y-2 md:grid-cols-[16rem_1fr]">
          <p className="wide text-[2rem] leading-none md:text-[2.75rem]" aria-hidden="true">{clock(at)}</p>
          <div>
            <Ruler from={from} to={to} at={at} onChange={setAt} label={`${hall.name}에서 빛을 볼 시각`} />
            <p aria-live="polite" className="text-body text-soft-foreground">{nearestLight(hall.lights, at).text}</p>
          </div>
        </div>
        <div className="mt-12 grid gap-10 md:mt-20 md:grid-cols-12">
          <div className="md:col-span-5">
            <h2 className={pageTitle}>{hall.name}</h2>
            <p className="mt-2 text-title-md font-normal">{hall.line}</p>
            <p className="mt-5 max-w-md text-body text-pretty text-soft-foreground">{hall.text}</p>
            <Button asChild className="mt-7 h-13 px-8 text-body font-medium"><Link href={`/reserve?hall=${hall.slug}`}>{hall.name} 예약 일정 보기</Link></Button>
          </div>
          <dl className="border-t border-foreground md:col-span-6 md:col-start-7">
            {rows.map(([name, value]) => (
              <div key={name} className="flex justify-between gap-6 border-b border-border py-3.5 text-body">
                <dt className="shrink-0 text-muted-foreground">{name}</dt>
                <dd className="text-right tabular-nums">{value}</dd>
              </div>
            ))}
            {hall.included.length ? (
              <div className="flex justify-between gap-6 border-b border-border py-3.5 text-body">
                <dt className="shrink-0 text-muted-foreground">기본 제공</dt>
                <dd className="text-right text-pretty">{hall.included.join(', ')}</dd>
              </div>
            ) : null}
          </dl>
        </div>
      </div>
    </section>
  )
}
