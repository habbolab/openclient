function assignWithIgnore(i, e, t = {}) {
  for (let r in e)
    if (!t[r] && e[r] !== void 0) {
      i[r] = e[r];
    }
}
var initAssignWithIgnore = __esm(() => {
  "use strict";

  __name(assignWithIgnore, "assignWithIgnore");
});
