var XMLPropertyArrayParser = class extends XMLVariableParser {
  static {
    __name(this, "XMLPropertyArrayParser");
  }
  static parse(e) {
    let habboMap = new HabboMap();
    let r = [];
    let a = [];
    let s = XMLVariableParser.parseVariableList(e, habboMap, r);
    for (let i = 0; i < s; i++)
      a.push(new PropertyStruct(String(habboMap.getKey(i) ?? ""), habboMap.getWithIndex(i), String(r[i] ?? ""), true));
    return a;
  }
};
