'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { hall } from './model'
import type { AdminHallActions, AdminHallState } from './types'

export const useAdminHall = create<AdminHallState, AdminHallActions>(hall, { actions: [manageActions] })
