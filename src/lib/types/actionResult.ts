// Shared return type for server actions.
//   success → { status: "success", data }
//   error   → { status: "error", error } plus optional per-field messages for validation failures
export type ActionResult<T = void> =
    | { status: "success"; data: T }
    | { status: "error"; error: string; fieldErrors?: Record<string, string[] | undefined> };


