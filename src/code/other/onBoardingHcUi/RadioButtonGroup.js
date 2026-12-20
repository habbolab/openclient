var RadioButtonGroup = class {
  constructor(selectedAction) {
    this._selectedAction = selectedAction;
  }
  static {
    __name(this, "RadioButtonGroup");
  }
  buttons = [];
  get selected() {
    for (let button of this.buttons) if (button.selected) return button;
    return null;
  }
  performSelectedAction() {
    this._selectedAction?.();
  }
};
