var VariableNode = class {
  constructor(variable, name) {
    this._variable = variable;
    this._name = name;
  }
  static {
    __name(this, "VariableNode");
  }
  _children = new HabboMap();
  get name() {
    return this._name;
  }
  set variable(variable) {
    this._variable = variable;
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
  addChildNode(variableNode) {
    this._children.add(variableNode.name, variableNode);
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
  canBeSelected(newVariablePicker) {
    return !(
      this._variable == null ||
      (newVariablePicker.variableFilter != null && !newVariablePicker.variableFilter(this._variable))
    );
  }
  isDisabled(newVariablePicker) {
    if (this.canBeSelected(newVariablePicker)) return false;
    for (let t of this._children.getValues()) if (!t.isDisabled(newVariablePicker)) return false;
    return true;
  }
};
