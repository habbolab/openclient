function addBits(i, e, t) {
  if (i)
    for (let r in i) {
      let a = r.toLocaleLowerCase();
      let s = e[a];
      if (s) {
        let o = i[r];
        if (r === "header") {
          o = o.replace(/@in\s+[^;]+;\s*/g, "").replace(/@out\s+[^;]+;\s*/g, "");
        }
        if (t) {
          s.push(`//----${t}----//`);
        }
        s.push(o);
      } else warn(`${r} placement hook does not exist in shader`);
    }
}
var initAddBits = __esm(() => {
  "use strict";

  initWarn();
  __name(addBits, "addBits");
});
