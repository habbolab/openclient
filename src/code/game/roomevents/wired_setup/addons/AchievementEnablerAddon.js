var AchievementEnablerAddon = class extends DefaultAddonType {
  static {
    __name(this, "AchievementEnablerAddon");
  }
  _achievementsTextArea = null;
  get code() {
    return AddonCodes.ACHIEVEMENT_ENABLER;
  }
  readStringParamFromForm() {
    return this._achievementsTextArea.text;
  }
  onEditStart(e) {
    this._achievementsTextArea.text = e.stringParam;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._achievementsTextArea = e.createTextArea(
      new TextAreaParam(60, -1, -1, 100, 2e3, "", "${wiredfurni.params.achievement_enabler.placeholder}"),
    );
    let a = e.createSection("${wiredfurni.params.achievement_enabler}", this._achievementsTextArea);
    r.addElements(a);
  }
};
