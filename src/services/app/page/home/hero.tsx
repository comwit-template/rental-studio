'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { clock, clockLabel, lengthLabel, type Minute } from '@/lib/booking'
import { closestStart, lightRange, lightStarts, sortLights, won, type Hall, type Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, floorAt, LightStage, Ruler, useRents } from '@/services/app/_components'

/** 처음 열면 눈금이 첫 빛에서 두 번째 빛까지 천천히 간다. 손을 대면 바로 멈춘다. */
function useMorning(from: Minute, to: Minute) {
  const [at, setAt] = useState(from)
  const [touched, setTouched] = useState(false)
  useEffect(() => {
    if (touched) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setAt(to)
    let frame = 0
    let start: number | null = null
    const step = (now: number) => {
      start ??= now + 700
      const part = Math.min(1, Math.max(0, (now - start) / 2600))
      setAt(from + (to - from) * (1 - (1 - part) ** 3))
      if (part < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [from, to, touched])
  const move = (next: Minute) => {
    setTouched(true)
    setAt(next)
  }
  return [at, move] as const
}

/**
 * 낮은 화면에서는 이름, 시각, 눈금을 사진의 빈 바닥 위로 끌어올려 아래 탭에 가리지 않게 한다. 사진은 줄이지 않는다.
 * 모자란 높이 = 사진 + 이름부터 눈금까지(휴대폰은 탭 60px 포함) − 화면. 의자 발에 닿기 전에 멈추고, 넉넉한 화면에서는 0이다.
 */
const lift =
  'mt-[calc(-1*clamp(0px,125vw+325px+env(safe-area-inset-bottom)-100svh,37vw))] md:mt-[calc(-8px-clamp(0px,42.86vw+149px-100svh,8vw))]'

/**
 * 사진이 화면 위와 양옆 끝까지 닿고, 바닥이 그대로 눈금 자리로 이어진다.
 * 이름은 눈금 끝에 작게 두고, 눈금을 옮기면 사진과 바닥 색이 그 시각의 빛으로 바뀐다.
 */
export function Hero({ studio, hall }: { studio: Studio; hall: Hall }) {
  const { from, to } = lightRange(hall)
  const [at, setAt] = useMorning(from, sortLights(hall.lights)[1]?.at ?? from)
  const shown = Math.round(at / 10) * 10
  const { style, dark } = floorAt(hall.lights, at)
  const { calendar } = useRents()
  const starts = useMemo(() => calendar ? lightStarts(studio, hall, calendar) : [], [studio, hall, calendar])
  const start = closestStart(starts, shown)
  const schedule = `/reserve?hall=${hall.slug}${start === null ? '' : `&at=${clock(start)}`}`
  const suggestion = start === null ? null : `${shown > starts.at(-1)! ? '마지막 대관 시작' : '대관 시작'} ${clock(start)}`
  return (
    <section style={style} data-dark={dark} className={cn('flex flex-col bg-(--floor-m) transition-colors duration-slow md:bg-(--floor) [@media(min-width:1024px)_and_(min-aspect-ratio:4/3)]:min-h-svh', dark ? 'bg-linear-to-b from-transparent from-50% to-black/30 text-white' : 'text-[#17181a]')}>
      <LightStage lights={hall.lights} at={at} alt={`${hall.name}. ${hall.line}`} eager className="melt" />
      <div className={cn(container, lift, 'relative flex-1 pb-8 md:flex md:flex-col md:pb-10')}>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-[auto_1fr] md:items-start">
          <div className="flex items-end justify-between md:block">
            <h1 className="wide text-[1.75rem] leading-7 tracking-[0.01em] md:text-[2rem]">{studio.name}<span className="sr-only"> {studio.koreanName}</span></h1>
            <p className="text-body font-medium tabular-nums md:hidden">{clockLabel(shown).replace(':00', '시')} 채광</p>
          </div>
          <Ruler from={from} to={to} at={shown} onChange={setAt} label="빛을 볼 시각" />
        </div>
        <div className="mt-1 grid gap-x-10 gap-y-3 md:mt-3 md:grid-cols-[auto_1fr_auto] md:items-end">
          <p aria-hidden="true" className="wide text-[clamp(4rem,7vw,7.5rem)] leading-[0.82] tracking-[-0.045em] max-md:hidden md:w-[3.05em]">{clock(shown)}</p>
          <div className="md:pb-1">
            <p className="text-title-md font-normal text-pretty md:text-title-lg">{hall.name} · {studio.hero.title}</p>
            <p className="mt-1 text-label tabular-nums md:text-body">시간당 평일 {won(hall.price)} · 주말 {won(hall.weekendPrice)}</p>
            <p className="mt-1 text-label tabular-nums md:text-body">최소 {lengthLabel(hall.minMinutes)}{suggestion ? ` · ${suggestion}` : null}</p>
          </div>
          <Link href={schedule} className={cn('flex h-13 items-center justify-center px-8 text-body font-medium transition-colors', dark ? 'bg-white text-[#17181a]' : 'bg-[#17181a] text-white', focusRing)}>
            예약 가능 일정 보기
          </Link>
        </div>
        <p className="mt-3 text-caption opacity-85 md:mt-auto md:pt-6">{studio.lightNote}</p>
      </div>
    </section>
  )
}
