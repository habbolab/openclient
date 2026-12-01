function getDefinitionByName(i) {
  return definitionsByName.get(i) ?? globalThis[i];
}
__name(getDefinitionByName, "getDefinitionByName");
