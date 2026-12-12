// Pembatas laju sederhana di memori (satu server). Untuk pekerjaan berat seperti merakit PDF.
const ember = new Map<string, number[]>();

// true kalau masih boleh; false kalau sudah melebihi `max` kali dalam `detik` terakhir.
export function batasCepat(kunci: string, max: number, detik: number) {
  const now = Date.now();
  const batas = now - detik * 1000;
  const xs = (ember.get(kunci) ?? []).filter((t) => t > batas);
  if (xs.length >= max) {
    ember.set(kunci, xs);
    return false;
  }
  xs.push(now);
  ember.set(kunci, xs);
  if (ember.size > 5000) for (const [k, v] of ember) if (!v.some((t) => t > batas)) ember.delete(k);
  return true;
}
