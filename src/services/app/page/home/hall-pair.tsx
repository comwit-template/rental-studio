'use client'

import Link from 'next/link'
import { lengthLabel } from '@/lib/booking'
import { sortLights, won, type Hall } from '@/lib/studio'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle } from '@/services/app/_components'

/** 홀을 세로 사진으로 나란히 세운다. 첫 화면과 다르게 늦은 오후의 빛을 쓴다. */
export function HallPair({ halls }: { halls: Hall[] }) {
  return (
    <section className="pt-20 md:pt-36">
      <h2 className={cn(container, sectionTitle)}>홀별 채광과 대관료</h2>
      <ul className="mt-7 grid gap-10 md:mt-12 md:grid-cols-2 md:gap-1">
        {halls.map((hall) => {
          const lights = sortLights(hall.lights)
          const light = lights.at(-2) ?? lights[0]
          return (
            <li key={hall.id}>
              <Link href={`/halls#${hall.slug}`} className={cn('group block', focusRing)}>
                <Photo image={light.mobileImage} alt={`${hall.name}의 늦은 오후`} sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/5] w-full" />
                <div className="grid grid-cols-[1fr_auto] gap-x-6 px-5 pt-5 sm:px-10">
                  <p className="text-title-lg font-normal underline-offset-8 group-hover:underline">{hall.name}</p>
                  <p className="text-title-lg font-normal tabular-nums">{won(hall.price)}</p>
                  <p className="text-body text-soft-foreground">{hall.line}</p>
                  <p className="text-right text-body text-muted-foreground tabular-nums">평일 시간당 · 최소 {lengthLabel(hall.minMinutes)}</p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
