'use client'

import type { Studio } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { container, Photo } from '@/services/app/_components'

/** 촬영하는 장면. 큰 사진 하나와 작은 사진 하나를 번갈아 놓는다. */
export function Scenes({ scenes }: { scenes: Studio['scenes'] }) {
  if (!scenes.length) return null
  return (
    <section aria-label="촬영하는 모습" className="pt-24 md:pt-40">
      <ul className={cn(container, 'grid gap-x-10 gap-y-12 md:grid-cols-12 md:gap-y-24')}>
        {scenes.map(({ name, text, image }, index) => (
          <li key={name} className={cn(['md:col-span-8', 'md:col-span-4 md:self-end', 'md:col-span-5', 'md:col-span-7'][index % 4], index % 2 ? 'max-md:ml-14' : 'max-md:-mx-5')}>
            <Photo image={image} alt="" sizes="(min-width: 768px) 66vw, 100vw" className="aspect-[3/2] w-full" />
            <p className={cn('mt-3 text-body text-pretty md:mt-4', index % 2 === 0 && 'max-md:px-5')}><span className="mr-3 font-medium">{name}</span><span className="text-soft-foreground">{text}</span></p>
          </li>
        ))}
      </ul>
    </section>
  )
}
