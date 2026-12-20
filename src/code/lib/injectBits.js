function injectBits(source, bits) {
  let result = source;
  for (let name in bits) {
    let bitLines = bits[name];
    if (
      bitLines.join(`
`).length
    ) {
      result = result.replace(
        `{{${name}}}`,
        `//-----${name} START-----//
${bitLines.join(`
`)}
//----${name} FINISH----//`,
      );
    } else {
      result = result.replace(`{{${name}}}`, "");
    }
  }
  return result;
}
var initInjectBits = __esm(() => {
  "use strict";

  __name(injectBits, "injectBits");
});
