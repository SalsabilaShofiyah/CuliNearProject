import { stempelDemo } from '../src/utils/demo';

const tempat = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('stempelDemo', () => {
  test('akun demo mendapat dua stempel pertama', () => {
    const r = stempelDemo('TiaraSalsa@gmail.com', tempat);
    expect(Object.keys(r)).toEqual(['a', 'b']);
    expect(r.a.demo).toBe(true);
  });
  test('akun lain tidak mendapat stempel', () => {
    expect(stempelDemo('lain@gmail.com', tempat)).toEqual({});
    expect(stempelDemo(undefined, tempat)).toEqual({});
  });
});
