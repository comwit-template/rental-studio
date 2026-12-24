import type { HallInput } from '@/lib/studio'

export type AdminHall = HallInput & { id: string }

export interface AdminHallAPI {
  /** 숨긴 홀까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminHall[]>
  /** id 가 null 이면 새 홀을 맨 뒤에 만든다. */
  save: (id: string | null, hall: HallInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
