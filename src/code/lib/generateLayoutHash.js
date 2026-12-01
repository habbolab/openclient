function generateLayoutHash({ groups: i }) {
  let e = [];
  for (let t = 0; t < i.length; t++) {
    let r = i[t];
    if (!e[r.group]) {
      e[r.group] = {};
    }
    e[r.group][r.name] = r.binding;
  }
  return e;
}
var initGenerateLayoutHash = __esm(() => {
  "use strict";

  __name(generateLayoutHash, "generateLayoutHash");
});
