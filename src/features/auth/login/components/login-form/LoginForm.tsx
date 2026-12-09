import { useTranslation } from "react-i18next";
import AuthButton from "@/features/auth/components/AuthButton";
import AuthInput from "@/features/auth/components/AuthInput";
// import { ROUTES } from "@/app/router/routes";
import PasswordInput from "@/features/auth/components/PasswordInput";
// import AuthFooter from "@/features/auth/components/AuthFooter";
import { useAuth } from "@/features/auth/login/hooks/useAuth";

function LoginForm() {
  const { t } = useTranslation("auth");
  const {
    username,
    setUsername,
    password,
    setPassword,
    loading,
    error,
    usernameValid,
    passwordValid,
    formValid,
    handleSubmit,
  } = useAuth();

  return (
    <>
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <AuthInput
          id="login-username"
          name="username"
          label={t("login.username.label")}
          value={username}
          onChange={setUsername}
          placeholder={t("login.username.placeholder")}
          autoComplete="username"
          valid={usernameValid}
          emptyMessage={t("login.username.empty")}
          validMessage={t("login.username.valid")}
          invalidMessage={t("login.username.invalid")}
        />
        <PasswordInput
          id="login-password"
          name="password"
          label={t("login.password.label")}
          value={password}
          onChange={setPassword}
          autoComplete="current-password"
          placeholder={t("login.password.placeholder")}
          valid={passwordValid}
          emptyMessage={t("login.password.empty")}
          validMessage={t("login.password.valid")}
          invalidMessage={t("login.password.invalid", { count: 6 - password.length })}
        />


        <AuthButton
          disabled={!formValid}
          loading={loading}
          loadingText={t("login.loading")}
        >
          {t("login.submit")}
        </AuthButton>
      </form>

      {/* <AuthFooter text="Chưa có tài khoản?" linkText="Tạo tài khoản" to={ROUTES.REGISTER} /> */}
    </>
  );
}

export default LoginForm;

