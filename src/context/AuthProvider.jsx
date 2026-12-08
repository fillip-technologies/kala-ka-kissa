import { PUBLIC_ENDPOINTS } from '@kala/api-contract';
import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./auth-context";
import { api, post } from "../services/api";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  useEffect(() => {
    let live = true;
    api(PUBLIC_ENDPOINTS.AUTH_ME)
      .then(({ user }) => {
        if (live) setUser(user);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const signUp = useCallback((data) => post(PUBLIC_ENDPOINTS.AUTH_SIGNUP, data), []);
  
  const logIn = useCallback(async (data) => {
    const result = await post(PUBLIC_ENDPOINTS.AUTH_LOGIN, data);
    setUser(result.user);
    return result.user;
  }, []);
  const logOut = useCallback(async () => {
    await post(PUBLIC_ENDPOINTS.AUTH_LOGOUT);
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
