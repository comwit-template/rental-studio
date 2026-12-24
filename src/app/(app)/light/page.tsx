import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import LightPage from "@/services/app/page/light";

export const metadata = buildMetadata({ title: "시간별 빛", description: "같은 자리에서 아침 9시부터 저녁 7시까지 빛이 어떻게 바뀌는지 보고, 마음에 든 시각으로 예약하세요.", path: "/light" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <LightPage />
    </Suspense>
  );
}
