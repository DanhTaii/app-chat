import { useTranslation } from "react-i18next";
import AuthLayout from "@/features/auth/components/AuthLayout";
import RegisterForm from "./register-form/RegisterForm";

function Register() {
  const { t } = useTranslation("auth");
  return (
    <AuthLayout
      title={t("register.title")}
      description={t("register.description")}
    >
      <RegisterForm />
    </AuthLayout>
  );
}

export default Register;

