var destroyCallbackRegistry = new WeakMap();
function addDestroyCallback(target, callback) {
  if (target.destroyed) {
    callback();
    return;
  }
  let entry = destroyCallbackRegistry.get(target);
  if (entry == null) {
    let callbacks = new Set();
    entry = {
      callbacks,
      onDestroy: __name(() => {
        for (let destroyCallback of callbacks) destroyCallback();
        callbacks.clear();
        destroyCallbackRegistry.delete(target);
      }, "onDestroy"),
    };
    destroyCallbackRegistry.set(target, entry);
    target.on("destroy", entry.onDestroy);
  }
  entry.callbacks.add(callback);
}
__name(addDestroyCallback, "addDestroyCallback");
