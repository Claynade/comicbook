import React from "react";
import { useAuthService } from "../services/authService";

const LoginButton = () => {
  const { login } = useAuthService();

  return (
    <button 
      onClick={login}
      className="bg-white hover:bg-gray-200 text-black px-6 py-2 font-semibold transition-all"
    >
      Log In
    </button>
  );
};

export default LoginButton;