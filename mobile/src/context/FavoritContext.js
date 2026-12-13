import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import * as Api from '../services/ApiService';
import { useAuth } from './AuthContext';

const FavoritContext = createContext({ ids: new Set(), isFavorit: () => false, toggle: async () => {}, muat: async () => {} });
export const useFavorit = () => useContext(FavoritContext);

export function FavoritProvider({ children }) {
  const { token, user, isAdmin } = useAuth();
  const [peta, setPeta] = useState({});

  const muat = useCallback(async () => {
    if (!token || isAdmin) { setPeta({}); return; }
    try {
      const items = await Api.getFavorit();
      setPeta(Object.fromEntries(items.map((i) => [i.tempat_id, i.id])));
    } catch (e) {
      setPeta({});
    }
  }, [token, isAdmin]);

  useEffect(() => { muat(); }, [muat]);

  const tambah = useCallback(async (tempatId) => {
    setPeta((p) => ({ ...p, [tempatId]: 'baru' }));
    try {
      const rec = await Api.addFavorit(user.id, tempatId);
      setPeta((p) => ({ ...p, [tempatId]: rec.id }));
    } catch (e) {
      setPeta((p) => { const n = { ...p }; delete n[tempatId]; return n; });
      throw e;
    }
  }, [user]);

  const toggle = useCallback(async (tempatId) => {
    const recId = peta[tempatId];
    if (!recId) { await tambah(tempatId); return true; }
    setPeta((p) => { const n = { ...p }; delete n[tempatId]; return n; });
    try {
      await Api.removeFavorit(recId);
    } catch (e) {
      setPeta((p) => ({ ...p, [tempatId]: recId }));
      throw e;
    }
    return false;
  }, [peta, tambah]);

  const value = useMemo(() => ({
    ids: new Set(Object.keys(peta)), isFavorit: (id) => !!peta[id], toggle, tambah, muat,
  }), [peta, toggle, tambah, muat]);

  return <FavoritContext.Provider value={value}>{children}</FavoritContext.Provider>;
}
