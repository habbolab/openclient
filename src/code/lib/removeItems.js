function removeItems(i, e, t) {
  let length = i.length;
  let a;
  if (e >= length || t === 0) return;
  t = e + t > length ? length - e : t;
  let s = length - t;
  for (a = e; a < s; ++a) i[a] = i[a + t];
  i.length = s;
}
var initRemoveItems = __esm(() => {
  "use strict";

  __name(removeItems, "removeItems");
});
