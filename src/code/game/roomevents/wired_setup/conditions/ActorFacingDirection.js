var ActorFacingDirection = class extends DefaultConditionType {
  static {
    __name(this, "ActorFacingDirection");
  }
  _directions = null;
  get code() {
    return ConditionCodes.USER_DIRECTION;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let checkboxOptions = [];
    for (let i = 0; i < 8; i += 1) {
      let checkboxOptionParam = new CheckboxOptionParam("");
      checkboxOptionParam.iconAssetName = `move_${i}`;
      checkboxOptions.push(checkboxOptionParam);
    }
    this._directions = presetManager.createCheckboxGroup(checkboxOptions, null, 4);
    wiredUIBuilder.addElements(presetManager.createSection(this.l("direction_selection"), this._directions));
  }
  onEditStart(triggerable) {
    let directionMask = triggerable.intParams[0];
    for (let i = 0; i < 8; i += 1) this._directions.get(i).selected = (directionMask & (1 << i)) > 0;
  }
  readIntParamsFromForm() {
    let directionMask = 0;
    for (let i = 0; i < this._directions.numCheckboxes; i += 1)
      if (this._directions.get(i).selected) {
        directionMask |= 1 << i;
      }
    return [directionMask];
  }
};
