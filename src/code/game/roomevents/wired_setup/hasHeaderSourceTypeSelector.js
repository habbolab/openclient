function hasHeaderSourceTypeSelector(i) {
  return (
    typeof i == "object" &&
    i != null &&
    "getHeaderSourceTypeSelectorParam" in i &&
    typeof i.getHeaderSourceTypeSelectorParam == "function" &&
    "headerSourceType" in i
  );
}
__name(hasHeaderSourceTypeSelector, "hasHeaderSourceTypeSelector");
function isVariableElement(i) {
  if (i == null) return false;
  let e = i;
  return typeof e.initialVariableName == "string" && typeof e.variableType == "function";
}
__name(isVariableElement, "isVariableElement");
