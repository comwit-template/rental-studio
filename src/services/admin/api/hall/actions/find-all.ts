'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { resourceRepository } from '@/server/repository'
import { presentHallInput, studioAction } from '@/server/studio'
import type { AdminHallAPI } from '../types'

const _findAll: AdminHallAPI['findAll'] = () =>
  studioAction(async () => {
    await requireAdmin()
    const rows = await resourceRepository.findAll()
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return rows.map((row) => ({ ...presentHallInput(row, rates.get(row.id)!), id: row.id }))
  })

export const findAll = createAction(_findAll)
