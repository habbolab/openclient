var FurniNamePlaceholderAddon = class extends DefaultAddonType {
  static {
    __name(this, "FurniNamePlaceholderAddon");
  }
  _placeholderNameSection = null;
  _placeholderTypeSection = null;
  get code() {
    return AddonCodes.FURNI_NAME_PLACEHOLDER;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._placeholderNameSection = presetManager.createPlaceholderNameSection(this.l("texts.placeholder_name"), "$");
    this._placeholderTypeSection = presetManager.createPlaceholderTypeSection("furni");
    wiredUIBuilder.addElements(this._placeholderNameSection, this._placeholderTypeSection);
  }
  onEditStart(triggerable) {
    let t = triggerable.stringParam.split("	");
    let boolean = triggerable.getBoolean(0);
    let a = t[0] ?? "";
    let s = t.length > 1 ? t[1] : "";
    this._placeholderNameSection.placeholderName = a;
    this._placeholderTypeSection.isShowMultiple = boolean;
    this._placeholderTypeSection.delimiter = s;
  }
  readIntParamsFromForm() {
    return [this._placeholderTypeSection.isShowMultiple ? 1 : 0];
  }
  readStringParamFromForm() {
    return this._placeholderTypeSection.isShowMultiple
      ? this._placeholderNameSection.placeholderName + "	" + this._placeholderTypeSection.delimiter
      : this._placeholderNameSection.placeholderName;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
