/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "플라토",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 스튜디오 정보를 따른다. */
  wordmark: "PLATEAU",
  title: "플라토 PLATEAU | 자연광 촬영 스튜디오 대여",
  description: "시각마다 달라지는 빛을 먼저 보고 예약하는 촬영 스튜디오. 시간과 인원을 고르고 장비를 더하면 총액이 바로 나와요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
