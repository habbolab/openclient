var VariableTypes = class {
  static {
    __name(this, "VariableTypes");
  }
  _types = [];
  constructor() {
    this._types.push(new FurniVariable());
    this._types.push(new UserVariable());
    this._types.push(new GlobalVariable());
    this._types.push(new ContextVariable());
    this._types.push(new ReferenceVariable());
    this._types.push(new QuestVariable());
    this._types.push(new QuestChainVariable());
    this._types.push(new EchoVariable());
    this._types.push(new DailyTaskVariable());
    this._types.push(new PointerVariable());
  }
  getElementByCode(code) {
    for (let type of this._types) if (type.code === code) return type;
    return null;
  }
  getKey() {
    return "variable";
  }
  acceptTriggerable(triggerable) {
    return triggerable instanceof VariableDefinition;
  }
};
