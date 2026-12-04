import Link from "next/link";
import { AuthLayout } from "@/components/auth/auth-layout";
import { RegistrationForm } from "@/components/auth/auth-forms";
import showcaseImage from "@/images/campus-coordination-desk.png";

export const metadata = {
  title: "Create an account | CampusCare",
  description: "Register for campus health-service coordination.",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      description="Use your campus details to create a secure student or staff account."
      eyebrow="Campus access"
      showcaseImage={showcaseImage}
      showcaseImageAlt="Campus health coordination desk"
      title="Create your account"
      footer={
        <>
          Already registered?{" "}
          <Link
            className="font-semibold text-[#3B8270] hover:text-[#102A24]"
            href="/login"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegistrationForm />
    </AuthLayout>
  );
}
