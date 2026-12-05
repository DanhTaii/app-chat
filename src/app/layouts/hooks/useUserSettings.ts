import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ROUTES } from "@/app/router/routes";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { applyTheme, getInitialTheme, type Theme } from "@/shared/utils/theme";
import chatSocket from "@/shared/services/socket/socketService";
import { logout as logoutApi } from "@/features/auth/session/api/sessionApi";
import { clearSession } from "@/features/auth/session/services/authSession";
import { logout as logoutSuccess } from "@/features/auth/store/authSlice";

export function useUserSettings() {
    const { t, i18n } = useTranslation("layout");
    const currentLanguage = i18n.language === "en" ? "en" : "vi";
    const [theme, setTheme] = useState<Theme>(getInitialTheme);
    const [logOut, setLogOut] = useState(false);
    const [logoutError, setLogoutError] = useState<string | null>(null);
    const username = useAppSelector((state) => state.auth.user?.username);
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        const root = document.documentElement;
        const observer = new MutationObserver(() => {
            const nextTheme = root.dataset.theme;
            if (nextTheme === "light" || nextTheme === "dark") {
                setTheme(nextTheme);
            }
        });
        observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
        return () => observer.disconnect();
    }, []);

    const toggleTheme = () => {
        const nextTheme: Theme = theme === "dark" ? "light" : "dark";
        setTheme(nextTheme);
        applyTheme(nextTheme);
    };

    const toggleTranslateLanguage = () => {
        const nextLanguage = currentLanguage === "en" ? "vi" : "en";
        void i18n.changeLanguage(nextLanguage);
    };

    const handleLogout = async () => {
        if (logOut) return;
        setLogOut(true);
        setLogoutError(null);
        try {
            const response = await logoutApi();
            if (response.status !== "success") {
                throw new Error(response.mes || t("sidebar.logoutFailed"));
            }
            clearSession();
            dispatch(logoutSuccess());
            chatSocket.disconnect();
            navigate(ROUTES.LOGIN, { replace: true });
        } catch (error) {
            setLogoutError(error instanceof Error ? error.message : t("sidebar.logoutFailed"));
        } finally {
            setLogOut(false);
        }
    };

    return {theme, currentLanguage, username, logOut, logoutError, toggleTheme, toggleTranslateLanguage, handleLogout,};
}
