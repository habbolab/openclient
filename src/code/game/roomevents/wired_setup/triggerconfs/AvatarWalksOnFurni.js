var AvatarWalksOnFurni = class extends DefaultTriggerConf {
  static {
    __name(this, "AvatarWalksOnFurni");
  }
  _eachStepCheckbox;
  get code() {
    return TriggerConfCodes.AVATAR_WALKS_ON_FURNI;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._eachStepCheckbox = presetManager.createCheckboxGroup([new CheckboxOptionParam(this.l("walk_on.each_step"))]);
    wiredUIBuilder.addElements(presetManager.createSection(this.l("select_options"), this._eachStepCheckbox));
  }
  onEditStart(event) {
    this._eachStepCheckbox.get(0).selected = event.getBoolean(0);
  }
  readIntParamsFromForm() {
    return [this._eachStepCheckbox.get(0).selected ? 1 : 0];
  }
};
