import { fn } from 'storybook/test'
import type { AdminHallAPI } from '../../../src/services/admin/api/hall'
import { data } from './admin-data'

export const adminHall = {
  findAll: fn<AdminHallAPI['findAll']>(async () => structuredClone(data.halls)),
  save: fn<AdminHallAPI['save']>(async (id, hall) => {
    if (id) data.halls = data.halls.map((item) => (item.id === id ? { ...hall, id } : item))
    else data.halls.push({ ...hall, id: `hall-${data.halls.length}` })
  }),
  reorder: fn<AdminHallAPI['reorder']>(async (ids) => {
    data.halls.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminHallAPI
