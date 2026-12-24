'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { recordId, studioAction } from '@/server/studio'
import type { AdminHallAPI } from '../types'

const _reorder: AdminHallAPI['reorder'] = (ids) =>
  studioAction(async () => {
    await requireAdmin()
    await resourceRepository.reorder(z.array(recordId).max(100).parse(ids))
  })

export const reorder = createAction(_reorder)
