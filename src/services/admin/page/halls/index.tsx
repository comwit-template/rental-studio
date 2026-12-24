'use client'

import { useState } from 'react'
import { ArrowDownIcon, ArrowUpIcon, PlusIcon } from '@comwit/ui/icons'
import { Button } from '@/lib/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/lib/components/ui/sheet'
import { Skeleton } from '@/lib/components/ui/skeleton'
import { clock, lengthLabel, WEEKDAYS } from '@/lib/booking'
import { sortLights, won, type HallInput } from '@/lib/studio'
import { cn } from '@/lib/utils'
import { AdminPage, AdminPageHeader, adminCard, moved } from '@/services/admin/_components'
import { useAdminHall } from '@/services/admin/state/hall'
import { HallForm } from './hall-form'

const blank = (): HallInput => ({
  name: '', line: '', text: '', price: 0, weekendPrice: 0, basePeople: 5, maxPeople: 10, extraPrice: 0, minMinutes: 120, maxMinutes: 600,
  lights: [], specs: [{ name: '면적', value: '' }, { name: '천장 높이', value: '' }, { name: '전기 용량', value: '' }], included: [], active: true,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: 540, closesAt: 1260 })),
})

export default function AdminHalls() {
  const hall = useAdminHall((state) => ({ halls: state.halls.load(), actions: state.actions }))
  const [editing, setEditing] = useState<{ id: string | null; hall: HallInput } | null>(null)
  const { data, isSuccess, isError, error } = hall.halls
  return (
    <AdminPage>
      <AdminPageHeader title="홀과 요금" action={<Button type="button" className="h-11 px-5" onClick={() => setEditing({ id: null, hall: blank() })}><PlusIcon /> 홀 더하기</Button>} />
      {isError ? <p role="alert" className="text-body text-destructive">{error}</p> : null}
      <ul className="space-y-4">
        {!isSuccess && !isError ? [0, 1].map((index) => <li key={index}><Skeleton className="h-60 w-full rounded-card" /></li>) : null}
        {data.map(({ id, ...item }, index) => {
          const move = (to: number) => hall.actions.reorder(moved(data, index, to).map((other) => other.id))
          return (
            <li key={id} className={cn(adminCard, 'p-4 sm:p-6', !item.active && 'bg-secondary')}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-title-lg font-normal">{item.name}{item.active ? null : <span className="ml-2 text-label text-muted-foreground">숨김</span>}</h2>
                  <p className="mt-0.5 text-body-sm text-soft-foreground">{item.line}</p>
                </div>
                <span className="flex shrink-0">
                  <Button type="button" variant="ghost" size="icon" disabled={index === 0} onClick={() => move(index - 1)} aria-label={`${item.name} 앞으로`}><ArrowUpIcon /></Button>
                  <Button type="button" variant="ghost" size="icon" disabled={index === data.length - 1} onClick={() => move(index + 1)} aria-label={`${item.name} 뒤로`}><ArrowDownIcon /></Button>
                </span>
              </div>
              <ul className="mt-4 grid grid-cols-3 gap-1 sm:grid-cols-6" aria-label="시각별 빛">
                {sortLights(item.lights).map((light) => (
                  <li key={light.at}>
                    <img src={light.image.thumb ?? light.image.url} alt="" className="aspect-[21/9] w-full object-cover" />
                    <span className="mt-1 block text-caption text-muted-foreground tabular-nums">{clock(light.at)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-border pt-4 text-label sm:grid-cols-4">
                {[
                  ['평일 한 시간', won(item.price)],
                  ['토·일 한 시간', won(item.weekendPrice)],
                  ['최소', lengthLabel(item.minMinutes)],
                  ['인원', `${item.basePeople}명, 최대 ${item.maxPeople}명`],
                ].map(([name, value]) => <div key={name}><dt className="text-caption text-muted-foreground">{name}</dt><dd className="mt-0.5 font-medium tabular-nums">{value}</dd></div>)}
              </dl>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-label text-soft-foreground">{[1, 2, 3, 4, 5, 6, 0].filter((day) => item.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')}</p>
                <Button type="button" variant="outline" className="h-11 bg-card px-5" onClick={() => setEditing({ id, hall: item })} aria-label={`${item.name} 고치기`}>고치기</Button>
              </div>
            </li>
          )
        })}
      </ul>
      <Sheet open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent side="right" glassVariant="frosted" className="flex w-full flex-col gap-0 bg-background p-0 sm:max-w-3xl">
          <SheetHeader className="border-b border-border px-6 py-5">
            <SheetTitle className="text-title-lg">{editing?.id ? `${editing.hall.name} 고치기` : '홀 더하기'}</SheetTitle>
            <SheetDescription className="sr-only">저장하면 사이트에 바로 보여요.</SheetDescription>
          </SheetHeader>
          {editing ? <HallForm key={editing.id} id={editing.id} initial={editing.hall} onClose={() => setEditing(null)} /> : null}
        </SheetContent>
      </Sheet>
    </AdminPage>
  )
}
