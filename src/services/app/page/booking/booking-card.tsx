'use client'

import Link from 'next/link'
import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { nearestLight, type Booking, type Hall, type Studio } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, pageTitle, QuoteLines } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '스튜디오에서 확인하고 있어요. 확정하면 적어 주신 번호로 입금 방법과 함께 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '예약한 시각 10분 전부터 들어오실 수 있어요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '이용을 마쳤어요', text: '두고 가신 물건이 있으면 전화로 알려 주세요.' },
}

/** 예약한 시각의 빛을 맨 위에 보여 준다. */
export function BookingCard({ booking: item, studio, hall }: { booking: Booking; studio: Studio; hall?: Hall }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const light = hall ? nearestLight(hall.lights, item.start) : null
  const rows = [
    ['예약번호', item.code],
    ['홀', item.hallName],
    ['인원', `${item.people}명`],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['오시는 곳', studio.location.address],
  ]
  return (
    <div className="pb-24 md:pb-36">
      {light ? (
        <picture>
          <source media="(min-width: 768px)" srcSet={light.image.url} width={light.image.width} height={light.image.height} />
          <img src={light.image.url} width={light.image.width} height={light.image.height} alt={`${item.hallName}, 예약한 시각의 빛`} className={cn('block aspect-[21/9] w-full bg-secondary object-cover', item.status === 'cancelled' && 'opacity-40')} />
        </picture>
      ) : null}
      <div className={cn(container, 'grid gap-12 pt-8 md:pt-12 lg:grid-cols-[1fr_24rem] lg:gap-20')}>
        <div>
          <h1 className={pageTitle}>{head.title}</h1>
          <p className="mt-2 text-body text-pretty text-soft-foreground">{head.text}</p>
          <p className={cn('mt-9 text-title-lg font-normal', item.status === 'cancelled' && 'text-muted-foreground')}>{dayLabel(item.day)}, {lengthLabel(item.minutes)}</p>
          <p className={cn('wide mt-2 text-[2rem] leading-none tracking-[-0.03em] md:text-[3.5rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-1')}>{clock(item.start)} – {clock(item.start + item.minutes)}</p>
          {sampleSite ? <p className="mt-7 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">견본이라 실제로는 접수되지 않았어요. 이 브라우저에만 남아 있어요.</p> : null}
          <dl className="mt-8 border-t border-foreground">
            {rows.map(([name, value]) => (
              <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                <dt className="text-label text-muted-foreground">{name}</dt>
                <dd className={cn('text-body whitespace-pre-line', name === '예약번호' && 'font-medium tracking-wider')}>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-7 flex flex-wrap gap-2">
            <Button type="button" variant="outline" className="h-12 px-5" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
            {item.status === 'requested' ? (
              <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
            ) : null}
            {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">다시 예약하기</Link></Button>}
          </div>
          {item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">시각을 바꾸거나 취소하려면 <a href={`tel:${studio.contact.phone}`} className="tabular-nums underline underline-offset-4">{studio.contact.phone}</a>로 전화해 주세요.</p> : null}
        </div>
        <aside className="self-start">
          <QuoteLines lines={item.lines} total={item.total} />
          <h2 className="mt-12 text-title-md font-medium">쓰시기 전에</h2>
          <dl className="mt-3 border-t border-border">
            {studio.guides.map(({ title, text }) => (
              <div key={title} className="border-b border-border py-4"><dt className="text-body font-medium">{title}</dt><dd className="mt-1 text-body-sm text-pretty text-soft-foreground">{text}</dd></div>
            ))}
          </dl>
        </aside>
      </div>
    </div>
  )
}
