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
  buildInputs(e, t, r) {
    this._effectIdInput = e.createNumberInput(
      new NumberInputParam(0, -2147483648, 2147483647, 200, 0, false, false, this.loc("wiredfurni.tooltip.effectid")),
    );
    r.addElements(e.createSection(this.l("effectid"), this._effectIdInput));
  }
  readIntParamsFromForm() {
    return [this._effectIdInput.value];
  }
  onEditStart(e) {
    this._effectIdInput.value = e.intParams[0];
  }
};
