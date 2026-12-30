import TextInput from "@/components/TextInput";
import { RegisterSchema } from "@/lib/schemas/registerSchema";
import { Control } from "react-hook-form";

type Props = {
  control: Control<RegisterSchema>;
};

const UserForm = ({ control }: Props) => {
  return (
    <div>
      <TextInput
        control={control}
        name="name"
        label="Display name"
        placeholder="Enter your full name"
      />
      <TextInput
        control={control}
        name="email"
        label="Email"
        placeholder="Enter your email"
      />
      <TextInput control={control} name="password" label="Password" type="password"/>
      <TextInput
        control={control}
        name="confirmPassword"
        label="Confirm password"
        type="password"
      />
    </div>
  );
};
export default UserForm;
