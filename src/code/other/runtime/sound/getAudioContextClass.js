function getAudioContextClass() {
  return globalThis.AudioContext ?? globalThis.webkitAudioContext ?? null;
}
__name(getAudioContextClass, "getAudioContextClass");
