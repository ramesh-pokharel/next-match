
"use client";

import { Member } from "@/generated/prisma/client";
import { authClient } from "@/lib/auth-client";
import { profileEditSchema, ProfileEditSchema } from "@/lib/schemas/profileEditSchema";

import { updateProfile } from "@/server/actions/profileActions";
import { TextField, Input, FieldError, Label, Button, TextArea, toast } from "@heroui/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";

type Props = {
  member: Member;
};

const ProfileForm = ({ member }: Props) => {
  "use no memo"; // React Compiler breaks react-hook-form's formState updates (isDirty etc.)

  const router = useRouter();

  const {
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileEditSchema>({
    resolver: zodResolver(profileEditSchema),
    mode: "onTouched",
    defaultValues: {
      name: member.name,
      description: member.description,
      city: member.city,
      country: member.country,
    },
  });

  useEffect(() => {
    reset({name: member.name, description: member.description, city: member.city, country: member.country});
  }, [member, reset]);
  
  const onSubmit: SubmitHandler<ProfileEditSchema> = async (data) => {
    const result = await updateProfile(data);
    if (result.status === "success") {
      toast.success("Profile has been updated");
      reset(data); // saved values become the new baseline, so isDirty is false again
      await authClient.getSession({query: {disableCookieCache: true}});
      router.refresh();
      return;
    }
    if (result.fieldErrors) {
      // validation failed on the server: show each message under its field
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        
        setError(field as keyof ProfileEditSchema, { message: messages?.[0] });
      }
      toast.danger(result.error);
    } else {
      // anything else (e.g. database error): show the general message above the button
      setError("root", { message: result.error });
      toast.danger(result.error);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} id="profile-form" className="flex flex-col w-full gap-3">
      <Controller
        name="name"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            aria-label="Display name"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            name={field.name}
            isInvalid={fieldState.invalid}
          >
            <Label>Display name</Label>
            <Input ref={field.ref} placeholder="Enter your name" />
            <FieldError>{fieldState.error?.message}</FieldError>
          </TextField>
        )}
      />

      <Controller
        name="description"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            value={field.value}
            aria-label="Display name"
            onChange={field.onChange}
            onBlur={field.onBlur}
            name={field.name}
            isInvalid={fieldState.invalid}
          >
            <Label>Description</Label>
            <TextArea ref={field.ref} rows={4} placeholder="Enter your description" />
            <FieldError>{fieldState.error?.message}</FieldError>
          </TextField>
        )}
      />

      <div className="flex items-center justify-between gap-3 w-full">
        <Controller
          name="city"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              className="w-full"
              value={field.value}
              aria-label="Display name"
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              isInvalid={fieldState.invalid}
            >
              <Label>City</Label>
              <Input ref={field.ref} placeholder="Enter your city" />
              <FieldError>{fieldState.error?.message}</FieldError>
            </TextField>
          )}
        />

        <Controller
          name="country"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              className="w-full"
              value={field.value}
              aria-label="Display name"
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              isInvalid={fieldState.invalid}
            >
              <Label>Country</Label>
              <Input ref={field.ref} placeholder="Enter your country" />
              <FieldError>{fieldState.error?.message}</FieldError>
            </TextField>
          )}
        />
      </div>

      {errors.root && <p className="text-sm text-danger">{errors.root.message}</p>}

      <Button
        type="submit"
        variant="primary"
        isPending={isSubmitting}
        className="flex self-end mt-3"
        isDisabled={!isDirty}
      >
        Update profile
      </Button>
    </form>
  );
};
export default ProfileForm;
