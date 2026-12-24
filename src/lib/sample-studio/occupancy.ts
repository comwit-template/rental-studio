import { addDays, closureOn, daysBetween, weekday, type Day, type Minute, type OpeningHours, type Span, type TimeRule } from '@/lib/booking'

/**
 * 견본 예약 현황. 정해 둔 날짜가 아니라 날짜로 계산한 무늬라서 언제 열어도 빈 시각과 찬 시각이 섞여 있고,
 * 같은 날은 내일 다시 봐도 같은 모습이다. 한 주에 하루는 모두 찬 날(마감)이 있다.
 */
const MONDAY = '2024-01-01'
/** 다 차는 요일. 다섯 주마다 되풀이한다. 1 은 월요일. */
const FULL = [6, 4, 7, 5, 3]
const LENGTHS = [120, 180, 120, 240]
/** 다 찬 날에 잇는 길이 */
const FULL_LENGTH = 240
/** 견본 예약의 가장 짧은 길이. 이보다 짧은 틈은 만들지 않는다. */
const SHORTEST = 120

/** 0 이상 1 미만. 같은 값을 넣으면 늘 같다. */
function pattern(...seeds: number[]): number {
  let hash = 2166136261
  for (const seed of seeds) hash = Math.imul(hash ^ (seed + 0x9e37), 16777619)
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296
}

/** 그 주에 다 차는 날. 쉬는 날과 겹치면 하루 앞당긴다. */
export function fullDay(hours: OpeningHours, day: Day): Day {
  const monday = addDays(day, -((weekday(day) + 6) % 7))
  let full = addDays(monday, FULL[(((daysBetween(MONDAY, monday) / 7) % 5) + 5) % 5] - 1)
  while (full > monday && (closureOn(hours, full) !== null || !hours.week[weekday(full)].open)) full = addDays(full, -1)
  return full
}

export type SampleRent = { start: Minute; minutes: number }

/** 홀 하나의 하루에 잡힌 견본 예약. 이어지는 예약 사이는 준비와 정리 시간만큼 비운다. */
export function sampleRents(hours: OpeningHours, rule: TimeRule, hallIndex: number, day: Day, windows: Span[]): SampleRent[] {
  const number = daysBetween(MONDAY, day)
  const full = day === fullDay(hours, day)
  const gap = Math.ceil((rule.before + rule.after) / rule.step) * rule.step
  /** 마감이 아닌 날에는 오전이나 오후 한쪽을 비워 둔다. */
  const quiet = pattern(number, hallIndex, 7) < 0.5
  return windows.flatMap(([from, to]) => {
    const middle = (from + to) / 2
    const rents: SampleRent[] = []
    for (let start = from; to - start >= SHORTEST; ) {
      const taken = full || ((quiet ? start >= middle : start < middle) && pattern(number, hallIndex, start) < 0.4)
      const picked = full ? FULL_LENGTH : LENGTHS[Math.floor(pattern(start, number, hallIndex) * LENGTHS.length)]
      // 뒤에 남는 시간이 한 건도 못 받을 만큼 짧으면 끝까지 쓴 것으로 친다.
      const minutes = to - (start + picked + gap) < SHORTEST ? to - start : picked
      if (taken) rents.push({ start, minutes })
      start += taken ? minutes + gap : 60
    }
    return rents
  })
}
