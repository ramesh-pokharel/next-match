import { authClient } from "@/lib/auth-client";
import { Button } from "@heroui/react";
import { FaGithub, FaGoogle } from "react-icons/fa";

const SocialLogin = () => {
  const signIn = async (provider: "github" | "google") => {
    await authClient.signIn.social({
      provider,
      callbackURL: "/members",
    });
  };
  return (
    <div className="flex items-center w-full gap-2">
      <Button size="lg" variant="secondary" className="w-full" onPress={() => signIn("github")}>
        <FaGithub size={20} />
      </Button>
      <Button size="lg" variant="secondary" className="w-full" onPress={() => signIn("google")}>
        <FaGoogle size={20} />
      </Button>
    </div>
  );
};
export default SocialLogin;
