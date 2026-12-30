
"use client"

import { useSearchParams} from "next/navigation"



const SectionTitle = () => {
    const params = useSearchParams();
    const title = params.get("container") ?? "inbox";
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-2xl font-semibold capitalize text-accent">{title}</h2>
      
    </div>
  )
}
export default SectionTitle