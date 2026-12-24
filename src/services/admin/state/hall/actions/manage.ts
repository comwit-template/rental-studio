import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { HallInput } from '@/lib/studio'
import { adminHall } from '@/services/admin/api/hall'
import { toastError } from '../../reason'
import { hall } from '../model'
import type { AdminHallActions } from '../types'

export const manageActions = action<AdminHallActions>(({ state }) => {
  class ManageActions {
    private model = state(hall)

    async save(id: string | null, input: HallInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminHall.save(id, input)
        await this.model.halls.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminHall.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.halls.refetch()
    }
  }
  return new ManageActions()
})
