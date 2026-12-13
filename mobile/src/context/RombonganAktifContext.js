import React, { createContext, useContext, useState, useMemo } from 'react';

const RombonganAktifContext = createContext({ aktif: null, setAktif: () => {} });
export const useRombonganAktif = () => useContext(RombonganAktifContext);

export function RombonganAktifProvider({ children }) {
  const [aktif, setAktif] = useState(null);
  const value = useMemo(() => ({ aktif, setAktif }), [aktif]);
  return <RombonganAktifContext.Provider value={value}>{children}</RombonganAktifContext.Provider>;
}
