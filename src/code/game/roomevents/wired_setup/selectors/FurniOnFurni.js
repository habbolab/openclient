var FurniOnFurni = class extends DefaultSelectorType {
  static {
    __name(this, "FurniOnFurni");
  }
  previewBubbleWidth = null;
  get code() {
    return SelectorCodes.FURNI_ON_FURNI;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this.previewBubbleWidth = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("onfurni.0")),
      new RadioButtonParam(1, this.l("onfurni.1")),
      new RadioButtonParam(2, this.l("onfurni.2")),
      new RadioButtonParam(3, this.l("onfurni.3")),
    ]);
    this.previewBubbleWidth.selected = 0;
    let section = presetManager.createSection(this.l("selection_type"), this.previewBubbleWidth);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this.previewBubbleWidth.selected = triggerable.intParams[0];
  }
  readIntParamsFromForm() {
    return [this.previewBubbleWidth.selected];
  }
};
