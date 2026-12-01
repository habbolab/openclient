function removeItems(i, e, t) {
  let r = i.length;
  let a;
  if (e >= r || t === 0) return;
  t = e + t > r ? r - e : t;
  let s = r - t;
  for (a = e; a < s; ++a) i[a] = i[a + t];
  i.length = s;
}
var initRemoveItems = __esm(() => {
  "use strict";

  __name(removeItems, "removeItems");
});
