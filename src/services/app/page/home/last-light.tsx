'use client'

import Link from 'next/link'
import { clock } from '@/lib/booking'
import { sortLights, type Hall, type Studio } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, LightStage } from '@/services/app/_components'

/** 하루의 마지막 빛. 첫 화면과 같은 자리에서 해만 졌다. */
export function LastLight({ studio, hall }: { studio: Studio; hall: Hall }) {
  const light = sortLights(hall.lights).at(-1)!
  return (
    <section className="relative mt-24 text-white md:mt-40">
      <LightStage lights={[light]} at={light.at} alt={`${hall.name}의 저녁`} />
      <div className="absolute inset-0 flex flex-col justify-between py-8 md:py-10">
        <p className={cn(container, 'wide text-right text-[3.5rem] leading-none tracking-[-0.04em] md:text-[7rem]')}>{clock(light.at)}</p>
        <div className={cn(container, 'flex flex-wrap items-end justify-between gap-5')}>
          <p className="text-title-md font-normal md:text-title-lg">{studio.hero.text}</p>
          <Link href="/reserve" className={cn('flex h-13 items-center bg-white px-8 text-body font-medium text-[#17181a]', focusRing)}>예약 가능 일정 보기</Link>
        </div>
      </div>
    </section>
  )
}
