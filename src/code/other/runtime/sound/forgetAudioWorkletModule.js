function forgetAudioWorkletModule(i, e) {
  workletModulesByContext.get(i)?.delete(e);
}
__name(forgetAudioWorkletModule, "forgetAudioWorkletModule");
