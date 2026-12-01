function removeDestroyCallback(i, e) {
  let t = destroyCallbackRegistry.get(i);
  t?.callbacks.delete(e);
  if (t?.callbacks.size === 0) {
    i.off("destroy", t.onDestroy);
    destroyCallbackRegistry.delete(i);
  }
}
__name(removeDestroyCallback, "removeDestroyCallback");
