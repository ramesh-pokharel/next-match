
"use client";
import { profileSchema, ProfileSchema } from "@/lib/schemas/registerSchema";
import { Button, toast } from "@heroui/react";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import ProfileForm from "../register/ProfileForm";
import { createMemberProfile } from "@/server/actions/profileActions";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";


const CompleteProfileForm = () => {
  "use no memo";

  const router = useRouter();

  const {
    handleSubmit,
    control,
    setValue,
    formState: { isSubmitting, isValid },
  } = useForm<ProfileSchema>({
    resolver: zodResolver(profileSchema),
    mode: "onTouched",
    defaultValues: {gender: "", dateOfBirth: "",
      description: "", city: "", country: ""
    }
  });

  const onSubmit = async (data: ProfileSchema) => {
    const result = await createMemberProfile(data);
    if (result.status === "error") {
      toast.danger(result.error);
      return;
    }
    await authClient.getSession({query: {disableCookieCache: true}});
    toast.success("Profile completed successfully");
    router.push("/members");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
        <ProfileForm control={control} setValue={setValue} />
        <Button type="submit" variant="primary" isDisabled={isSubmitting || !isValid}>
            {isSubmitting ? "Saving..." : "Complete profile"}

        </Button>
    </form>
  )
};
export default CompleteProfileForm;
