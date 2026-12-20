function loadAudioWorkletModule(i, e, t) {
  let r = workletModulesByContext.get(i);
  if (r == null) {
    r = new Map();
    workletModulesByContext.set(i, r);
  }
  let a = r.get(e);
  if (a != null) return a;
  let objectURL = URL.createObjectURL(new Blob([t], { type: "application/javascript" }));
  let o = i.audioWorklet.addModule(objectURL).finally(() => URL.revokeObjectURL(objectURL));
  r.set(e, o);
  o.catch(() => r.delete(e));
  return o;
}
__name(loadAudioWorkletModule, "loadAudioWorkletModule");
