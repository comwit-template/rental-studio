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
    ['시각', `${dayLabel(day!)} ${clock(start!)} – ${clock(start! + minutes)}, ${lengthLabel(minutes)}`],
    ['인원', `${people}명`],
    ['예약자', [person.name, person.phone].filter(Boolean).join(' · ')],
    ...questions.flatMap(({ id, label }) => (person.answers[id] ? [[label, person.answers[id]]] : [])),
    ...(person.memo.trim() ? [['미리 하고 싶은 말', person.memo]] : []),
  ]
  return (
    <>
      <h1 className={pageTitle}>이대로 신청할까요?</h1>
      <dl className="mt-7 border-t border-foreground">
        {rows.map(([name, value]) => (
          <div key={name} className="grid gap-0.5 border-b border-border py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <dt className="text-label text-muted-foreground">{name}</dt>
            <dd className="text-body whitespace-pre-line tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <QuoteLines {...price} className="mt-10 lg:hidden" />
      <h2 className="mt-10 text-title-md font-medium">신청한 다음에는</h2>
      <p className="mt-2 text-body text-pretty text-soft-foreground">스튜디오에서 확인하고 전화나 문자로 확정과 입금 방법을 알려 드려요. 지금은 돈을 내지 않아요.</p>
      {studio.refunds.length ? (
        <>
          <h2 className="mt-8 text-title-md font-medium">취소하면</h2>
          <ul className="mt-2 text-body text-soft-foreground">
            {studio.refunds.map(({ when, back }) => <li key={when} className="flex flex-wrap gap-x-3"><span>{when}</span><span className="text-foreground">{back}</span></li>)}
          </ul>
        </>
      ) : null}
      {sampleSite ? <p className="mt-8 bg-primary-surface px-4 py-3 text-label text-primary-surface-foreground">지금은 견본이라 신청해도 스튜디오에 접수되지 않고 이 브라우저에만 남아요.</p> : null}
    </>
  )
}
