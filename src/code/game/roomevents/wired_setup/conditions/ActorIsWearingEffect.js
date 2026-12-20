var ActorIsWearingEffect = class extends DefaultConditionType {
  static {
    __name(this, "ActorIsWearingEffect");
  }
  _effectIdInput = null;
  get code() {
    return ConditionCodes.ACTOR_IS_WEARING_EFFECT;
  }
  get negativeCode() {
    return ConditionCodes.NOT_ACTOR_IS_WEARING_EFFECT;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._effectIdInput = presetManager.createNumberInput(
      new NumberInputParam(0, -2147483648, 2147483647, 200, 0, false, false, this.loc("wiredfurni.tooltip.effectid")),
    );
    wiredUIBuilder.addElements(presetManager.createSection(this.l("effectid"), this._effectIdInput));
  }
  readIntParamsFromForm() {
    return [this._effectIdInput.value];
  }
  onEditStart(triggerable) {
    this._effectIdInput.value = triggerable.intParams[0];
  }
};
