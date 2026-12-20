var runtimeStartTime = Date.now();
var definitionsByName = new globalThis.Map();
function getQualifiedClassName(value) {
  if (typeof value == "string") return value;
  if (typeof value == "function") return value.name;
  if (value != null && typeof value == "object") {
    let constructorFunction = value.constructor;
    if (constructorFunction?.name) return constructorFunction.name;
  }
  return typeof value;
}
__name(getQualifiedClassName, "getQualifiedClassName");
