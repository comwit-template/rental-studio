import type { StudioView } from '@/lib/studio'

export interface StudioAPI {
  /** 스튜디오 정보, 홀, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<StudioView>
}
