'use client'

import { useEffect, useState } from 'react'
import type { Minute } from '@/lib/booking'
import { nearestLight, sortLights, type Light } from '@/lib/studio'
import { cn } from '@/lib/utils'

/**
 * 같은 자리에서 시각만 바꿔 찍은 사진을 차례로 겹쳐 둔다. 뒤 시각의 사진을 조금씩 진하게 하면
 * 창과 의자는 그대로 있고 빛과 그림자만 움직인다. 넓은 화면은 21:9, 휴대폰은 4:5 사진을 쓴다.
 */
export function LightStage({ lights, at, alt, eager, className }: { lights: Light[]; at: Minute; alt: string; eager?: boolean; className?: string }) {
  const sorted = sortLights(lights)
  const [first] = useState(() => nearestLight(lights, at).at)
  // 처음에는 보이는 사진만 받고, 나머지는 화면이 뜬 뒤에 받는다.
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  return (
    <div role="img" aria-label={alt} className={cn('relative aspect-[4/5] w-full overflow-hidden md:aspect-[21/9]', className)}>
      {sorted.map((light, index) => {
        if (light.at !== first && !ready) return null
        const before = sorted[index - 1]?.at
        const shown = index === 0 || !ready ? 1 : Math.min(1, Math.max(0, (at - before) / (light.at - before)))
        const { image, mobileImage } = light
        return (
          <picture key={light.at}>
            <source media="(min-width: 768px)" srcSet={image.url} width={image.width} height={image.height} />
            <img
              src={mobileImage.url}
              width={mobileImage.width}
              height={mobileImage.height}
              alt=""
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager ? (light.at === first ? 'high' : 'low') : undefined}
              style={{ opacity: shown }}
              className="absolute inset-0 size-full object-cover"
            />
          </picture>
        )
      })}
    </div>
  )
}
