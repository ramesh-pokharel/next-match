import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "./prisma"; // your prisma client instance
import { headers } from "next/headers";
import {admin} from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { cache } from "react";
import { getEmailHtml, sendEmail } from "./mail";
import { profileSchema } from "./schemas/registerSchema";
import { io } from "next/cache";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  session: {
    cookieCache: {enabled: true, maxAge: 5*60 },
  },
  user: {
    additionalFields: {
      profileComplete: {
        type: "boolean",
        defaultValue: false,
        input: false,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    sendResetPassword: async ({ user, token }) => {
      const resetUrl = `${process.env.BETTER_AUTH_URL}/reset-password?token=${token}`;
      await sendEmail({
        to: user.email,
        subject: "Reset your password",
        text: `Click the link to reset your password: ${resetUrl}`,
        html: getEmailHtml({
          heading: "Reset your password",
          body: "Click the button to reset password. Link will expire in 1 hour",
          buttonText: "Reset password",
          buttonUrl: resetUrl,
        }),
      }).catch((e) => console.error("Failed to send email", e));
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user, context) => {
          const parsed = profileSchema.safeParse(context?.body);
          if(!parsed.success) return;
          
          const { gender, dateOfBirth, description, city, country } = parsed.data;
          if (!gender || !dateOfBirth || !description || !city || !country)
            return;
          await prisma.$transaction([
            prisma.member.upsert({
              where: { userId: user.id },
              update: {},
              create: {
                userId: user.id,
                name: user.name,
                gender,
                dateOfBirth: new Date(dateOfBirth),
                description,
                city,
                country,
              },
            }),
            prisma.user.update({
              where: { id: user.id },
              data: { profileComplete: true },
            }),
          ]);
        },
      },
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, token }) => {
      if (process.env.SEEDING === "true") return;
      const verificationUrl = `${process.env.BETTER_AUTH_URL}/verify-email?token=${token}&callbackURL=/members`;
      sendEmail({
        to: user.email,
        subject: "Verify your email address",
        text: `Click the link to verify your email: ${verificationUrl}`,
        html: getEmailHtml({
          heading: "Verify your email address",
          body: "Click the button to verify your email and complete registration",
          buttonText: "Verify email",
          buttonUrl: verificationUrl,
        }),
      }).catch((e) => console.log("Failed to send email", e));
    },
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
  },

  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
    },
  },

  plugins: [admin(), nextCookies()],
});

const getSession = cache(async() => {
  await io();
  return auth.api.getSession({headers: await headers()});
});

export const getCurrentUser = cache(async () => {
  const session = await getSession();
  return session?.user;
});

export const requiredAuthUser = cache(async () => {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  return session?.user;
});

export const requiredAdminUser = cache(async () => {
  const session = await getSession();
  
  if (!session) throw new Error("Unauthorized");
  if(session.user.role !== "admin") throw new Error("Forbidden");
  return session?.user;
});
