import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import "./auth.scss";
import { ROUTES } from "../../../app/router/routes";
import { useUserSettings } from "../../../app/layouts/hooks/useUserSettings";
import Login from "../login/components/Login";
import Register from "../register/components/Register";
import Button from "../../../shared/components/Button";
import appIcon from "../../../shared/assets/logo-light.svg";
// import darkAppIcon from "../../../shared/assets/logo-dark.svg";
import themeLightBlack from "@/shared/assets/theme-light-black.svg";
import themeDarkBlack from "@/shared/assets/theme-dark-white.svg";

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation("layout");
  const { t: tAuth } = useTranslation("auth");
  const { theme, currentLanguage, toggleTheme, toggleTranslateLanguage } = useUserSettings();
  // const appIcon = theme === "dark" ? darkAppIcon : lightAppIcon;
  const [isRegister, setIsRegister] = useState(location.pathname === ROUTES.REGISTER);

  function showLogin() {
    setIsRegister(false);
    navigate(ROUTES.LOGIN, { replace: true });
  }

  function showRegister() {
    setIsRegister(true);
    navigate(ROUTES.REGISTER, { replace: true });
  }

  return (
    <main className={`auth-page${isRegister ? " right-panel-active" : ""}`}>
      <div className="auth-quick-settings" aria-label={t("sidebar.settings")}>
        <Button
          variant="outline"
          className="auth-quick-settings__button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t("sidebar.lightMode") : t("sidebar.darkMode")}
          title={theme === "dark" ? t("sidebar.lightMode") : t("sidebar.darkMode")}
        >
          <img
              className="sidebar__icon"
              src={theme === "dark" ? themeDarkBlack : themeLightBlack}
              alt=""
              aria-hidden="true"
          />
        </Button>
        <Button
          variant="outline"
          className="auth-quick-settings__button auth-quick-settings__language"
          onClick={toggleTranslateLanguage}
          aria-label={t("sidebar.changeLanguage")}
          title={t("sidebar.changeLanguage")}
        >
          <i className="fa-solid fa-globe" aria-hidden="true" />
          <span>{currentLanguage.toUpperCase()}</span>
        </Button>
      </div>
      <section className="auth-slider" aria-label={tAuth("page.ariaLabel")}>
        <div className="auth-slider__panel auth-slider__sign-in" aria-hidden={isRegister} inert={isRegister}>
          <Login />
        </div>
        <div className="auth-slider__panel auth-slider__sign-up" aria-hidden={!isRegister} inert={!isRegister}>
          <Register />
        </div>
        <div className="auth-slider__overlay-container" aria-live="polite">
          <div className="auth-slider__overlay">
            <section className="auth-slider__overlay-panel auth-slider__overlay-left">
                <img className="auth-slider__brand-icon" src={appIcon} alt="" aria-hidden="true" />
              <h2>{tAuth("page.loginTitle")}</h2>
              <p>{tAuth("page.loginDescription")}</p>
              <Button variant="outline" className="auth-slider__toggle"  onClick={showLogin}>
                {tAuth("page.loginAction")}
              </Button>
            </section>
            <section className="auth-slider__overlay-panel auth-slider__overlay-right">
                <img className="auth-slider__brand-icon" src={appIcon} alt="" aria-hidden="true" />
              <h2>{tAuth("page.registerTitle")}</h2>
              <p>{tAuth("page.registerDescription")}</p>
              <Button variant="outline" className="auth-slider__toggle" onClick={showRegister}>
                {tAuth("page.registerAction")}
              </Button>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;


