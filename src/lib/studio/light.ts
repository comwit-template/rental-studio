import type { Minute } from '@/lib/booking'
import type { Hall, Light } from './types'

export const sortLights = (lights: Light[]): Light[] => [...lights].sort((a, b) => a.at - b.at)

/**
 * 시각에 맞는 빛. 두 사진 사이의 시각이면 앞 사진 위에 뒤 사진을 mix(0~1)만큼 겹친다.
 * 첫 사진보다 이르거나 마지막 사진보다 늦으면 그 사진을 그대로 쓴다.
 */
export function lightMix(lights: Light[], at: Minute): { under: Light; over: Light | null; mix: number } {
  const sorted = sortLights(lights)
  const next = sorted.findIndex((light) => light.at > at)
  if (next === 0) return { under: sorted[0], over: null, mix: 0 }
  if (next < 0) return { under: sorted.at(-1)!, over: null, mix: 0 }
  const [under, over] = [sorted[next - 1], sorted[next]]
  return { under, over, mix: (at - under.at) / (over.at - under.at) }
}

/** 시각에 가장 가까운 빛 한 장. 설명과 작은 사진에 쓴다. */
export const nearestLight = (lights: Light[], at: Minute): Light =>
  sortLights(lights).reduce((best, light) => (Math.abs(light.at - at) < Math.abs(best.at - at) ? light : best))

/** 눈금의 처음과 끝. 그 홀의 첫 사진과 마지막 사진의 시각이다. */
export function lightRange({ lights }: Pick<Hall, 'lights'>): { from: Minute; to: Minute } {
  const sorted = sortLights(lights)
  return { from: sorted[0].at, to: sorted.at(-1)!.at }
}

/** 시작 시각을 그 시각의 빛 아래로 묶는다. 빛 사진이 9시와 11시면 10시 30분은 9시 묶음에 든다. */
export function startsByLight(lights: Light[], starts: Minute[]): { light: Light; starts: Minute[] }[] {
  const sorted = sortLights(lights)
  return sorted.map((light, index) => ({
    light,
    starts: starts.filter((start) => (index === 0 || start >= light.at) && (index === sorted.length - 1 || start < sorted[index + 1].at)),
  }))
}
