import { useTranslation } from "react-i18next";
import AuthLayout from "@/features/auth/components/AuthLayout";
import LoginForm from "./login-form/LoginForm";

function Login() {
  const { t } = useTranslation("auth");
  return (
    <AuthLayout
      title={t("login.title")}
      description={t("login.description")}
    >
      <LoginForm />
    </AuthLayout>
  );
}

export default Login;

