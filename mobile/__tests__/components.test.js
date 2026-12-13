jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import { Button, Field, ScreenState } from '../src/components/UI';
import TempatCard from '../src/components/TempatCard';

describe('Button', () => {
  test('memanggil onPress saat ditekan', async () => {
    const onPress = jest.fn();
    await render(<Button title="Masuk" onPress={onPress} />);
    await fireEvent.press(screen.getByText('Masuk'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  test('tidak memanggil onPress saat loading', async () => {
    const onPress = jest.fn();
    await render(<Button title="Masuk" onPress={onPress} loading />);
    expect(screen.queryByText('Masuk')).toBeNull();
    await fireEvent.press(screen.getByRole('button'));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('Field', () => {
  test('menampilkan label dan pesan error', async () => {
    await render(<Field label="Email" error="Masukkan email yang valid." />);
    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByText('Masukkan email yang valid.')).toBeTruthy();
  });
});

describe('ScreenState', () => {
  test('menampilkan teks memuat', async () => {
    await render(<ScreenState loading />);
    expect(screen.getByText('Memuat data...')).toBeTruthy();
  });
  test('menampilkan error dan tombol coba lagi', async () => {
    const onRetry = jest.fn();
    await render(<ScreenState error="Server bermasalah" onRetry={onRetry} />);
    expect(screen.getByText('Server bermasalah')).toBeTruthy();
    await fireEvent.press(screen.getByText('Coba lagi'));
    expect(onRetry).toHaveBeenCalled();
  });
  test('menampilkan isi saat data siap', async () => {
    const { Text } = require('react-native');
    await render(<ScreenState><Text>Isi halaman</Text></ScreenState>);
    expect(screen.getByText('Isi halaman')).toBeTruthy();
  });
});

describe('TempatCard', () => {
  const item = { nama: 'Soto Bandung', kota: 'Bandung', jenis: 'Tradisional', kota: 'Bandung', jam_buka: '07.00', jam_tutup: '21.00', fasilitas_umum: [], fasilitas_khusus: [] };
  test('menampilkan data tempat', async () => {
    await render(<TempatCard item={item} onPress={() => {}} />);
    expect(screen.getByText('Soto Bandung')).toBeTruthy();
    expect(screen.getByText('Tradisional')).toBeTruthy();
    expect(screen.getByText('07.00-21.00')).toBeTruthy();
  });
  test('onPress terpanggil saat kartu ditekan', async () => {
    const onPress = jest.fn();
    await render(<TempatCard item={item} onPress={onPress} />);
    await fireEvent.press(screen.getByText('Soto Bandung'));
    expect(onPress).toHaveBeenCalled();
  });
});
