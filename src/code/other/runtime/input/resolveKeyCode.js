function resolveKeyCode(i) {
  let e = Math.trunc(i.keyCode || i.which || 0);
  if (e > 0) return e;
  let t = keyCodesByKey.get(i.key);
  if (t != null) return t;
  let r = keyCodesByCode.get(i.code);
  return r ?? 0;
}
__name(resolveKeyCode, "resolveKeyCode");
