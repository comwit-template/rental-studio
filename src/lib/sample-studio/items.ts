import type { ImageAsset } from '@/lib/image'
import type { Gear, HallInput, Light, QuestionInput, Studio } from '@/lib/studio'
import tones from './tones.json'

/** 견본 사진. 만든 방법은 docs/images.md 에 있다. */
const photo = (name: string, width: number, height: number): ImageAsset => ({ url: `/studio/${name}.webp`, width, height, thumb: `/studio/${name}-s.webp` })
/** 가로 3:2. 촬영 장면과 시설 */
const wide = (name: string) => photo(name, 1536, 1024)
/** 정사각형. 장비 */
const square = (name: string) => photo(`gear-${name}`, 640, 640)
const at = (hour: number, minute = 0) => hour * 60 + minute

/** 같은 시각의 넓은 화면용(21:9)과 휴대폰용(4:5). tones.json 은 바닥의 색이다. */
const light = (hall: string, hour: number, text: string): Light => {
  const name = `${hall}-${String(hour).padStart(2, '0')}`
  const toned = (file: string, width: number, height: number) => ({ ...photo(file, width, height), tone: (tones as Record<string, string>)[file] })
  return { at: at(hour), text, image: toned(name, 1904, 816), mobileImage: toned(`${name}-m`, 1120, 1400) }
}
const gear = (id: string, name: string, price: number, per: Gear['per'], count: number, text: string): Gear => ({ id, name, text, price, per, count, image: square(id) })

