var RadioButtonGroup = class {
  constructor(selectedAction) {
    this._selectedAction = selectedAction;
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
