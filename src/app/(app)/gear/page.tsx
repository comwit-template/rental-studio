import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GearPage from "@/services/app/page/gear";

export const metadata = buildMetadata({ title: "장비", description: "조명, 배경지, 스팀다리미처럼 함께 빌릴 수 있는 장비와 요금이에요.", path: "/gear" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GearPage />
    </Suspense>
  );
}
