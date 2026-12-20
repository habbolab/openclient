var AvatarWalksOnFurni = class extends DefaultTriggerConf {
  static {
    __name(this, "AvatarWalksOnFurni");
  }
  _rf38a69da3ad9c4;
  get code() {
    return TriggerConfCodes.AVATAR_WALKS_ON_FURNI;
  }
  get inputMode() {
    return DefaultTriggerConf.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._rf38a69da3ad9c4 = presetManager.createCheckboxGroup([new CheckboxOptionParam(this.l("walk_on.each_step"))]);
    wiredUIBuilder.addElements(presetManager.createSection(this.l("select_options"), this._rf38a69da3ad9c4));
  }
  onEditStart(event) {
    this._rf38a69da3ad9c4.get(0).selected = event.getBoolean(0);
  }
  readIntParamsFromForm() {
    return [this._rf38a69da3ad9c4.get(0).selected ? 1 : 0];
  }
};
