import { model, query } from '@comwit/state'
import { adminHall, type AdminHall } from '@/services/admin/api/hall'
import type { AdminHallState } from './types'

export const hall = model<AdminHallState>({
  halls: query<AdminHall[]>({ initialData: [], queryFn: () => adminHall.findAll() }),
  busy: false,
})
