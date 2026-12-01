function injectBits(i, e) {
  let t = i;
  for (let r in e) {
    let a = e[r];
    if (
      a.join(`
`).length
    ) {
      t = t.replace(
        `{{${r}}}`,
        `//-----${r} START-----//
${a.join(`
`)}
//----${r} FINISH----//`,
      );
    } else {
      t = t.replace(`{{${r}}}`, "");
    }
  }
  return t;
}
var initInjectBits = __esm(() => {
  "use strict";

  __name(injectBits, "injectBits");
});
