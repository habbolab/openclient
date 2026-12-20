var ActorIsWearingBadge = class extends DefaultConditionType {
  static {
    __name(this, "ActorIsWearingBadge");
  }
  _badgeCodeInput = null;
  get code() {
    return ConditionCodes.ACTOR_IS_WEARING_BADGE;
  }
  get negativeCode() {
    return ConditionCodes.NOT_ACTOR_IS_WEARING_BADGE;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._badgeCodeInput = presetManager.createTextInput(
      new TextInputParam("", 1e3, null, -1, null, true, this.loc("wiredfurni.tooltip.badgecode")),
    );
    wiredUIBuilder.addElements(presetManager.createSection(this.l("badgecode"), this._badgeCodeInput));
  }
  readStringParamFromForm() {
    return this._badgeCodeInput.text;
  }
  onEditStart(triggerable) {
    this._badgeCodeInput.text = triggerable.stringParam;
  }
};
