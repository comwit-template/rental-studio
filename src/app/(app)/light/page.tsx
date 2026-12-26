import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import LightPage from "@/services/app/page/light";

export const metadata = buildMetadata({ title: "시간대별 채광", description: "홀별로 시간대에 따른 채광을 비교하고 대관 가능한 시작 시간을 확인할 수 있습니다.", path: "/light" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <LightPage />
    </Suspense>
  );
}
