'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentHall, readStudio, studioAction } from '@/server/studio'
import type { StudioAPI } from '../types'

const _find: StudioAPI['find'] = () =>
  studioAction(async () => {
    const [studio, rows, questions] = await Promise.all([
      readStudio(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { studio, halls: rows.map((row) => presentHall(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
