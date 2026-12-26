import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Halls from "@/services/app/page/halls";

export const metadata = buildMetadata({ title: "공간", description: "홀별 채광, 수용 인원, 기본 제공 품목과 공용 시설을 안내합니다.", path: "/halls" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Halls />
    </Suspense>
  );
}
