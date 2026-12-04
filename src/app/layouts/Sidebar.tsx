import "./Sidebar.scss";
import { useUserSettings } from "./hooks/useUserSettings";
import logoLight from "../../shared/assets/logo-light.svg";
import logoDark from "../../shared/assets/logo-dark.svg";

function Sidebar() {
    const { theme } = useUserSettings();

    return (
        <aside className="sidebar">
            <div className="sidebar__top">
                <img className="sidebar__logo" src={theme === "dark" ? logoDark : logoLight} alt="App Logo"/>
            </div>
            {/* <div className="sidebar__bottom">
                <button type="button" className="sidebar__item" onClick={toggleTheme} title={theme === "dark" ? t("sidebar.lightMode") : t("sidebar.darkMode")}>
                    <img className="sidebar__icon" src={theme === "dark" ? themeDark : themeLight} alt="" aria-hidden="true"/>
                    <span>{theme === "dark" ? t("sidebar.light") : t("sidebar.dark")}</span>
                </button>
                <button type="button" className="sidebar__item" onClick={toggleTranslateLanguage} title={t("sidebar.changeLanguage")}>
                    <i className="fa-solid fa-globe"></i>
                    <span>{currentLanguage.toUpperCase()}</span>
                </button>
                <button type="button" className="sidebar__item sidebar__item--danger" onClick={handleLogout} disabled={logOut} title={logoutError || t("sidebar.logout")}>
                    <i className="fa-solid fa-right-from-bracket"></i>
                    <span>{logOut ? "..." : t("sidebar.exit")}</span>
                </button>
            </div> */}
        </aside>
    );
}

export default Sidebar;
