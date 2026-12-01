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
  buildInputs(e, t, r) {
    this._badgeCodeInput = e.createTextInput(
      new TextInputParam("", 1e3, null, -1, null, true, this.loc("wiredfurni.tooltip.badgecode")),
    );
    r.addElements(e.createSection(this.l("badgecode"), this._badgeCodeInput));
  }
  readStringParamFromForm() {
    return this._badgeCodeInput.text;
  }
  onEditStart(e) {
    this._badgeCodeInput.text = e.stringParam;
  }
};
