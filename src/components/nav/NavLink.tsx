"use client";

import { useFilterStore } from "@/lib/hooks/useFilterStore";
import { useMessageStore } from "@/lib/hooks/useMessageStore";
import { Badge } from "@heroui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  href: string;
  label: string;
};

const NavLink = ({ href, label }: Props) => {
  const pathname = usePathname();
  const unreadCount = useMessageStore((state) => state.unreadCount);
  const isMessages = href === "/messages";
  const linkPath = href.split("?")[0];

  const query = useFilterStore(s => s.query);
  const finalHref = linkPath === "/members" && query !== null ?
                    query ? `/members?${query}` : "/members" : href;

  return (
    <Badge.Anchor className={isMessages ? "pr-5" : ""}>
      <Link
        key={href}
        href={finalHref}
        className={
          pathname === linkPath ? "text-yellow-400" : "hover:text-yellow-400/80"
        }
      >
        {label}
      </Link>
      {isMessages && unreadCount > 0 && (
        <Badge color="accent" size="md">
          {unreadCount}
        </Badge>
      )}
    </Badge.Anchor>
  );
};
export default NavLink;
