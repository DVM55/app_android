import { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getProfile } from "../service/account.service";
import { logOut } from "../service/auth.service";
import { navigate } from "../utils/NavigationUtils";

const AuthContext = createContext();

/* =========================
   GLOBAL LOGOUT BRIDGE
========================= */
let globalLogout = null;

export const setGlobalLogout = (fn) => {
  globalLogout = fn;
};

export const callGlobalLogout = async () => {
  if (globalLogout) {
    await globalLogout();
  }
};

/* =========================
   PROVIDER
========================= */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /* =========================
     INIT AUTH
  ========================= */
  useEffect(() => {
    console.log("Initializing auth...");

    let isMounted = true;

    const initAuth = async () => {
      try {
        const res = await getProfile();

        if (isMounted) setUser(res.data);
      } catch (err) {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  /* =========================
     REGISTER GLOBAL LOGOUT
  ========================= */
  useEffect(() => {
    setGlobalLogout(logout);
  }, []);

  /* =========================
     LOGIN
  ========================= */
  const login = async (accessToken, refreshToken) => {
    await AsyncStorage.setItem("ACCESS_TOKEN", accessToken);
    await AsyncStorage.setItem("REFRESH_TOKEN", refreshToken);

    setLoading(true);

    try {
      const res = await getProfile();
      setUser(res.data);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     LOGOUT (REAL FUNCTION)
  ========================= */
  const logout = async () => {
    try {
      await logOut();
    } catch (err) {
      // ignore API error
    } finally {
      await AsyncStorage.multiRemove(["ACCESS_TOKEN", "REFRESH_TOKEN", "FCM_REGISTERED_TOKEN"]);

      setUser(null);
      navigate("LoginScreen");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* =========================
   HOOK
========================= */
export const useAuth = () => useContext(AuthContext);
