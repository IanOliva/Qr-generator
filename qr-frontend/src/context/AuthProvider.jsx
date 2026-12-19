import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../lib/api";
import AuthContext from "./AuthContext";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const { data } = await api.get("/users/me");
        if (active) {
          setUser(data.user);
        }
      } catch (error) {
        const status = error?.response?.status;
        if (active && (status === 401 || status === 404)) {
          setUser(null);
        }
      } finally {
        if (active) {
          setInitializing(false);
        }
      }
    };

    loadSession();

    return () => {
      active = false;
    };
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await api.get("/users/me");
      setUser(data.user);
      return data.user;
    } catch (error) {
      const status = error?.response?.status;
      if (status === 401 || status === 404) {
        setUser(null);
      }
      return null;
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/users/login", { email, password });
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (username, email, password) => {
    await api.post("/users/register", { username, email, password });
    const { data } = await api.post("/users/login", { email, password });
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/users/logout");
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, initializing, refreshUser, login, register, logout }),
    [user, initializing, refreshUser, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
