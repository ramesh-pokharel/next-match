import z from "zod";

export const chatSchema = z.object({
    text: z.string().min(1).max(1000)
});

export type ChatSchema = z.infer<typeof chatSchema>;