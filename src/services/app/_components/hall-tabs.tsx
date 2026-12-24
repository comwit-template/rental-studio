'use client'

import { Button } from '@/lib/components/ui/button'
import type { Hall } from '@/lib/studio'
import { cn } from '@/lib/utils'

/** 홀 고르기. 고른 이름에만 줄을 긋는다. */
export function HallTabs({ halls, value, onChange, className }: { halls: Hall[]; value: string; onChange(hall: Hall): void; className?: string }) {
  if (halls.length < 2) return null
  return (
    <div role="radiogroup" aria-label="홀" className={cn('flex gap-7', className)}>
      {halls.map((hall) => {
        const on = hall.id === value
        return (
          <Button key={hall.id} type="button" variant="plain" size="none" role="radio" aria-checked={on} onClick={() => onChange(hall)} className={cn('h-11 border-b text-title-md', on ? 'border-current font-medium' : 'border-transparent font-normal opacity-55 hover:opacity-100')}>
            {hall.name}
          </Button>
        )
      })}
    </div>
  )
}
