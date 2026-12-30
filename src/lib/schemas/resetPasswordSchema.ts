import z from "zod";

const requiredString = (fieldName: string, min = 1) =>
    z.string({error: `${fieldName} is required`}).min(min, {error: `${fieldName} is required`})


export const forgotPasswordSchema = z.object({
    email: z.email({error: "Invalid email"})
});

export const resetPasswordSchema = z.object({
    password: requiredString("password", 6),
    confirmPassword: requiredString("confirmPassword", 6),
})
  .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"], // show the error under the confirm field
    });

export type ForgotPasswordSchema = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>;