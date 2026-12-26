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
  hero: { title: '빛이 지나가는 흰 방', text: '촬영 시간과 장비를 고르면 전체 대관료를 확인할 수 있습니다.' },
  lightNote: '계절과 날씨에 따라 채광이 달라집니다.',
  gear: [
    gear('strobe', '순간 조명', 20000, 'use', 3, '스탠드와 기본 반사갓 포함'),
    gear('softbox', '소프트박스', 10000, 'use', 2, '순간 조명용 직사각형 소프트박스'),
    gear('led', '지속광 패널', 5000, 'hour', 3, '밝기와 색온도 조절 가능'),
    gear('paper', '흰 배경지', 15000, 'use', 2, '바닥까지 펼쳐 쓰고 밟은 부분은 잘라냅니다.'),
    gear('canvas', '회색 캔버스 배경', 20000, 'use', 1, '손으로 칠해 색이 고르지 않습니다.'),
    gear('reflector', '반사판', 5000, 'use', 2, '흰색과 은색 양면'),
    gear('steamer', '스팀다리미', 5000, 'use', 2, '분장실에서 물을 채울 수 있습니다.'),
    gear('rail', '행거', 3000, 'use', 3, '나무 옷걸이 6개 포함'),
    gear('box', '촬영용 상자', 5000, 'use', 2, '높이가 다른 흰색 상자 세트'),
    gear('board', 'V보드', 5000, 'use', 4, '흰색 면은 반사, 검은색 면은 차광용입니다.'),
    gear('cart', '테더링 카트', 10000, 'use', 1, '노트북 별도 지참'),
    gear('ladder', '사다리', 3000, 'use', 1, '3단 사다리'),
  ],
  scenes: [
    { name: '인물', text: '창과 모델 사이의 거리로 그림자의 농도를 조절할 수 있습니다.', image: wide('scene-shoot') },
    { name: '배경 바꾸기', text: '흰 배경지와 회색 캔버스는 별도로 대여합니다.', image: wide('scene-paper') },
    { name: '제품', text: '테이블을 창 옆에 두면 제품 측면에 빛이 듭니다.', image: wide('scene-table') },
    { name: '정리', text: '촬영 후 공간 정리는 스튜디오에서 맡습니다.', image: wide('scene-rest') },
  ],
  places: [
    { name: '분장실', text: '거울 앞에 두 명이 앉을 수 있고 옆에 의상을 걸 수 있습니다.', image: photo('dressing', 1080, 720) },
    { name: '화물 엘리베이터', text: '하역장에서 홀 앞까지 카트로 장비를 옮길 수 있습니다.', image: photo('elevator', 1080, 720) },
  ],
  priceNote: '예약 전 부가세 포함 여부를 확인해 주세요.',
  refunds: [
    { when: '이용 7일 전까지', back: '전액 환불' },
    { when: '이용 3일 전까지', back: '50% 환불' },
    { when: '이후', back: '환불 불가' },
  ],
  hours: {
    week: Array.from({ length: 7 }, (_, day) => ({ open: day !== 1, opensAt: at(9), closesAt: at(21) })),
    closures: [
      { day: '01-01', name: '새해 첫날' },
    ],
  },
  booking: { step: 30, unit: 60, before: 10, after: 20, lead: 180, months: 2 },
  guides: [
    { title: '입장과 하역', text: '대관 시작 10분 전부터 입장할 수 있습니다. 장비를 내리는 시간도 대관 시간에 포함됩니다.' },
    { title: '신발', text: '흰 바닥에서는 입구에 비치한 덧신을 신어 주세요.' },
    { title: '시간 연장', text: '다음 예약이 없으면 현장에서 1시간 단위로 연장할 수 있습니다.' },
    { title: '음식', text: '음식은 분장실에서 드실 수 있습니다. 홀에는 물만 반입할 수 있습니다.' },
  ],
  location: {
    address: '○○시 ○○구 너른길 40, 3층',
    mapUrl: '',
    image: photo('elevator', 1080, 720),
    guides: [
      { title: '주차', text: '하역장에는 차량 2대까지 정차할 수 있습니다. 하역 후에는 길 건너 공영 주차장을 이용해 주세요.' },
      { title: '장비 반입', text: '건물 뒤 하역장에서 화물 엘리베이터를 타고 3층 홀 앞까지 이동할 수 있습니다.' },
      { title: '지하철', text: '○○역 2번 출구에서 도보 약 7분' },
    ],
  },
  contact: { phone: '010-0000-0000', email: '', owner: '', businessNumber: '' },
}

/** 월요일은 쉰다. 홀마다 여는 시간이 다르면 여기서 나눈다. */
const week: HallInput['week'] = studio.hours.week.map((hour) => ({ ...hour }))

export const halls: (HallInput & { slug: string })[] = [
  {
    slug: 'a',
    name: 'A홀',
    line: '벽과 바닥의 경계가 없는 흰 방',
    text: '왼쪽 전면 창으로 빛이 들어옵니다. 바닥에 긴 그림자가 필요하면 오전, 벽에 창틀 그림자를 담으려면 늦은 오후가 좋습니다.',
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
    specs: [],
    included: ['흰 벽과 바닥', '분장실', '검은 의자 하나', '무선 인터넷'],
    week,
    active: true,
  },
  {
    slug: 'b',
    name: 'B홀',
    line: '회벽에 빛이 비스듬히 걸리는 방',
    text: '오전에는 빛이 고르게 퍼집니다. 오후에는 오른쪽 가로창으로 들어오는 빛을 회벽 배경에 담을 수 있습니다.',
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
    specs: [],
    included: ['회벽과 콘크리트 바닥', '분장실', '나무 의자 하나', '무선 인터넷'],
    week,
    active: true,
  },
]

export const questions: (QuestionInput & { id: string })[] = [
  { id: 'kind', label: '촬영 종류', kind: 'choice', options: ['인물', '옷', '제품', '영상'], required: true },
  { id: 'load', label: '반입할 대형 장비나 소품', kind: 'text', options: [], required: false },
]
