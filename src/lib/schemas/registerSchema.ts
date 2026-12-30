import { z } from "zod";
import { calculateAge } from "../util";

const requiredString = (fieldName: string, min = 1) =>
    z.string({error: `${fieldName} is required`}).min(min, {error: `${fieldName} is required`})

export const registerSchema = z
    .object({
        name: requiredString("Name"),
        email: z.email("Enter a valid email address"),
        password: requiredString("password", 8)
            .regex(/\d/, "Password must contain at least one number"),
        confirmPassword: requiredString("confirmPassword", 8),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"], // show the error under the confirm field
    });

export const profileSchema = z.object({
    gender: requiredString("gender"),
    description: requiredString("description", 10),
    city: requiredString("city"),
    country: requiredString("country"),
    dateOfBirth: requiredString("dateOfBirth").refine(dateString => {
        const age = calculateAge(dateString);
        return age >= 18;
    }, {
        error: "You must be at least 18 years old to use this app"
    })
})


export const combinedRegisterSchema = registerSchema.and(profileSchema);


export type CombinedRegisterSchema = z.infer<typeof combinedRegisterSchema>;
export type RegisterSchema = z.infer<typeof registerSchema>;
export type ProfileSchema = z.infer<typeof profileSchema>;