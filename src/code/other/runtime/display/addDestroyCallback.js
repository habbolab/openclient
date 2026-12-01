var destroyCallbackRegistry = new WeakMap();
function addDestroyCallback(i, e) {
  if (i.destroyed) {
    e();
    return;
  }
  let t = destroyCallbackRegistry.get(i);
  if (t == null) {
    let r = new Set();
    t = {
      callbacks: r,
      onDestroy: __name(() => {
        for (let a of r) a();
        r.clear();
        destroyCallbackRegistry.delete(i);
      }, "onDestroy"),
    };
    destroyCallbackRegistry.set(i, t);
    i.on("destroy", t.onDestroy);
  }
  t.callbacks.add(e);
}
__name(addDestroyCallback, "addDestroyCallback");
