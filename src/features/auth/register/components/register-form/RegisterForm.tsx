import { useTranslation } from "react-i18next";
import AuthButton from "@/features/auth/components/AuthButton";
import AuthInput from "@/features/auth/components/AuthInput";
// import { ROUTES } from "@/app/router/routes";
import { useRegister } from "@/features/auth/register/hooks/useRegister";
import PasswordInput from "@/features/auth/components/PasswordInput";
// import AuthFooter from "@/features/auth/components/AuthFooter";

function RegisterForm() {
  const { t } = useTranslation("auth");
  const {
    username,
    setUsername,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    loading,
    message,
    error,
    usernameValid,
    passwordValid,
    passwordsMatch,
    formValid,
    handleSubmit,
  } = useRegister();

  return (
    <>
        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          {error && <p className="auth-error" role="alert">{error}</p>}
          {message && <p className="auth-success" role="status">{message}</p>}
          <AuthInput
            id="register-username"
            name="username"
            label={t("register.username.label")}
            value={username}
            onChange={setUsername}
            placeholder={t("register.username.placeholder")}
            autoComplete="username"
            valid={usernameValid}
            emptyMessage={t("register.username.empty")}
            validMessage={t("register.username.valid")}
            invalidMessage={t("register.username.invalid")}
          />
          <PasswordInput
            name="password"
            label={t("register.password.label")}
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            placeholder={t("register.password.placeholder")}
            valid={passwordValid}
            emptyMessage={t("register.password.empty")}
            validMessage={t("register.password.valid")}
            invalidMessage={t("register.password.invalid", { count: 6 - password.length })}
          />
          <PasswordInput
            name="confirmPassword"
            label={t("register.confirmPassword.label")}
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            placeholder={t("register.confirmPassword.placeholder")}
            valid={passwordsMatch}
            emptyMessage={t("register.confirmPassword.empty")}
            validMessage={t("register.confirmPassword.valid")}
            invalidMessage={t("register.confirmPassword.invalid")}
          />

          <AuthButton
            disabled={!formValid}
            loading={loading}
            loadingText={t("register.loading")}
          >
            {t("register.submit")}
          </AuthButton>
        </form>

        {/* <AuthFooter text="Đã có tài khoản?" linkText="Đăng nhập" to={ROUTES.LOGIN} /> */}
    </>
  );
}

export default RegisterForm;

