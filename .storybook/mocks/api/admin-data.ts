import { addDays, daysFrom, joinSlots, kstNow, occupiedSpan, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { quote, weekRates, type BookingStatus } from '../../../src/lib/studio'
import { sampleData, sampleRents } from '../../../src/lib/sample-studio'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminStudioAPI } from '../../../src/services/admin/api/studio'
import type { AdminHall } from '../../../src/services/admin/api/hall'

type StudioContent = Awaited<ReturnType<AdminStudioAPI['find']>>
type Block = { id: string; hallId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
const MEMOS = ['오전에 옷이 먼저 도착해요. 하역장에 두어도 될까요?', '', '', '긴 테이블이 하나 필요해요.', '', '']
const KINDS = ['옷', '제품', '인물', '영상']

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각과 값은 손님 화면과 같은 규칙으로 정한다. */
function make() {
  const now = kstNow()
  const halls: AdminHall[] = sampleData.halls.map(({ slug, ...hall }) => ({ ...structuredClone(hall), id: slug }))
  const { gear, hours, booking } = sampleData.studio
  const bookings: AdminBooking[] = []
  halls.forEach((hall, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleRents(hours, booking, index, day, workSpans(hours, weekRates(hall), day))) {
        const count = bookings.length
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        const people = 3 + (count % (hall.basePeople + 1))
        const picked = { [gear[count % gear.length].id]: 1, [gear[(count + 3) % gear.length].id]: 1 }
        bookings.push({
          id: `b${count}`, code: `P${String(count % 90 + 10)}K-LTU${2 + (count % 8)}`, hallId: hall.id, hallName: hall.name,
          day, start, minutes, people, ...quote({ ...hall, slug: hall.id }, gear, { day, minutes, people, gear: picked }),
          name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
          answers: [{ label: '무엇을 찍으세요?', value: KINDS[count % KINDS.length] }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const studio: StudioContent = structuredClone({ studio: sampleData.studio, questions: sampleData.questions })
  return { now, halls, blocks: [] as Block[], bookings, studio }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(hall: AdminHall, day: Day): AdminSheet {
  const { hours, booking } = data.studio.studio
  const rents = data.bookings
    .filter((item) => item.hallId === hall.id && item.day === day && item.status !== 'cancelled')
    .map(({ id, start, minutes, name, status, people }) => {
      const [from, to] = occupiedSpan(start, minutes, booking)
      return { id, from, to, start, end: start + minutes, name, status, people }
    })
  const blocks = data.blocks.filter((item) => item.hallId === hall.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...rents, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(hall), day), busy: joinSlots(slots), rents, blocks }
}
