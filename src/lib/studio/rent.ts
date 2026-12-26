import { dayState, longestFrom, startsOn, WEEKDAYS, type Day, type DaySheet, type DayState, type Minute, type Rate } from '@/lib/booking'
import { hourPrice } from './price'
import type { Hall, HallInput, RentCalendar, Studio } from './types'

/** 고른 것. 고르지 않았으면 null 이다. */
export type RentPick = { hall: Hall | null; minutes: number | null }
/** 달력 한 칸. away 는 스튜디오는 열지만 고른 홀과 시간으로는 빌릴 시각이 없는 날이다. */
export type RentDay = { day: Day; state: DayState | 'away' }

export const DAY_NOTE: Record<RentDay['state'], string> = { open: '가능', full: '마감', closed: '쉼', away: '자리 없음' }

export const sheetOf = (calendar: RentCalendar, hall: Hall, day: Day): DaySheet | undefined => calendar.halls[hall.id]?.find((sheet) => sheet.day === day)

/**
 * 첫 화면의 이번 주와 예약 달력이 함께 쓰는 하루하루의 상태.
 * 마감과 쉬는 날은 스튜디오 전체로만 정하므로 무엇을 골랐든, 어느 화면에서 보든 같은 날은 같은 말이 나온다.
 * 고른 홀이나 시간 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function rentDays(studio: Studio, halls: Hall[], calendar: RentCalendar, pick: RentPick = { hall: null, minutes: null }): RentDay[] {
  const days = (calendar.halls[halls[0]?.id] ?? []).map(({ day }) => day)
  return days.map((day) => {
    const options = halls.flatMap((hall) => {
      const sheet = sheetOf(calendar, hall, day)
      return sheet ? [{ sheet, minutes: hall.minMinutes }] : []
    })
    const state = dayState(options, studio.booking, calendar.now)
    return { day, state: state === 'open' && pick.hall && !rentStarts(studio, pick.hall, calendar, day, pick.minutes).length ? 'away' : state }
  })
}

/** 그 홀을 그날 빌릴 수 있는 시작 시각. 시간을 정하지 않았으면 최소 이용 시간으로 본다. */
export function rentStarts(studio: Studio, hall: Hall, calendar: RentCalendar, day: Day, minutes: number | null): Minute[] {
  const sheet = sheetOf(calendar, hall, day)
  return sheet ? startsOn(sheet, minutes ?? hall.minMinutes, studio.booking, calendar.now) : []
}

/** 채광 사진에서 안내할 수 있는 시작 시간만 날짜 전체에서 모은다. */
export function lightStarts(studio: Studio, hall: Hall, calendar: RentCalendar): Minute[] {
  const starts = (calendar.halls[hall.id] ?? []).flatMap((sheet) => startsOn(sheet, hall.minMinutes, studio.booking, calendar.now))
  return [...new Set(starts)].sort((a, b) => a - b)
}

export function closestStart(starts: Minute[], at: Minute): Minute | null {
  return starts.length ? starts.reduce((best, start) => Math.abs(start - at) < Math.abs(best - at) ? start : best) : null
}

/** 그 시각부터 고를 수 있는 이용 시간. 최소에서 단위만큼 늘리다가 다음 예약, 닫는 시각, 최대 시간에서 멈춘다. */
export function rentLengths(studio: Studio, hall: Hall, sheet: DaySheet | undefined, start: Minute | null): number[] {
  const most = Math.min(hall.maxMinutes, sheet && start !== null ? longestFrom(sheet, start, studio.booking) : hall.maxMinutes)
  const lengths: number[] = []
  for (let minutes = hall.minMinutes; minutes <= most; minutes += studio.booking.unit) lengths.push(minutes)
  return lengths
}

/** 월 · 화 · 금 처럼 여는 요일. 스튜디오가 쉬는 요일은 뺀다. */
export const workDays = (studio: Studio, week: HallInput['week']): string =>
  [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day].open && studio.hours.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')

/** 요일마다 여는 시간과 그날의 한 시간 요금을 표에 넣는 줄로 바꾼다. */
export const weekRates = (hall: Pick<HallInput, 'week' | 'price' | 'weekendPrice'>): Rate[] =>
  // 2023-01-01 은 일요일이라 날짜가 곧 요일 차례다.
  hall.week.map((hour, day) => ({ ...hour, day: String(day), price: hourPrice(hall, `2023-01-0${day + 1}`) }))

/** 스튜디오가 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: Studio): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 540, to: 1260 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
