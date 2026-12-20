function assignWithIgnore(target, source, ignored = {}) {
  for (let key in source)
    if (!ignored[key] && source[key] !== void 0) {
      target[key] = source[key];
    }
}
var initAssignWithIgnore = __esm(() => {
  "use strict";

  __name(assignWithIgnore, "assignWithIgnore");
});
