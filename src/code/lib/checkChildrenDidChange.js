function checkChildrenDidChange(i, e) {
  let t = i.children;
  for (let r = 0; r < t.length; r++) {
    let a = t[r];
    let s = a.uid;
    let o = ((a._didViewChangeTick & 65535) << 16) | (a._didContainerChangeTick & 65535);
    let d = e.index;
    if (e.data[d] !== s || e.data[d + 1] !== o) {
      e.data[e.index] = s;
      e.data[e.index + 1] = o;
      e.didChange = true;
    }
    e.index = d + 2;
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
