function forgetAudioWorkletModule(audioContext, moduleKey) {
  workletModulesByContext.get(audioContext)?.delete(moduleKey);
}
__name(forgetAudioWorkletModule, "forgetAudioWorkletModule");
