import { requiredAuthUser } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";

export async function POST(request: Request) {
  await requiredAuthUser();

  const { paramsToSign } = await request.json();

  const allowed = ["timestamp", "source", "folder", "upload_preset"];
  if (Object.keys(paramsToSign).some((k) => !allowed.includes(k))) {
    return new Response("Invalid params", { status: 400 });
  }

  const signature = cloudinary.v2.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET as string,
  );

  return Response.json({ signature });
}
