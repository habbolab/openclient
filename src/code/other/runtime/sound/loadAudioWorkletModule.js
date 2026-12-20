function loadAudioWorkletModule(audioContext, moduleKey, moduleSource) {
  let modulesByKey = workletModulesByContext.get(audioContext);
  if (modulesByKey == null) {
    modulesByKey = new Map();
    workletModulesByContext.set(audioContext, modulesByKey);
  }
  let existingLoad = modulesByKey.get(moduleKey);
  if (existingLoad != null) return existingLoad;
  let objectURL = URL.createObjectURL(new Blob([moduleSource], { type: "application/javascript" }));
  let loadPromise = audioContext.audioWorklet.addModule(objectURL).finally(() => URL.revokeObjectURL(objectURL));
  modulesByKey.set(moduleKey, loadPromise);
  loadPromise.catch(() => modulesByKey.delete(moduleKey));
  return loadPromise;
}
__name(loadAudioWorkletModule, "loadAudioWorkletModule");
