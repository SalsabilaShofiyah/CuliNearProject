import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Api from '../services/ApiService';

const KEY = 'culinear_session';
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);

  const simpan = useCallback(async (s) => {
    setSession(s);
    try { await AsyncStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { return; }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const s = JSON.parse(raw);
          Api.setToken(s.token);
          setSession(s);
        }
      } catch (e) {
        setSession(null);
      }
      setReady(true);
    })();
  }, []);

  const signIn = useCallback(async (creds) => {
    const res = await Api.login(creds);
    Api.setToken(res.token);
    let admin = false;
    try { admin = !!(await Api.getSaya()).admin; } catch (e) { admin = false; }
    await simpan({ token: res.token, user: res.record, admin });
  }, [simpan]);

  const signUp = useCallback(async (data) => {
    await Api.register(data);
    await signIn({ email: data.email, password: data.password });
  }, [signIn]);

  const signOut = useCallback(async () => {
    Api.setToken(null);
    try { await AsyncStorage.removeItem(KEY); } catch (e) { setSession(null); }
    setSession(null);
  }, []);

  const updateUser = useCallback(async (user) => {
    if (session) await simpan({ ...session, user });
  }, [session, simpan]);

  return (
    <AuthContext.Provider value={{
      ready, token: session && session.token, user: session && session.user,
      isAdmin: !!(session && session.admin), signIn, signUp, signOut, updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
