import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GearPage from "@/services/app/page/gear";

export const metadata = buildMetadata({ title: "장비", description: "조명과 배경지 등 촬영 장비의 대여료와 대여 단위를 안내합니다.", path: "/gear" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GearPage />
    </Suspense>
  );
}
