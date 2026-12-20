function checkChildrenDidChange(container, cache) {
  let children = container.children;
  for (let i = 0; i < children.length; i++) {
    let child = children[i];
    let uid = child.uid;
    let changeTick = ((child._didViewChangeTick & 65535) << 16) | (child._didContainerChangeTick & 65535);
    let index = cache.index;
    if (cache.data[index] !== uid || cache.data[index + 1] !== changeTick) {
      cache.data[cache.index] = uid;
      cache.data[cache.index + 1] = changeTick;
      cache.didChange = true;
    }
    cache.index = index + 2;
    if (child.children.length) {
      checkChildrenDidChange(child, cache);
    }
  }
  return cache.didChange;
}
var initCheckChildrenDidChange = __esm(() => {
  "use strict";

  __name(checkChildrenDidChange, "checkChildrenDidChange");
});
