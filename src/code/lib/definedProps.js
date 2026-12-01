function definedProps(i) {
  let e = {};
  for (let t in i)
    if (i[t] !== void 0) {
      e[t] = i[t];
    }
  return e;
}
var initDefinedProps = __esm(() => {
  "use strict";

  __name(definedProps, "definedProps");
});
