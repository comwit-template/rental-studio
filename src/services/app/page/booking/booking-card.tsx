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
  requested: { title: '예약 신청을 접수했습니다', text: '스튜디오에서 일정을 확인한 뒤 입력하신 번호로 확정 여부와 입금 방법을 안내합니다.' },
  confirmed: { title: '예약을 확정했습니다', text: '대관 시작 10분 전부터 입장할 수 있습니다.' },
  cancelled: { title: '예약 취소', text: '다른 일정으로 다시 신청할 수 있습니다.' },
  done: { title: '이용 완료', text: '두고 가신 물건이 있으면 전화로 알려 주세요.' },
}

/** 예약한 시각의 빛을 맨 위에 보여 준다. */
export function BookingCard({ booking: item, studio, hall }: { booking: Booking; studio: Studio; hall?: Hall }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const head = sampleSite
    ? { title: item.status === 'cancelled' ? '저장한 신청을 취소했습니다' : '이 브라우저에만 저장했습니다', text: '스튜디오에 신청서를 보내지 않았습니다. 실제 예약이나 결제 내역은 없습니다.' }
    : HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const light = hall ? nearestLight(hall.lights, item.start) : null
  const rows = [
    ['예약번호', item.code],
    ['홀', item.hallName],
    ['인원', `${item.people}명`],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['요청 사항', item.memo]] : []),
    ['스튜디오 주소', studio.location.address],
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
              <Button type="button" variant="ghost" className="h-12 px-5 text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>{sampleSite ? '저장한 신청 취소' : '신청 취소'}</Button>
            ) : null}
            {live ? null : <Button asChild className="h-12 px-5"><Link href="/reserve">예약 일정 보기</Link></Button>}
          </div>
          {!sampleSite && item.status === 'confirmed' ? <p className="mt-4 text-label text-muted-foreground">대관 일정을 바꾸거나 취소하려면 <a href={`tel:${studio.contact.phone}`} className="tabular-nums underline underline-offset-4">{studio.contact.phone}</a>로 전화해 주세요.</p> : null}
        </div>
        <aside className="self-start">
          <QuoteLines lines={item.lines} total={item.total} />
          <h2 className="mt-12 text-title-md font-medium">이용 안내</h2>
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
