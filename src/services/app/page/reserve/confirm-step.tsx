'use client'

import { clock, dayLabel, lengthLabel } from '@/lib/booking'
import type { Question, Studio } from '@/lib/studio'
import { sampleSite } from '@/lib/site-mode'
import { pageTitle, QuoteLines } from '@/services/app/_components'
import type { Person } from './person-step'
import type { Draft } from './use-draft'

export function ConfirmStep({ studio, draft, person, questions }: { studio: Studio; draft: Draft; person: Person; questions: Question[] }) {
  const { hall, day, start, minutes, people, price } = draft
  const rows = [
    ['홀', hall.name],
    ['대관 일시', `${dayLabel(day!)} ${clock(start!)} – ${clock(start! + minutes)}, ${lengthLabel(minutes)}`],
    ['인원', `${people}명`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['요청 사항', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>신청 내역 확인</h1>
      {sampleSite ? <p className="mt-4 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">이 브라우저에만 저장합니다. 스튜디오에 신청서를 보내지 않으며 실제 예약이나 결제는 진행하지 않습니다.</p> : null}
      <dl className="mt-7 border-t border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <QuoteLines {...price} className="mt-10 lg:hidden" />
      {!sampleSite ? (
        <p className="mt-10 text-body text-pretty text-soft-foreground">신청 단계에서는 결제하지 않습니다. 스튜디오에서 일정을 확인한 뒤 전화나 문자로 확정 여부와 입금 방법을 안내합니다.</p>
      ) : null}
      {studio.refunds.length ? (
        <>
          <h2 className="mt-8 text-title-md font-medium">취소 및 환불</h2>
          <ul className="mt-2 text-body text-soft-foreground">
            {studio.refunds.map(({ when, back }) => <li key={when} className="flex flex-wrap gap-x-3"><span>{when}</span><span className="text-foreground">{back}</span></li>)}
          </ul>
        </>
      ) : null}
    </>
  )
}
