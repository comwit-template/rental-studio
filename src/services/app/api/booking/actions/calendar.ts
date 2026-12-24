'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, studioAction, publicSheets, readStudio, readSheets } from '@/server/studio'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  studioAction(async () => {
    const [studio, halls] = await Promise.all([readStudio(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(studio)
    const sheets = await readSheets(studio, halls.map(({ id }) => id), now.day, until)
    return { now, halls: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
