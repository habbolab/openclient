var XMLPropertyArrayParser = class extends XMLVariableParser {
  static {
    __name(this, "XMLPropertyArrayParser");
  }
  static parse(source) {
    let habboMap = new HabboMap();
    let types = [];
    let properties = [];
    let variableCount = XMLVariableParser.parseVariableList(source, habboMap, types);
    for (let i = 0; i < variableCount; i++)
      properties.push(
        new PropertyStruct(String(habboMap.getKey(i) ?? ""), habboMap.getWithIndex(i), String(types[i] ?? ""), true),
      );
    return properties;
  }
};