export const studio: Studio = {
  name: 'PLATEAU',
  koreanName: '플라토',
  hero: { title: '빛이 지나가는 흰 방', text: '시각을 옮겨 보고, 마음에 든 빛에서 바로 예약하세요.' },
  lightNote: '맑은 날을 기준으로 만든 견본 사진이에요. 빛은 날씨와 계절에 따라 달라요.',
  gear: [
    gear('strobe', '순간 조명', 20000, 'use', 3, '스탠드와 기본 반사갓이 함께 있어요.'),
    gear('softbox', '소프트박스', 10000, 'use', 2, '긴 네모꼴. 순간 조명에 끼워 써요.'),
    gear('led', '지속광 패널', 5000, 'hour', 3, '밝기와 색온도를 바꿀 수 있어요.'),
    gear('paper', '흰 배경지', 15000, 'use', 2, '바닥까지 내려 써요. 밟은 만큼 잘라 내요.'),
    gear('canvas', '회색 캔버스 배경', 20000, 'use', 1, '손으로 칠해 얼룩이 옅게 있어요.'),
    gear('reflector', '반사판', 5000, 'use', 2, '한 면은 흰색, 한 면은 은색이에요.'),
    gear('steamer', '스팀다리미', 5000, 'use', 2, '물은 분장실에서 채워요.'),
    gear('rail', '행거', 3000, 'use', 3, '나무 옷걸이 여섯 개가 걸려 있어요.'),
    gear('box', '촬영용 상자', 5000, 'use', 2, '높이가 다른 흰 상자 한 벌이에요.'),
    gear('board', 'V보드', 5000, 'use', 4, '흰 면은 빛을 돌리고 검은 면은 막아요.'),
    gear('cart', '테더링 카트', 10000, 'use', 1, '노트북은 가져오세요.'),
    gear('ladder', '사다리', 3000, 'use', 1, '세 칸짜리예요.'),
  ],
  scenes: [
    { name: '인물', text: '창에서 멀어질수록 그림자가 부드러워요.', image: wide('scene-shoot') },
    { name: '배경 바꾸기', text: '배경지는 둘이서 5분이면 내려요.', image: wide('scene-paper') },
    { name: '제품', text: '테이블을 창 쪽으로 붙이면 옆빛이 들어요.', image: wide('scene-table') },
    { name: '정리', text: '쓰고 난 자리는 저희가 치워요.', image: wide('scene-rest') },
  ],
  places: [
    { name: '분장실', text: '거울 앞에 두 분이 앉을 수 있어요. 옷은 바로 옆에 걸어요.', image: photo('dressing', 1080, 720) },
    { name: '화물 엘리베이터', text: '하역장에서 홀 앞까지 짐수레째 올라와요.', image: photo('elevator', 1080, 720) },
  ],
  priceNote: '견본 요금이에요. 부가세를 넣은 값인지 여기에 적어요.',
  refunds: [
    { when: '이용 7일 전까지', back: '전액 (견본)' },
    { when: '이용 3일 전까지', back: '절반 (견본)' },
    { when: '그 뒤', back: '돌려드리지 않아요 (견본)' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(9), closesAt: at(21) })),
    closures: [
      { day: '01-01', name: '새해 첫날' },
    ],
  },
  booking: { step: 30, unit: 60, before: 10, after: 20, lead: 180, months: 2 },
  guides: [
    { title: '짐 들이는 시간', text: '예약한 시각 10분 전부터 들어오실 수 있어요. 짐을 내리는 시간은 이용 시간에 넣어 주세요.' },
    { title: '신발', text: '흰 바닥에는 덧신을 신고 올라가요. 덧신은 입구에 있어요.' },
    { title: '늦게 끝날 때', text: '뒤에 예약이 없으면 한 시간씩 늘릴 수 있어요. 현장에서 말씀해 주세요.' },
    { title: '음식', text: '분장실에서 드실 수 있어요. 홀에는 물만 들고 들어가 주세요.' },
  ],
  location: {
    address: '○○시 ○○구 너른길 40, 3층 (견본 주소)',
    mapUrl: '',
    image: photo('elevator', 1080, 720),
    guides: [
      { title: '차', text: '하역장에 두 대까지 세울 수 있어요. 짐을 내린 뒤에는 길 건너 공영 주차장을 써 주세요.' },
      { title: '큰 짐', text: '건물 뒤 하역장에서 화물 엘리베이터를 타면 3층 홀 앞에 열려요.' },
      { title: '지하철', text: '○○역 2번 출구에서 걸어서 7분쯤 걸려요.' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '홍길동', businessNumber: '000-00-00000' },
}

/** 월요일은 쉰다. 홀마다 여는 시간이 다르면 여기서 나눈다. */
const week: HallInput['week'] = studio.hours.week.map((hour) => ({ ...hour }))
/** 재지 않은 값은 적지 않는다. 운영자가 채울 자리다. */
const SPECS = [
  { name: '면적', value: '재서 적는 자리' },
  { name: '천장 높이', value: '재서 적는 자리' },
  { name: '전기 용량', value: '확인해 적는 자리' },
]

export const halls: (HallInput & { slug: string })[] = [
  {
    slug: 'a',
    name: 'A홀',
    line: '벽과 바닥의 경계가 없는 흰 방',
    text: '왼쪽 벽 전체가 창이에요. 아침에는 빛이 바닥을 길게 가로지르고, 늦은 오후에는 창살 그림자가 벽을 타고 올라와요.',
    price: 80000,
    weekendPrice: 100000,
    basePeople: 8,
    maxPeople: 20,
    extraPrice: 5000,
    minMinutes: 180,
    maxMinutes: 600,
    lights: [
      light('a', 9, '낮은 해가 바닥을 길게 가로질러요.'),
      light('a', 11, '창 모양 그대로 또렷하게 내려앉아요.'),
      light('a', 13, '빛은 창가에 모이고 방 전체가 고르게 밝아요.'),
      light('a', 15, '그림자가 앞쪽으로 돌아 나와요.'),
      light('a', 17, '창살 그림자가 벽까지 올라와요.'),
      light('a', 19, '해가 진 뒤의 푸른빛만 남아요.'),
    ],
    specs: SPECS,
    included: ['흰 벽과 바닥', '분장실', '검은 의자 하나', '무선 인터넷'],
    week,
    active: true,
  },
  {
    slug: 'b',
    name: 'B홀',
    line: '회벽에 빛이 비스듬히 걸리는 방',
    text: '낮은 가로창이 오른쪽에 있어요. 오전에는 그림자 없이 고르고, 오후에는 한 줄기 빛이 회벽을 건너가요.',
    price: 50000,
    weekendPrice: 60000,
    basePeople: 5,
    maxPeople: 12,
    extraPrice: 5000,
    minMinutes: 120,
    maxMinutes: 600,
    lights: [
      light('b', 9, '해가 들기 전, 그림자가 거의 없어요.'),
      light('b', 11, '가는 빛 한 줄이 벽 아래에 걸려요.'),
      light('b', 13, '네모난 빛이 바닥까지 이어져요.'),
      light('b', 15, '벽 한가운데가 가장 밝을 때예요.'),
      light('b', 17, '노란빛이 벽 끝까지 길게 눕어요.'),
      light('b', 19, '창가만 옅게 밝고 벽은 가라앉아요.'),
    ],
    specs: SPECS,
    included: ['회벽과 콘크리트 바닥', '분장실', '나무 의자 하나', '무선 인터넷'],
    week,
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '무엇을 찍으세요?', kind: 'choice', options: ['인물', '옷', '제품', '영상'], required: true },
  { id: 'load', label: '큰 짐이 있으면 적어 주세요', kind: 'text', options: [], required: false },
]
