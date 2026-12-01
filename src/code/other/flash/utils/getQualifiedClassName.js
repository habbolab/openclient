var runtimeStartTime = Date.now();
var definitionsByName = new globalThis.Map();
function getQualifiedClassName(i) {
  if (typeof i == "string") return i;
  if (typeof i == "function") return i.name;
  if (i != null && typeof i == "object") {
    let e = i.constructor;
    if (e?.name) return e.name;
  }
  return typeof i;
}
__name(getQualifiedClassName, "getQualifiedClassName");
