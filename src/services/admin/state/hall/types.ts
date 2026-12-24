import type { Query } from '@comwit/state'
import type { HallInput } from '@/lib/studio'
import type { AdminHall } from '@/services/admin/api/hall'

export type { AdminHall } from '@/services/admin/api/hall'
export type AdminHallState = { halls: Query<AdminHall[]>; busy: boolean }
export type AdminHallActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, hall: HallInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
