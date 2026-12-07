import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./auth.scss";
import { ROUTES } from "../../../app/router/routes";
import Login from "../login/components/Login";
import Register from "../register/components/Register";
import Button from "../../../shared/components/Button";

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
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
      <section className="auth-slider" aria-label="Đăng nhập hoặc tạo tài khoản">
        <div className="auth-slider__panel auth-slider__sign-in" aria-hidden={isRegister} inert={isRegister}>
          <Login />
        </div>
        <div className="auth-slider__panel auth-slider__sign-up" aria-hidden={!isRegister} inert={!isRegister}>
          <Register />
        </div>
        <div className="auth-slider__overlay-container" aria-live="polite">
          <div className="auth-slider__overlay">
            <section className="auth-slider__overlay-panel auth-slider__overlay-left">
              <h2>Có tài khoản rồi?</h2>
              <p>Hãy đăng nhập để tiếp tục cuộc trò chuyện</p>
              <Button variant="outline" className="auth-slider__toggle" onClick={showLogin}>
                Đăng nhập
              </Button>
            </section>
            <section className="auth-slider__overlay-panel auth-slider__overlay-right">
              <h2>Chưa có tài khoản?</h2>
              <p>Hãy tạo tài khoản để bắt đầu cuộc trò chuyện</p>
              <Button variant="outline" className="auth-slider__toggle" onClick={showRegister}>
                Tạo tài khoản
              </Button>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;

