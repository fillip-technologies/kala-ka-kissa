import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./auth-context";
import { api, post } from "../services/api";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    let live = true;
    api("/auth/me")
      .then(({ user }) => {
        if (live) setUser(user);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const signUp = useCallback((data) => post("/auth/signup", data), []);
  
  const logIn = useCallback(async (data) => {
    const result = await post("/auth/login", data);
    setUser(result.user);
    return result.user;
  }, []);
  const logOut = useCallback(async () => {
    await post("/auth/logout");
    setUser(null);
  }, []);
  const requestPasswordReset = useCallback(async () => {
    throw new Error(
      "Password reset is not configured. Please contact support.",
    );
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoggedIn: !!user,
      signUp,
      logIn,
      logOut,
      requestPasswordReset,
    }),
    [user, signUp, logIn, logOut, requestPasswordReset],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
