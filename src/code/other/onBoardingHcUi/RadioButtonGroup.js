var RadioButtonGroup = class {
  constructor(e) {
    this._selectedAction = e;
  }
  static {
    __name(this, "RadioButtonGroup");
  }
  buttons = [];
  get selected() {
    for (let e of this.buttons) if (e.selected) return e;
    return null;
  }
  performSelectedAction() {
    this._selectedAction?.();
  }
};
