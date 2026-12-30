import { Suspense } from "react";

export default function MembersLayout({ children }: LayoutProps<"/members">) {
  return <Suspense fallback={null}>{children}</Suspense>;
}
