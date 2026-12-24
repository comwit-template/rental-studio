import { sampleData } from '@/lib/sample-studio'
import type { Gear } from '@/lib/studio'

/** 예약 규칙 테스트가 쓰는 스튜디오. 견본을 우리 스튜디오로 바꿔도 규칙 테스트는 그대로 돈다. */
const at = (hour: number) => hour * 60
type HallItem = (typeof sampleData.halls)[number]
const hall = (slug: string, name: string, change: Partial<HallItem>, from: number, to: number): HallItem => ({
  ...sampleData.halls[0],
  slug,
  name,
  ...change,
  maxMinutes: 480,
  week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(from), closesAt: at(to) })),
  active: true,
})
const gear = (id: string, price: number, per: Gear['per'], count: number): Gear => ({ ...sampleData.studio.gear[0], id, name: id, price, per, count })
/**
 * 날마다 9시부터 18시까지. 큰홀은 두 시간부터 종일, 작은홀은 한 시간부터 오후에만 연다.
 * 예약 앞에 10분 준비하고 뒤에 20분 정리한다.
 */
export const studioFixture: typeof sampleData = {
  studio: {
    ...sampleData.studio,
    gear: [gear('조명', 20000, 'use', 2), gear('패널', 5000, 'hour', 3)],
    hours: { week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at(9), closesAt: at(18) })), closures: [] },
    booking: { step: 30, unit: 60, before: 10, after: 20, lead: 60, months: 2 },
  },
  halls: [
    hall('big', '큰홀', { price: 60000, weekendPrice: 80000, basePeople: 4, maxPeople: 10, extraPrice: 5000, minMinutes: 120 }, 9, 18),
    hall('small', '작은홀', { price: 30000, weekendPrice: 30000, basePeople: 2, maxPeople: 4, extraPrice: 0, minMinutes: 60 }, 14, 18),
  ],
  questions: [
    { id: 'kind', label: '무엇을 찍으세요?', kind: 'choice', options: ['인물', '제품'], required: true },
    { id: 'load', label: '큰 짐', kind: 'text', options: [], required: false },
  ],
}
