"use client";

import {
  profileSchema,
  ProfileSchema,
  RegisterSchema,
  registerSchema,
} from "@/lib/schemas/registerSchema";
import { Button, Card, CardHeader, toast } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { FaUserPlus } from "react-icons/fa";
import UserForm from "./UserForm";
import ProfileForm from "./ProfileForm";
import { authClient } from "@/lib/auth-client";

const RegisterForm = () => {
  "use no memo"; // React Compiler breaks react-hook-form's formState updates (errors, isSubmitting)

  const router = useRouter();

  const [activeState, setActiveState] = useState(0);
  const isLastStep = activeState === 1;

  const userForm = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const profileForm = useForm<ProfileSchema>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: {
      gender: "",
      dateOfBirth: "",
      description: "",
      city: "",
      country: "",
    },
  });

  const onNext = () => setActiveState(1);
  const onBack = () => setActiveState(0);

  const onSubmit = async () => {
    const userData = userForm.getValues();
    const profileData = profileForm.getValues();

    const data = { ...userData, ...profileData, profileComplete: true };

    await authClient.signUp.email(data, {
        onSuccess: () => {
            toast.success("Registration successful! Please check your email to verify your account.");
            router.push("/");
            
        },
        onError: (ctx) => {
            toast.danger(ctx.error.message);
        }
    } )
  };

  return (
    <Card className="w-md shadow-xl">
      <CardHeader className="flex flex-col items-center justify-center">
        <div className="flex flex-col gap-2 items-center">
          <div className="flex items-center gap-3">
            <FaUserPlus size={30} />
            <h1 className="text-3xl font-semibold">Register</h1>
          </div>
          <p className="text-foreground/60">Sign up for a new account</p>
        </div>
      </CardHeader>
      <form
        onSubmit={
          isLastStep
            ? profileForm.handleSubmit(onSubmit)
            : userForm.handleSubmit(onNext)
        }
        className="flex flex-col gap-4 px-6 py-4"
        id="register-form"
      >
        {activeState === 0 ? (
          <UserForm control={userForm.control} />
        ) : (
          <ProfileForm control={profileForm.control} 
          setValue={profileForm.setValue} />
        )}

        <div className="flex flex-row gap-2">
          {activeState > 0 && (
            <Button
              variant="secondary"
              onPress={onBack}
              type="button"
              className="flex-1"
            >
              Back
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            isPending={
              isLastStep
                ? profileForm.formState.isSubmitting
                : userForm.formState.isSubmitting
            }
            className="flex-1"
          >
            {isLastStep ? "Submit" : "Continue"}
          </Button>
        </div>
      </form>
    </Card>
  );
};
export default RegisterForm;
