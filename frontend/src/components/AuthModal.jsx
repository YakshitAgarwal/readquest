import { useState } from "react";
import Login from "../pages/Login";
import Signup from "../pages/Signup";

const AuthModal = ({ closeModal, setUser }) => {
  const [login, setLogin] = useState(true);

  const tab = (active) =>
    `pb-2 text-[26px] tracking-[-0.01em] cursor-pointer border-b-2 ${
      active
        ? "border-brass text-ink font-medium"
        : "border-transparent text-muted hover:text-ink"
    }`;

  return (
    <div>
      <div className="flex items-end gap-7 pr-8">
        <button type="button" onClick={() => setLogin(true)} className={tab(login)}>
          Log in
        </button>
        <button
          type="button"
          onClick={() => setLogin(false)}
          className={tab(!login)}
        >
          Sign up
        </button>
      </div>

      {login ? (
        <Login closeModal={closeModal} setUser={setUser} />
      ) : (
        <Signup closeModal={closeModal} setUser={setUser} />
      )}
    </div>
  );
};

export default AuthModal;
