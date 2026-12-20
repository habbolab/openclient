function getAudioContext(sampleRate) {
  let cacheKey = sampleRate ?? 0;
  let cachedContext = audioContextsBySampleRate.get(cacheKey);
  if (cachedContext !== void 0) return cachedContext;
  let audioContextClass = getAudioContextClass();
  if (audioContextClass == null) {
    audioContextsBySampleRate.set(cacheKey, null);
    return null;
  }
  let audioContext = new audioContextClass(sampleRate == null ? void 0 : { sampleRate });
  audioContextsBySampleRate.set(cacheKey, audioContext);
  return audioContext;
}
__name(getAudioContext, "getAudioContext");
