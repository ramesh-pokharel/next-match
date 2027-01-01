

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useCallback, useTransition } from "react";
import { useFilterStore } from "./useFilterStore";
import Cookies from "js-cookie";

const FILTER_COOKIE = "memberFilters";


export const useFilterParams = () => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  
  const setQuery = useFilterStore(state => state.setQuery);

  const navigate = useCallback((query:string) => {
    setQuery(query);
    startTransition(() => 
    router.replace(query ? `${pathname}?${query}` : pathname));
  }, [pathname, router, setQuery]);


  const commit = (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams);
       Object.entries(updates).forEach(([key, value]) => 
        value === null ? params.delete(key) : params.set(key, value)
       );
      const query = params.toString();
      Cookies.set(FILTER_COOKIE, query, {expires: 30});
      navigate(query);
    };


  const reset =  () => {
    Cookies.remove(FILTER_COOKIE);
    navigate("");
  }

  return {
    commit,
    isPending,
    searchParams,
    pathname,
    reset,
  };
};
