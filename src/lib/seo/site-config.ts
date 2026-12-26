/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "플라토",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 스튜디오 정보를 따른다. */
  wordmark: "PLATEAU",
  title: "플라토 PLATEAU | 자연광 촬영 스튜디오 대여",
  description: "촬영 스튜디오의 시간대별 채광과 대관 일정을 비교하고 장비 대여료를 포함한 총액을 확인할 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
