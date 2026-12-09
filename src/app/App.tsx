import { useEffect, useState } from "react";
import { RouterProvider } from "react-router-dom";
import { useAppDispatch } from "./store/hooks";
import { router } from "./router/router";
import chatSocket from "../shared/services/socket/socketService";
import { reLogin } from "../features/auth/session/api/sessionApi";
import {checkAndGetSession,clearSession,saveSession} from "../features/auth/session/services/authSession";
import { loginSuccess, logout as logoutSuccess } from "../features/auth/store/authSlice";
import type { User } from "../features/auth/types";

let restoreSessionRequest: Promise<User | null> | null = null;

function isRejectedReLoginCode(error: unknown) {
  return error instanceof Error &&
    error.message === "Re-Login error, Code error or you are overtime to relogin!"; // log tra ve giong vay khi relogin lai error
}

// ham nay de khoi phuc session khi relogin
function restoreSession() {

    // ko co yeu cau
    if (restoreSessionRequest === null) {

        // tao moi promise
        restoreSessionRequest = (async () => {

            // check va lay session to local storage
            const session = checkAndGetSession();

            // ko co session thi thoi
            if (!session) {
                return null;
            }

            // Kiểm tra xem là có trong đường dẫn VideoCall không?
            // Nếu như đang ở trong đó thì sẽ dừng hàm và trả veef lun thông tin trong session
            // do lúc mở tab mới nó thực hiện chạy toàn bộ code ở dưới như vậy thì web socket sẽ renew lại
            if (window.location.pathname.startsWith("/video-call/")) {
                return {
                    username: session.username,
                    reLoginCode: session.reLoginCode,
                };
            }

            // co thi connect websocket
            try {
                await chatSocket.connect();

                // send request relogin 
                const result = await reLogin({
                    user: session.username,
                    code: session.reLoginCode
                });

                // neu failed thi stop o day
                if (result.status !== "success") {
                    throw new Error("RE_LOGIN thất bại");
                }

                // ok thi move on
                // lay code relogin mới
                let reLoginCode = session.reLoginCode;
                if (result.data && result.data.RE_LOGIN_CODE) {
                  reLoginCode = result.data.RE_LOGIN_CODE;
                }

                // luu session moi
                saveSession(session.username, reLoginCode);

                // return user infor
                return {
                    username: session.username,
                    reLoginCode: reLoginCode
                };

            } catch (error) {

                console.error("Restore session error:", error);
                chatSocket.disconnect();
                if (isRejectedReLoginCode(error)) {
                    clearSession();
                    return null;
                }

                window.setTimeout(() => window.dispatchEvent(new Event("chat-socket-disconnected")), 0);
                return { username: session.username, reLoginCode: session.reLoginCode };
            }

        })();
    }

    return restoreSessionRequest;
}

function App() {
    const dispatch = useAppDispatch();

    // kiem tra restore session xong chua moi chuyen route page
    const [ready, setReady] = useState(false);

    useEffect(() => {

        let active = true;

        restoreSession().then((user) => {

            if (!active) {
                return;
            }

            // restore r thi cap nhat redux
            if (user) {
                dispatch(loginSuccess(user));
            }

            setReady(true);
        });

        return () => {
            active = false;
        };

    }, [dispatch]);


    useEffect(() => {
        let disposed = false;
        let reconnecting = false;
        let retryTimer: number | undefined;
        let retryDelay = 1000;

        const reconnectProcess = () => {
            if (disposed || reconnecting || retryTimer !== undefined) return;

            retryTimer = window.setTimeout(async () => {
                retryTimer = undefined;
                reconnecting = true;
                let restored = false;
                let rejectedCode = false;

                // doc phien da luu va kt con expired ko
                const session = checkAndGetSession();

                // ko co phien thi dong socket va return /login
                if (!session) {
                    chatSocket.disconnect();
                    dispatch(logoutSuccess());
                    window.location.replace("/login");
                    reconnecting = false;
                    return;
                }

                try {
                    await chatSocket.connect();

                    // gui username va relogin dang luu len server
                    const result = await reLogin({ user: session.username, code: session.reLoginCode });

                    // fail thi nem loi
                    if (result.status !== "success") throw new Error(result.mes || "RE_LOGIN failed");

                    // dung code relogin moi ma server tra ve
                    const nextCode = result.data?.RE_LOGIN_CODE || session.reLoginCode;

                    // luu ma nay lai cho lan relogin tiep theo
                    saveSession(session.username, nextCode);

                    // luuw vao redux
                    dispatch(loginSuccess({ username: session.username, reLoginCode: nextCode }));
                    retryDelay = 1000;
                    restored = true;
                } catch (error) {
                    console.error("Loi reconnect o day:", error);
                    chatSocket.disconnect();
                    // neu day la loi do ben server thi thoi chiu
                    if (isRejectedReLoginCode(error)) {
                        rejectedCode = true;
                        clearSession();
                        dispatch(logoutSuccess());
                        window.location.replace("/login");
                    } 
                    // neu day la do mang
                    else {
                        // loi mang thi wait lau hon
                        retryDelay = Math.min(retryDelay * 2, 10000);
                    }
                } finally {
                    reconnecting = false;
                    if (!restored && !rejectedCode) reconnectProcess();
                }
            }, retryDelay);
        };

        const handleDisconnect = () => reconnectProcess();
        window.addEventListener("chat-socket-disconnected", handleDisconnect);
        return () => {
            disposed = true;
            window.removeEventListener("chat-socket-disconnected", handleDisconnect);
            if (retryTimer !== undefined) window.clearTimeout(retryTimer);
        };
    }, [dispatch]);

    if (!ready) {
        return null;
    }

    return <RouterProvider router={router} />;
}

export default App;
