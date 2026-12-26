'use client'

import Link from 'next/link'
import { won, type Gear } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, Photo, sectionTitle, textLink } from '@/services/app/_components'

/** 장비 몇 가지만 한 줄로. 나머지는 장비 화면에서 본다. */
export function GearRow({ gear }: { gear: Gear[] }) {
  if (!gear.length) return null
  return (
    <section className="pt-24 md:pt-40">
      <div className={cn(container, 'flex items-end justify-between gap-6')}>
        <h2 className={sectionTitle}>촬영 장비 대여</h2>
        <Link href="/gear" className={cn(textLink, 'shrink-0')}>장비 {gear.length}가지 보기</Link>
      </div>
      <ul className="no-scrollbar mt-7 flex snap-x gap-1 overflow-x-auto px-5 sm:px-10 md:mt-10 md:grid md:grid-cols-6 md:px-0">
        {gear.slice(0, 6).map(({ id, name, price, per, image }) => (
          <li key={id} className="w-[42vw] shrink-0 snap-start scroll-ml-5 md:w-auto">
            <Photo image={image} alt="" sizes="(min-width: 768px) 17vw, 42vw" className="aspect-square w-full" />
            <p className="mt-3 text-label md:px-4"><span className="block font-medium">{name}</span><span className="text-muted-foreground tabular-nums">{per === 'hour' ? '시간당 ' : '대관 1회당 '}{won(price)}</span></p>
          </li>
        ))}
      </ul>
    </section>
  )
}
