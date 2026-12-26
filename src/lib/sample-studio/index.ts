import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, momentOf, occupiedSpan, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, orderProblem, quote, readAnswers, readCode, weekRates, type Booking, type Hall, type RentCalendar,
} from '@/lib/studio'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { StudioAPI } from '@/services/app/api/studio'
import { studio, halls as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleRents } from './occupancy'

const halls: Hall[] = items.filter(({ active }) => active).map(({ active: _active, ...hall }) => ({ ...hall, id: hall.slug }))

/** 테스트, 스토리, `pnpm seed:studio` 가 함께 쓰는 견본 내용 */
export const sampleData = { studio, halls: items, questions }

export const sampleStudioApi: StudioAPI = {
  find: async () => structuredClone({ studio, halls, questions }),
}

/** 예약이 차지하는 칸. 준비와 정리 시간까지 넣는다. */
const spanOf = (start: number, minutes: number) => {
  const [from, to] = occupiedSpan(start, minutes, studio.booking)
  return slotsOf('time', momentOf('2000-01-01', from), momentOf('2000-01-01', to)).map(timeOf)
}

export function sampleCalendar(at = new Date()): RentCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, studio.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (hall: Hall, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(studio.hours, rates, day)
      const slots = [...sampleRents(studio.hours, studio.booking, index, day, windows), ...mine.filter((booking) => booking.hallId === hall.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, halls: Object.fromEntries(halls.map((hall, index) => [hall.id, sheets(hall, index, weekRates(hall))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙과 총액은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { hallId, day, start, minutes, people, gear, total, answers, agreed: _agreed, ...person } = parsed.data
    const hall = halls.find(({ id }) => id === hallId)
    if (!hall) throw new Error('현재 빌려주지 않는 홀입니다. 다른 홀을 선택해 주세요.')
    const wrong = orderProblem(hall, studio.gear, studio.booking.unit, { minutes, people, gear })
    if (wrong) throw new Error(wrong)
    const calendar = sampleCalendar()
    const problem = startProblem(calendar.halls[hallId].find((sheet) => sheet.day === day), start, minutes, studio.booking, calendar.now)
    if (problem) throw new Error(problem)
    const price = quote(hall, studio.gear, { day, minutes, people, gear })
    if (price.total !== total) throw new Error('그 사이 요금이 바뀌었어요. 화면을 새로 열어 총액을 다시 확인해 주세요.')
    const read = readAnswers(questions, answers)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, ...price, id: code, code, hallId, hallName: hall.name, day, start, minutes, people,
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('저장한 내역을 찾을 수 없습니다.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleRents } from './occupancy'
