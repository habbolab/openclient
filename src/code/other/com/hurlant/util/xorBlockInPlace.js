function xorBlockInPlace(i, e, t, r) {
  for (let a = 0; a < r; a++) i[e + a] = wrapByte((i[e + a] ?? 0) ^ (t[a] ?? 0));
}
__name(xorBlockInPlace, "xorBlockInPlace");
