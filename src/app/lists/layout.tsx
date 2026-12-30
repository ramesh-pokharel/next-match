
 import { Suspense } from "react";

  export default function ListLayout({ children }:
  LayoutProps<"/lists">) {
    return <Suspense fallback={null}>{children}</Suspense>;
  }