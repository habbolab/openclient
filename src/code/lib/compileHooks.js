function compileHooks(source) {
  let hooks = {};
  (source.match(findHooksRx)?.map((hook) => hook.replace(/[{()}]/g, "")) ?? []).forEach((hook) => {
    hooks[hook] = [];
  });
  return hooks;
}
var findHooksRx;
var initCompileHooks = __esm(() => {
  "use strict";

  findHooksRx = /\{\{(.*?)\}\}/g;
  __name(compileHooks, "compileHooks");
});
