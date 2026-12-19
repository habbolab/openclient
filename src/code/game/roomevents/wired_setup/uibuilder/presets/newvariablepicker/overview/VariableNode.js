var VariableNode = class {
  constructor(e, t) {
    this._variable = e;
    this._name = t;
  }
  static {
    __name(this, "VariableNode");
  }
  _children = new HabboMap();
  get name() {
    return this._name;
  }
  set variable(e) {
    this._variable = e;
  }
  get variable() {
    return this._variable;
  }
  get children() {
    return this._children.getValues();
  }
  get childrenCount() {
    return this._children.length;
  }
  getChildNodeByName(e) {
    return this._children.getValue(e) ?? null;
  }
  addChildNode(e) {
    this._children.add(e.name, e);
  }
  flatten(e = false) {
    if (this._children.length === 1 && this._variable == null) {
      let r = this._children.getValues()[0];
      if (r.flatten()) {
        this._variable = r.variable;
        this._children = new HabboMap();
      }
    }
    let t = this._variable != null && this._children.length === 0;
    if (e && t) {
      this._name = this._variable.variableName;
    }
    return t;
  }
  canBeSelected(e) {
    return !(this._variable == null || (e.variableFilter != null && !e.variableFilter(this._variable)));
  }
  isDisabled(e) {
    if (this.canBeSelected(e)) return false;
    for (let t of this._children.getValues()) if (!t.isDisabled(e)) return false;
    return true;
  }
};
