'use client'

import { clockLabel, type Minute, type Span } from '@/lib/booking'
import { cn } from '@/lib/utils'

/**
 * 하루의 눈금. 10분마다 짧은 금, 한 시간마다 긴 금을 긋는다. 색은 글자색을 이어받는다.
 * onChange 가 있으면 끌거나 화살표 키로 시각을 옮긴다. busy 는 찬 시간, picked 는 고른 시간이다.
 */
export function Ruler({ from, to, at, onChange, busy = [], picked, label = '시각', className }: { from: Minute; to: Minute; at?: Minute; onChange?(at: Minute): void; busy?: Span[]; picked?: Span | null; label?: string; className?: string }) {
  const place = (minute: Minute) => `${((Math.min(to, Math.max(from, minute)) - from) / (to - from)) * 100}%`
  const ticks = Array.from({ length: Math.floor((to - from) / 10) + 1 }, (_, index) => from + index * 10)
  const hours = ticks.filter((minute) => minute % 60 === 0)
  const band = ([a, b]: Span) => ({ left: place(a), width: `calc(${place(b)} - ${place(a)})` })
  return (
    <div className={cn('relative h-16 select-none', className)}>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-7 border-b border-current">
        {ticks.map((minute) => (
          <span key={minute} style={{ left: place(minute) }} className={cn('absolute bottom-0 w-px -translate-x-1/2 bg-current', minute % 60 === 0 ? 'h-4' : minute % 30 === 0 ? 'h-2.5 opacity-60' : 'h-1.5 opacity-35 max-sm:hidden')} />
        ))}
        {busy.map((span) => <span key={span[0]} style={band(span)} className="hatch absolute bottom-0 h-4 bg-background" />)}
        {picked ? <span style={band(picked)} className="absolute bottom-0 h-4 bg-foreground" /> : null}
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 top-9">
        {hours.map((minute, index) => (
          <span key={minute} style={{ left: place(minute) }} className={cn('wide absolute text-[0.75rem] leading-4 font-[400]', index === 0 ? '' : index === hours.length - 1 ? '-translate-x-full' : '-translate-x-1/2', index % 2 && 'max-sm:hidden')}>
            {minute / 60}
          </span>
        ))}
      </div>
      {onChange && at !== undefined ? (
        <>
          <input
            type="range"
            min={from}
            max={to}
            step={10}
            value={at}
            aria-label={label}
            aria-valuetext={clockLabel(at)}
            onChange={(event) => onChange(Number(event.target.value))}
            className="peer absolute -inset-x-3 -top-4 z-raised h-20 w-[calc(100%+1.5rem)] cursor-ew-resize touch-pan-y opacity-0"
          />
          <span aria-hidden="true" style={{ left: place(at) }} className="pointer-events-none absolute -top-5 h-12 w-0.5 -translate-x-1/2 bg-current before:absolute before:-top-1 before:left-1/2 before:size-2.5 before:-translate-x-1/2 before:rounded-full before:bg-current peer-focus-visible:before:ring-4 peer-focus-visible:before:ring-current/25" />
        </>
      ) : null}
    </div>
  )
}
