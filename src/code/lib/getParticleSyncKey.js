function getParticleSyncKey(i) {
  let e = [];
  for (let t in i) {
    let r = i[t];
    e.push(t, r.code, r.dynamic ? "d" : "s");
  }
  return e.join("_");
}
__name(getParticleSyncKey, "getParticleSyncKey");
initGetAttributeInfoFromFormat();
