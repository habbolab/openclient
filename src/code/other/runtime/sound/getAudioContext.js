function getAudioContext(i) {
  let e = i ?? 0;
  let t = audioContextsBySampleRate.get(e);
  if (t !== void 0) return t;
  let r = getAudioContextClass();
  if (r == null) {
    audioContextsBySampleRate.set(e, null);
    return null;
  }
  let a = new r(i == null ? void 0 : { sampleRate: i });
  audioContextsBySampleRate.set(e, a);
  return a;
}
__name(getAudioContext, "getAudioContext");
