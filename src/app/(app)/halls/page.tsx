import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Halls from "@/services/app/page/halls";

export const metadata = buildMetadata({ title: "공간", description: "홀마다의 크기와 인원, 들어 있는 것, 분장실과 화물 엘리베이터를 보세요.", path: "/halls" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Halls />
    </Suspense>
  );
}
