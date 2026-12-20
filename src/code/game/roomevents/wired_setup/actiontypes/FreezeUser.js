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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let effectOptions = [];
    for (let i = 0; i <= 4; i += 1) effectOptions.push(new ExpandableDropdownOption(i, this.l(`freeze.effect.${i}`)));
    this._effectDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.freeze.effect_selection}", effectOptions),
    );
    this._cancelCheckbox = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("freeze.cancel_on_teleport"), 0),
    ]);
    let simpleListView = presetManager.createSimpleListView(true, [this._effectDropdown, this._cancelCheckbox]);
    let section = presetManager.createSection("${wiredfurni.params.freeze.effect_selection}", simpleListView);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._effectDropdown.selectedId = triggerable.intParams[0] ?? 0;
    this._cancelCheckbox.get(0).selected = triggerable.getBoolean(1);
  }
  readIntParamsFromForm() {
    return [this._effectDropdown.selectedId, this._cancelCheckbox.get(0).selected ? 1 : 0];
  }
};
