function checkChildrenDidChange(i, e) {
  let children = i.children;
  for (let i = 0; i < children.length; i++) {
    let a = children[i];
    let uid = a.uid;
    let o = ((a._didViewChangeTick & 65535) << 16) | (a._didContainerChangeTick & 65535);
    let index = e.index;
    if (e.data[index] !== uid || e.data[index + 1] !== o) {
      e.data[e.index] = uid;
      e.data[e.index + 1] = o;
      e.didChange = true;
    }
    e.index = index + 2;
    if (a.children.length) {
      checkChildrenDidChange(a, e);
    }
  }
  return e.didChange;
}
var initCheckChildrenDidChange = __esm(() => {
  "use strict";

  __name(checkChildrenDidChange, "checkChildrenDidChange");
});
