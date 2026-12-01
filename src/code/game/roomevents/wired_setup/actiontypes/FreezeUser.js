var FreezeUser = class extends DefaultActionType {
  static {
    __name(this, "FreezeUser");
  }
  _effectDropdown = null;
  _cancelCheckbox = null;
  get code() {
    return ActionTypeCodes.FREEZE_USER;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = [];
    for (let d = 0; d <= 4; d += 1) a.push(new ExpandableDropdownOption(d, this.l(`freeze.effect.${d}`)));
    this._effectDropdown = e.createDropdown(new DropdownParam("${wiredfurni.params.freeze.effect_selection}", a));
    this._cancelCheckbox = e.createCheckboxGroup([new CheckboxOptionParam(this.l("freeze.cancel_on_teleport"), 0)]);
    let s = e.createSimpleListView(true, [this._effectDropdown, this._cancelCheckbox]);
    let o = e.createSection("${wiredfurni.params.freeze.effect_selection}", s);
    r.addElements(o);
  }
  onEditStart(e) {
    this._effectDropdown.selectedId = e.intParams[0] ?? 0;
    this._cancelCheckbox.get(0).selected = e.getBoolean(1);
  }
  readIntParamsFromForm() {
    return [this._effectDropdown.selectedId, this._cancelCheckbox.get(0).selected ? 1 : 0];
  }
};
