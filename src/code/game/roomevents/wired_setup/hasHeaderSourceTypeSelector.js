function hasHeaderSourceTypeSelector(value) {
  return (
    typeof value == "object" &&
    value != null &&
    "getHeaderSourceTypeSelectorParam" in value &&
    typeof value.getHeaderSourceTypeSelectorParam == "function" &&
    "headerSourceType" in value
  );
}
__name(hasHeaderSourceTypeSelector, "hasHeaderSourceTypeSelector");
function isVariableElement(value) {
  if (value == null) return false;
  let variableElement = value;
  return typeof variableElement.initialVariableName == "string" && typeof variableElement.variableType == "function";
}
__name(isVariableElement, "isVariableElement");
