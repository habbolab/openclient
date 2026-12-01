var XMLPropertyArrayParser = class extends XMLVariableParser {
  static {
    __name(this, "XMLPropertyArrayParser");
  }
  static parse(e) {
    let t = new HabboMap();
    let r = [];
    let a = [];
    let s = XMLVariableParser.parseVariableList(e, t, r);
    for (let o = 0; o < s; o++)
      a.push(new PropertyStruct(String(t.getKey(o) ?? ""), t.getWithIndex(o), String(r[o] ?? ""), true));
    return a;
  }
};
