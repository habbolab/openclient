function compileHooks(i) {
  let e = {};
  (i.match(findHooksRx)?.map((r) => r.replace(/[{()}]/g, "")) ?? []).forEach((r) => {
    e[r] = [];
  });
  return e;
}
var findHooksRx;
var initCompileHooks = __esm(() => {
  "use strict";

  findHooksRx = /\{\{(.*?)\}\}/g;
  __name(compileHooks, "compileHooks");
});
