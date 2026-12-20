var GiveItemsFromChest = class extends AbstractGiveFromChest {
  static {
    __name(this, "GiveItemsFromChest");
  }
  _iterationModeSection = null;
  _iterationModeRadioGroup = null;
  get code() {
    return ActionTypeCodes.GIVE_FURNI_FROM_CHEST;
  }
  readIntParamsFromForm() {
    let intParams = super.readIntParamsFromForm();
    intParams.push(this._iterationModeRadioGroup.selected);
    return intParams;
  }
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let iterationMode = triggerable.intParams[5] ?? 0;
    this._iterationModeRadioGroup.selected = iterationMode;
    this._iterationModeSection.disabled = this.rewardingMode === AbstractGiveFromChest.MODE_ALL;
  }
  onModeChange = __name((mode) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
    this._iterationModeSection.disabled = mode === AbstractGiveFromChest.MODE_ALL;
  }, "onModeChange");
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let iterationOptions = [
      new RadioButtonParam(0, this.l("chest_iteration_type.0")),
      new RadioButtonParam(1, this.l("chest_iteration_type.1")),
      new RadioButtonParam(2, this.l("chest_iteration_type.2")),
    ];
    this._iterationModeRadioGroup = presetManager.createRadioGroup(iterationOptions);
    this._iterationModeSection = presetManager.createSection(
      this.l("chest_iteration_type"),
      this._iterationModeRadioGroup,
      SectionParam.COLLAPSED,
    );
    super.buildInputs(presetManager, wiredStyle, wiredUIBuilder);
  }
  finalizeBuilding(wiredUIBuilder) {
    super.finalizeBuilding(wiredUIBuilder);
    wiredUIBuilder.addElements(this._iterationModeSection);
  }
};
