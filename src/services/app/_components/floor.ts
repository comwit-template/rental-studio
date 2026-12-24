import type { Light } from '@/lib/studio'
import { lightMix } from '@/lib/studio'
import type { Minute } from '@/lib/booking'

const PLAIN = '#f4f4f5'
const channels = (hex: string) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16))

/**
 * 그 시각의 바닥 색. 사진 맨 아래의 색을 두 시각 사이에서 섞는다.
 * 첫 화면의 눈금 자리가 이 색을 이어받아 사진과 화면의 경계가 사라진다. 어두우면 글자를 희게 한다.
 */
export function floorAt(lights: Light[], at: Minute): { style: React.CSSProperties; dark: boolean } {
  const { under, over, mix } = lightMix(lights, at)
  const blend = (key: 'image' | 'mobileImage') => {
    const [a, b] = [channels(under[key].tone ?? PLAIN), channels((over ?? under)[key].tone ?? PLAIN)]
    return a.map((value, index) => Math.round(value + (b[index] - value) * mix))
  }
  const [wide, tall] = [blend('image'), blend('mobileImage')]
  const bright = (0.2126 * wide[0] + 0.7152 * wide[1] + 0.0722 * wide[2]) / 255
  return { style: { '--floor': `rgb(${wide.join(' ')})`, '--floor-m': `rgb(${tall.join(' ')})` } as React.CSSProperties, dark: bright < 0.53 }
}
