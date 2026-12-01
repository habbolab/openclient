function clearList(i, e) {
  if (!e) {
    e = 0;
  }
  for (let t = e; t < i.length && i[t]; t++) i[t] = null;
}
var initClearList = __esm(() => {
  "use strict";

  __name(clearList, "clearList");
});
