'use client'

import { useStudio } from '@/services/app/state/studio'
import { GearRow } from './gear-row'
import { HallPair } from './hall-pair'
import { Hero } from './hero'
import { LastLight } from './last-light'
import { Scenes } from './scenes'
import { WeekLines } from './week-lines'

/** 아침 빛으로 시작해 해가 진 방으로 끝난다. */
export default function Home() {
  const studio = useStudio((state) => ({ view: state.view.suspend() }))
  if (!studio.view.data) return null
  const { studio: info, halls } = studio.view.data
  if (!halls.length) return null
  return (
    <>
      <Hero studio={info} hall={halls[0]} />
      <HallPair halls={halls} />
      <WeekLines studio={info} halls={halls} />
      <Scenes scenes={info.scenes} />
      <GearRow gear={info.gear} />
      <LastLight studio={info} hall={halls[0]} />
    </>
  )
}
