function addBits(hooks, targets, name) {
  if (hooks)
    for (let hookName in hooks) {
      let key = hookName.toLocaleLowerCase();
      let target = targets[key];
      if (target) {
        let code = hooks[hookName];
        if (hookName === "header") {
          code = code.replace(/@in\s+[^;]+;\s*/g, "").replace(/@out\s+[^;]+;\s*/g, "");
        }
        if (name) {
          target.push(`//----${name}----//`);
        }
        target.push(code);
      } else warn(`${hookName} placement hook does not exist in shader`);
    }
}
var initAddBits = __esm(() => {
  "use strict";

  initWarn();
  __name(addBits, "addBits");
});
