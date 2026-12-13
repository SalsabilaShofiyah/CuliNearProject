import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import * as Location from 'expo-location';

const LokasiContext = createContext({ posisi: null, ditolak: false, minta: async () => null });
export const useLokasi = () => useContext(LokasiContext);

export function LokasiProvider({ children }) {
  const [posisi, setPosisi] = useState(null);
  const [ditolak, setDitolak] = useState(false);

  const minta = useCallback(async () => {
    try {
      const izin = await Location.requestForegroundPermissionsAsync();
      if (izin.status !== 'granted') { setDitolak(true); return null; }
      setDitolak(false);
      const hasil = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const p = { lat: hasil.coords.latitude, lng: hasil.coords.longitude };
      setPosisi(p);
      return p;
    } catch (e) {
      return null;
    }
  }, []);

  const value = useMemo(() => ({ posisi, ditolak, minta }), [posisi, ditolak, minta]);
  return <LokasiContext.Provider value={value}>{children}</LokasiContext.Provider>;
}
