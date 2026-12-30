

import z from "zod";

export const profileEditSchema = z.object({
    name: z.string().min(1, {error: 'Name is required'}),
    description: z.string().min(10, {error: 'Description 10 chars or more is required'}),
    city: z.string().min(1, {error: 'City is required'}),
    country: z.string().min(1, {error: 'Country is required'}),
});

export type ProfileEditSchema = z.infer<typeof profileEditSchema>;