"use client";
import { authClient } from "@/lib/auth-client";
import { chatSchema } from "@/lib/schemas/chatSchema";
import { LoginSchema, loginSchema } from "@/lib/schemas/loginSchema";
import {
  Button,
  Card,
  CardHeader,
  FieldError,
  Input,
  Separator,
  TextField,
  toast,
} from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { SubmitHandler, useForm } from "react-hook-form";
import { GiPadlock } from "react-icons/gi";
import SocialLogin from "./SocialLogin";

const LoginForm = () => {
  "use no memo"; // React Compiler breaks react-hook-form's formState updates (errors, isSubmitting)

  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<LoginSchema> = async (data) => {
    await authClient.signIn.email(
      {
        email: data.email,
        password: data.password,
      },
      {
        onSuccess: () => {
          router.push("/members");
          router.refresh();
        },
        onError: (ctx) => {
          if (ctx.error.status === 403) {
            console.log(ctx.error);
            toast.danger(
              "You need to verify your email. Check your email for link.",
            );
          } else {
            toast.danger(ctx.error.message);
          }
        },
      },
    );
  };

  return (
    <Card className="w-md shadow-xl">
      <CardHeader className="flex flex-col items-center justify-center">
        <div className="flex flex-col gap-2 items-center">
          <div className="flex items-center gap-3">
            <GiPadlock size={30} />
            <h1 className="text-3xl font-semibold">Login</h1>
          </div>
          <p className="text-foreground/60">Welcome back to NextMatch</p>
        </div>
      </CardHeader>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4 px-6 py-4"
      >
        <TextField
          defaultValue=""
          aria-label="email"
          isInvalid={!!errors.email}
        >
          <Input placeholder="Enter your email" {...register("email")} />
          <FieldError>{errors.email?.message}</FieldError>
        </TextField>

        <TextField
          defaultValue=""
          aria-label="password"
          isInvalid={!!errors.password}
        >
          <Input
            type="password"
            placeholder="Enter your password"
            {...register("password")}
          />
          <FieldError>{errors.password?.message}</FieldError>
        </TextField>

        <Button type="submit" isPending={isSubmitting} className="w-full">
          Sign in
        </Button>
        <Link href="/forgot-password" className="text-sm text-accent text-center hover:underline">
          Forgot password?
        </Link>
        <Separator />
        <SocialLogin />
      </form>
    </Card>
  );
};
export default LoginForm;
