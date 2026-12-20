function getDefinitionByName(name) {
  return definitionsByName.get(name) ?? globalThis[name];
}
__name(getDefinitionByName, "getDefinitionByName");
