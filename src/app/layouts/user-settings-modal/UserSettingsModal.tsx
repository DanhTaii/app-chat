import { useTranslation } from "react-i18next";
import Modal from "@/shared/components/Modal";
import { getStringInitials } from "@/shared/utils/format-string";
import { useUserSettings } from "../hooks/useUserSettings";
import "./UserSettingsModal.scss";

interface UserSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

function UserSettingsModal({ isOpen, onClose }: UserSettingsModalProps) {
    const { t } = useTranslation("layout");
    const {theme, currentLanguage, username, logOut, logoutError, toggleTheme, toggleTranslateLanguage, handleLogout,} = useUserSettings();

    return (
        <Modal isOpen={isOpen} title={t("sidebar.settings")} closeLabel={t("sidebar.close")} disableClose={logOut} onClose={onClose}>
            <div className="user-settings-modal__profile">
                <div className="user-settings-modal__avatar">
                    <span>{getStringInitials(username || "", 2)}</span>
                </div>
                <span className="user-settings-modal__username">{username}</span>
            </div>

            <div className="user-settings-modal__list">
                <button type="button" className="user-settings-modal__item" onClick={toggleTheme}>
                    <span className="user-settings-modal__item-main">
                        <i className={theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"} aria-hidden="true"></i>
                        <span>{theme === "dark" ? t("sidebar.lightMode") : t("sidebar.darkMode")}</span>
                    </span>
                    <span className="user-settings-modal__badge">
                        {theme === "dark" ? t("sidebar.light") : t("sidebar.dark")}
                    </span>
                </button>

                <button type="button" className="user-settings-modal__item" onClick={toggleTranslateLanguage}>
                    <span className="user-settings-modal__item-main">
                        <i className="fa-solid fa-globe" aria-hidden="true"></i>
                        <span>{t("sidebar.changeLanguage")}</span>
                    </span>
                    <span className="user-settings-modal__badge">
                        {currentLanguage.toUpperCase()}
                    </span>
                </button>
                {logoutError && (
                    <p className="user-settings-modal__error" role="alert">
                        {logoutError}
                    </p>
                )}

                <button type="button" className="user-settings-modal__item user-settings-modal__item--danger" onClick={() => void handleLogout()} disabled={logOut}>
                    <span className="user-settings-modal__item-main">
                        <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
                        <span>{logOut ? "..." : t("sidebar.logout")}</span>
                    </span>
                </button>
            </div>
        </Modal>
    );
}

export default UserSettingsModal;