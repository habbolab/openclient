function removeDestroyCallback(target, callback) {
  let entry = destroyCallbackRegistry.get(target);
  entry?.callbacks.delete(callback);
  if (entry?.callbacks.size === 0) {
    target.off("destroy", entry.onDestroy);
    destroyCallbackRegistry.delete(target);
  }
}
__name(removeDestroyCallback, "removeDestroyCallback");
