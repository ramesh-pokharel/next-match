import { z } from "zod";

// ?type= on /lists. Anything missing or unknown falls back to "target".
export const likeTypeSchema = z.enum(["source", "target", "mutual"]).catch("target");

export type LikeType = z.infer<typeof likeTypeSchema>;
