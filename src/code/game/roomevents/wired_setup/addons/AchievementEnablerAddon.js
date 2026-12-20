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
  onEditStart(triggerable) {
    this._achievementsTextArea.text = triggerable.stringParam;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._achievementsTextArea = presetManager.createTextArea(
      new TextAreaParam(60, -1, -1, 100, 2e3, "", "${wiredfurni.params.achievement_enabler.placeholder}"),
    );
    let section = presetManager.createSection("${wiredfurni.params.achievement_enabler}", this._achievementsTextArea);
    wiredUIBuilder.addElements(section);
  }
};
