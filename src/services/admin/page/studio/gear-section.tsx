'use client'

import { PER, type Gear, type Studio } from '@/lib/studio'
import { AdminSection, ImageField, NumberInput, PickChips, RowsEditor, TextInput } from '@/services/admin/_components'

const newId = () => crypto.randomUUID().slice(0, 8)

/** 빌려주는 장비. 요금, 장비 화면, 예약의 총액이 모두 이 목록을 쓴다. */
export function GearSection({ studio, onChange }: { studio: Studio; onChange(gear: Gear[]): void }) {
  return (
    <AdminSection title="장비" description="개수는 홀마다 두고 한 예약에 빌려줄 수 있는 만큼 적어 주세요.">
      <RowsEditor rows={studio.gear} noun="장비" blank={(): Gear => ({ id: newId(), name: '', text: '', price: 0, per: 'use', count: 1, image: studio.gear[0]?.image ?? studio.location.image })} onChange={onChange}>
        {(row, change) => (
          <>
            <TextInput label="이름" value={row.name} onChange={(name) => change({ name })} />
            <TextInput label="설명" value={row.text} onChange={(text) => change({ text })} />
            <NumberInput label="요금" unit="원" value={row.price} onChange={(price) => change({ price })} />
            <NumberInput label="빌려줄 수 있는 개수" unit="개" value={row.count} onChange={(count) => change({ count })} />
            <PickChips label="요금 세는 방법" options={Object.values(PER)} value={PER[row.per]} onChange={(label) => change({ per: label === PER.hour ? 'hour' : 'use' })} />
            <ImageField label="사진 (정사각형)" image={row.image} onChange={(image) => image && change({ image })} />
          </>
        )}
      </RowsEditor>
    </AdminSection>
  )
}
