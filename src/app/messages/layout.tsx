import { buttonVariants, Card, Separator } from "@heroui/react";
import Link from "next/link";
import { Suspense } from "react";

import MessageNav from "./MessageNav";
import SectionTitle from "./SectionTitle";

const Layout = ({ children }: LayoutProps<"/messages">) => {
  return (
    <div className="grid grid-cols-12 gap-5 h-[80vh]">
      <div className="col-span-3">
        <Card className="w-full mt-6 items-center h-[80vh]">
          <Card.Content>
            {/* MessageNav and SectionTitle call useSearchParams, so they need Suspense */}
            <Suspense fallback={null}>
              <MessageNav />
            </Suspense>
          </Card.Content>
          <Card.Footer className="w-full">
            <Link
              href="/members"
              className={buttonVariants({
                variant: "primary",
                className: "w-full",
              })}
            >
              Go back
            </Link>
          </Card.Footer>
        </Card>
      </div>

      <div className="col-span-9">
        <Card className="w-full mt-6 h-[80vh]">
          <Card.Header>
            <Suspense fallback={<div className="h-8" />}>
              <SectionTitle />
            </Suspense>
          </Card.Header>
          <Separator />
          <Card.Content className="overflow-y-auto">
            <Suspense fallback={null}>{children}</Suspense>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

export default Layout;
