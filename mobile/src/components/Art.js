import React, { useMemo } from 'react';
import { SvgXml } from 'react-native-svg';
import { nearaSvg } from '../art/neara';
import { avatarSvg } from '../art/avatar';
import { hidanganSvg, tempatSvg, sceneForJenis } from '../art/kuliner';

export function Neara({ pose = 'hello', size = 120, style }) {
  const xml = useMemo(() => nearaSvg(pose), [pose]);
  return <SvgXml xml={xml} width={size} height={Math.round((size * 240) / 220)} style={style} />;
}

export function Avatar({ config, size = 80, style }) {
  const xml = useMemo(() => avatarSvg(config), [config]);
  return <SvgXml xml={xml} width={size} height={size} style={style} />;
}

export function HidanganArt({ gambar, size = 96, style }) {
  const xml = useMemo(() => hidanganSvg(gambar), [gambar]);
  return <SvgXml xml={xml} width={size} height={size} style={style} />;
}

export function TempatArt({ tempat, width, height, style }) {
  const key = (tempat && tempat.gambar) || sceneForJenis(tempat && tempat.jenis);
  const xml = useMemo(() => tempatSvg(key), [key]);
  return <SvgXml xml={xml} width={width} height={height} preserveAspectRatio="xMidYMid slice" style={style} />;
}
