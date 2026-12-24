import type { z } from 'zod'
import type { DaySheet, Now, Minute, Day } from '@/lib/booking'
import type * as schema from './schema'

export type Studio = z.infer<typeof schema.studioSchema>
export type Gear = z.infer<typeof schema.gearSchema>
export type Light = z.infer<typeof schema.lightSchema>
export type HallInput = z.infer<typeof schema.hallSchema>
export type QuestionInput = z.infer<typeof schema.questionSchema>
export type BookingInput = z.infer<typeof schema.bookingSchema>
export type BookingStatus = z.infer<typeof schema.bookingStatus>

/** 손님 화면의 홀 */
export type Hall = Omit<HallInput, 'active'> & { id: string; slug: string }
export type Question = QuestionInput & { id: string }
/** 손님 화면이 쓰는 내용 전부. 홀 수가 적어 한 번에 읽는다. */
export type StudioView = { studio: Studio; halls: Hall[]; questions: Question[] }

/** 예약을 받는 날까지 홀마다의 하루. 누가 예약했는지는 담지 않는다. */
export type RentCalendar = { now: Now; halls: Record<string, DaySheet[]> }

/** 값 내역 한 줄. 예약에 그대로 남겨 나중에 요금이 바뀌어도 그때의 값을 보여 준다. */
export type QuoteLine = { label: string; detail: string; amount: number }
export type Quote = { lines: QuoteLine[]; total: number }

export type Booking = {
  id: string
  code: string
  hallId: string
  hallName: string
  day: Day
  start: Minute
  /** 쓰는 시간. 준비와 정리 시간은 넣지 않는다. */
  minutes: number
  people: number
  lines: QuoteLine[]
  total: number
  name: string
  phone: string
  memo: string
  answers: { label: string; value: string }[]
  status: BookingStatus
  createdLabel: string
}
