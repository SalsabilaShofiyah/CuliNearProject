import { uploadAsync, FileSystemUploadType, FileSystemSessionType } from 'expo-file-system/legacy';
import { API_URL } from '../config';

let authToken = null;
export const setToken = (t) => { authToken = t; };

const TIMEOUT_MS = 12000;

export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

function messageFor(status, data, fields) {
  const first = Object.values(fields)[0];
  if (first) return first;
  if (status >= 500) return 'Server sedang bermasalah. Coba lagi sebentar lagi.';
  if (status === 404) return 'Data tidak ditemukan.';
  if (status === 401 || status === 403) return 'Sesi berakhir atau akses ditolak. Silakan masuk lagi.';
  return (data && data.message) || 'Permintaan gagal.';
}

function galat(status, data) {
  const fields = {};
  if (data && data.data) Object.keys(data.data).forEach((k) => { fields[k] = data.data[k].message; });
  return new ApiError(messageFor(status, data, fields), status, fields);
}

async function request(path, { method = 'GET', body, auth = false, timeout = TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (e) {
    throw new ApiError(
      e && e.name === 'AbortError'
        ? 'Server terlalu lama menjawab. Coba lagi sebentar lagi.'
        : 'Tidak bisa menghubungi server. Periksa koneksi internet lalu coba lagi.',
      0
    );
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch (e) { data = null; }
  if (!res.ok) throw galat(res.status, data);
  return data;
}

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const withFilter = (parts, extra = []) => {
  const params = [...extra];
  if (parts.length) params.push(`filter=${encodeURIComponent(parts.join(' && '))}`);
  return params.length ? `?${params.join('&')}` : '';
};

export async function register({ email, password, confirm }) {
  try {
    return await request('/auth/records', {
      method: 'POST',
      body: { email: email.trim(), password, passwordConfirm: confirm },
    });
  } catch (e) {
    if (e.status === 400 && e.fields.email) throw new ApiError('Email sudah dipakai atau tidak valid.', 400, e.fields);
    throw e;
  }
}

export async function login({ email, password }) {
  try {
    return await request('/auth/auth-with-password', {
      method: 'POST',
      body: { identity: email.trim(), password },
    });
  } catch (e) {
    if (e.status === 400) throw new ApiError('Email atau kata sandi salah.', 400);
    throw e;
  }
}

export const getSaya = () => request('/saya', { auth: true });
export const updateProfil = (id, body) => request(`/auth/records/${id}`, { method: 'PATCH', body, auth: true });

export async function getTempat({ q = '', jenis = '' } = {}) {
  const parts = [];
  if (q.trim()) parts.push(`(nama~'${esc(q.trim())}' || kota~'${esc(q.trim())}')`);
  if (jenis) parts.push(`jenis='${esc(jenis)}'`);
  const data = await request(`/tempat${withFilter(parts, ['perPage=100', 'sort=nama'])}`);
  return data.items;
}
export const getTempatById = (id) => request(`/tempat/${id}`);
export async function getHidangan(tempatId) {
  const data = await request(`/hidangan${withFilter([`tempat='${esc(tempatId)}'`], ['perPage=50'])}`);
  return data.items;
}

export async function getUlasan(tempatId) {
  const data = await request(`/ulasan${withFilter([`tempat_id='${esc(tempatId)}'`], ['perPage=50', 'sort=-created'])}`);
  return data.items;
}
export const postUlasan = (body) => request('/ulasan', { method: 'POST', body });

export async function getRombongan() {
  const data = await request('/rombongan?perPage=100&sort=-created', { auth: true });
  return data.items;
}
export async function getAnggota() {
  const data = await request('/anggota?perPage=200', { auth: true });
  return data.items;
}
export const createRombongan = (body) => request('/rombongan', { method: 'POST', body, auth: true });
export const addAnggota = (body) => request('/anggota', { method: 'POST', body, auth: true });
export const deleteRombongan = (id) => request(`/rombongan/${id}`, { method: 'DELETE', auth: true });

export async function getFavorit() {
  const data = await request('/favorit?perPage=200', { auth: true });
  return data.items;
}
export const addFavorit = (user, tempatId) => request('/favorit', { method: 'POST', body: { user, tempat_id: tempatId }, auth: true });
export const removeFavorit = (id) => request(`/favorit/${id}`, { method: 'DELETE', auth: true });

export async function getStempel() {
  const data = await request('/stempel?perPage=200&sort=-created', { auth: true });
  return data.items;
}
export async function addStempel({ uri, fields }) {
  let res;
  try {
    res = await uploadAsync(`${API_URL}/stempel`, uri, {
      httpMethod: 'POST',
      uploadType: FileSystemUploadType.MULTIPART,
      fieldName: 'foto',
      mimeType: 'image/jpeg',
      parameters: fields,
      headers: { Accept: 'application/json', Authorization: `Bearer ${authToken}` },
      sessionType: FileSystemSessionType.FOREGROUND,
    });
  } catch (e) {
    throw new ApiError(`Foto gagal dikirim (${(e && e.message) || 'tanpa keterangan'}).`, 0);
  }
  let data = null;
  try { data = JSON.parse(res.body); } catch (e) { data = null; }
  if (res.status < 200 || res.status >= 300) throw galat(res.status, data);
  return data;
}

export const fileUrl = (collectionId, id, name, thumb) =>
  (name ? `${API_URL}/files/${collectionId}/${id}/${name}${thumb ? `?thumb=${thumb}` : ''}` : '');

export async function getKelolaTempat({ status = '', pemilik = '' } = {}) {
  const parts = [];
  if (status) parts.push(`status_kurasi='${esc(status)}'`);
  if (pemilik) parts.push(`pemilik_id='${esc(pemilik)}'`);
  const data = await request(`/kelola/tempat${withFilter(parts, ['perPage=100', 'sort=-created'])}`, { auth: true });
  return data.items;
}
export const createTempat = (body) => request('/kelola/tempat', { method: 'POST', body, auth: true });
export const updateTempat = (id, body) => request(`/kelola/tempat/${id}`, { method: 'PATCH', body, auth: true });
export const deleteTempat = (id) => request(`/kelola/tempat/${id}`, { method: 'DELETE', auth: true });
export async function getKelolaHidangan(tempatId) {
  const data = await request(`/kelola/hidangan${withFilter([`tempat='${esc(tempatId)}'`], ['perPage=50'])}`, { auth: true });
  return data.items;
}
export const createHidangan = (body) => request('/kelola/hidangan', { method: 'POST', body, auth: true });
export const deleteHidangan = (id) => request(`/kelola/hidangan/${id}`, { method: 'DELETE', auth: true });

export const getRencana = ({ tempatId, origin, tanggal, jam, mode, persona }) => {
  const daftar = persona && persona.length ? persona : ['umum'];
  const q = [
    ['tempat_id', tempatId], ['origin_lat', origin.lat], ['origin_lng', origin.lng],
    ['date', tanggal], ['arrival_time', jam], ['mode', mode], ['persona', daftar.join(',')],
  ].map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  return request(`/integrasi/v1/rencana?${q}`, { auth: true, timeout: 25000 });
};
