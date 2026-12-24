'use client'

import { useState } from 'react'
import { clock, minuteOf } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Label } from '@/lib/components/ui/label'
import { Switch } from '@/lib/components/ui/switch'
import { TextField } from '@/lib/components/ui/text-field'
import { TimePicker } from '@/lib/components/ui/time-picker'
import { hallSchema, type HallInput, type Light } from '@/lib/studio'
import { fieldErrors } from '@/lib/form-errors'
import { ImageField, NumberInput, RowsEditor, TextInput, WeekEditor } from '@/services/admin/_components'
import { useAdminHall } from '@/services/admin/state/hall'

const filled = (list: string[]) => list.map((line) => line.trim()).filter(Boolean)
const NO_WIDE = { url: '', width: 1904, height: 816 }
const NO_TALL = { url: '', width: 1120, height: 1400 }
const title = 'text-title-md font-medium'

export function HallForm({ id, initial, onClose }: { id: string | null; initial: HallInput; onClose(): void }) {
  const admin = useAdminHall((state) => ({ busy: state.busy, actions: state.actions }))
  const [hall, setHall] = useState(initial)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (change: Partial<HallInput>) => {
    setErrors({})
    setHall((now) => ({ ...now, ...change }))
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!hall.lights.length || hall.lights.some(({ image, mobileImage }) => !image.url || !mobileImage.url)) return setErrors({ lights: '빛 사진마다 넓은 화면과 휴대폰 사진을 모두 골라 주세요.' })
    const value = { ...hall, included: filled(hall.included) }
    const found = fieldErrors(hallSchema, value)
    setErrors(found ?? {})
    if (!found && (await admin.actions.save(id, value))) onClose()
  }
  const problem = Object.values(errors)[0]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-9 overflow-y-auto px-6 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="이름" value={hall.name} onChange={(name) => set({ name })} error={errors.name} />
          <TextInput label="한 줄 소개" value={hall.line} onChange={(line) => set({ line })} error={errors.line} />
          <div className="sm:col-span-2"><TextInput label="소개" multiline value={hall.text} onChange={(text) => set({ text })} error={errors.text} /></div>
        </div>
        <section className="space-y-4">
          <h3 className={title}>요금과 인원</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput label="평일 한 시간" unit="원" value={hall.price} onChange={(price) => set({ price })} error={errors.price} />
            <NumberInput label="토·일 한 시간" unit="원" value={hall.weekendPrice} onChange={(weekendPrice) => set({ weekendPrice })} error={errors.weekendPrice} />
            <NumberInput label="최소 이용 시간" unit="분" value={hall.minMinutes} helperText="120이면 두 시간부터 받아요." onChange={(minMinutes) => set({ minMinutes })} error={errors.minMinutes} />
            <NumberInput label="최대 이용 시간" unit="분" value={hall.maxMinutes} onChange={(maxMinutes) => set({ maxMinutes })} error={errors.maxMinutes} />
            <NumberInput label="기준 인원" unit="명" value={hall.basePeople} helperText="이 인원까지는 돈을 더 받지 않아요." onChange={(basePeople) => set({ basePeople })} error={errors.basePeople} />
            <NumberInput label="최대 인원" unit="명" value={hall.maxPeople} onChange={(maxPeople) => set({ maxPeople })} error={errors.maxPeople} />
            <NumberInput label="인원 추가 요금" unit="원" value={hall.extraPrice} helperText="기준을 넘은 한 명마다 한 시간에 더 받아요." onChange={(extraPrice) => set({ extraPrice })} error={errors.extraPrice} />
          </div>
        </section>
        <section className="space-y-4">
          <h3 className={title}>시각별 빛</h3>
          <p className="text-body-sm text-muted-foreground">삼각대를 세워 두고 같은 자리에서 시각만 바꿔 찍어 주세요. 창과 의자의 자리가 같아야 눈금을 옮길 때 빛만 움직여요.</p>
          <RowsEditor rows={hall.lights} noun="시각" blank={(): Light => ({ at: 720, text: '', image: NO_WIDE, mobileImage: NO_TALL })} onChange={(lights) => set({ lights })}>
            {(row, change) => (
              <>
                <TextField label="시각"><TimePicker value={clock(row.at)} stepMinutes={10} onChange={(value) => change({ at: minuteOf(value) })} className="h-11 bg-card" /></TextField>
                <TextInput label="빛 설명" value={row.text} onChange={(text) => change({ text })} />
                <ImageField label="넓은 화면 (가로 21:9)" image={row.image.url ? row.image : null} onChange={(image) => image && change({ image })} className="h-20" />
                <ImageField label="휴대폰 (세로 4:5)" image={row.mobileImage.url ? row.mobileImage : null} onChange={(mobileImage) => mobileImage && change({ mobileImage })} className="h-20" />
              </>
            )}
          </RowsEditor>
          {errors.lights ? <p role="alert" className="text-caption text-destructive">{errors.lights}</p> : null}
        </section>
        <section className="space-y-4">
          <h3 className={title}>공간 정보</h3>
          <RowsEditor rows={hall.specs} noun="항목" blank={() => ({ name: '', value: '' })} onChange={(specs) => set({ specs })}>
            {(row, change) => (
              <>
                <TextInput label="이름" value={row.name} placeholder="면적" onChange={(name) => change({ name })} />
                <TextInput label="값" value={row.value} placeholder="120㎡" onChange={(value) => change({ value })} />
              </>
            )}
          </RowsEditor>
          <TextInput label="요금에 들어 있는 것" multiline helperText="한 줄에 하나씩 적어 주세요." value={hall.included.join('\n')} onChange={(value) => set({ included: value.split('\n') })} error={errors.included} />
        </section>
        <section className="space-y-3">
          <h3 className={title}>여는 시간</h3>
          <p className="text-body-sm text-muted-foreground">스튜디오가 쉬는 날은 저절로 빠져요. 하루만 비울 때는 시간 막기에서 정해 주세요.</p>
          <WeekEditor week={hall.week} onChange={(week) => set({ week })} />
          {errors.week ? <p role="alert" className="text-caption text-destructive">{errors.week}</p> : null}
        </section>
        <Label className="flex min-h-11 items-center justify-between gap-3 text-body font-medium">
          사이트에 보이고 예약 받기
          <Switch checked={hall.active} onCheckedChange={(active) => set({ active })} />
        </Label>
      </div>
      <div className="border-t border-border px-6 py-4">
        {problem ? <p role="alert" className="mb-3 text-label text-destructive">{problem}</p> : null}
        <div className="flex gap-3">
          <Button type="submit" disabled={admin.busy} className="h-12 flex-1">{admin.busy ? '저장하는 중…' : '저장'}</Button>
          <Button type="button" variant="outline" className="h-12 bg-card px-6" onClick={onClose}>닫기</Button>
        </div>
      </div>
    </form>
  )
}
