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
    let e = super.readIntParamsFromForm();
    e.push(this._iterationModeRadioGroup.selected);
    return e;
  }
  onEditStart(e) {
    super.onEditStart(e);
    let t = e.intParams[5] ?? 0;
    this._iterationModeRadioGroup.selected = t;
    this._iterationModeSection.disabled = this.rewardingMode === AbstractGiveFromChest.MODE_ALL;
  }
  onModeChange = __name((e) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
    this._iterationModeSection.disabled = e === AbstractGiveFromChest.MODE_ALL;
  }, "onModeChange");
  buildInputs(e, t, r) {
    let a = [
      new RadioButtonParam(0, this.l("chest_iteration_type.0")),
      new RadioButtonParam(1, this.l("chest_iteration_type.1")),
      new RadioButtonParam(2, this.l("chest_iteration_type.2")),
    ];
    this._iterationModeRadioGroup = e.createRadioGroup(a);
    this._iterationModeSection = e.createSection(
      this.l("chest_iteration_type"),
      this._iterationModeRadioGroup,
      SectionParam.COLLAPSED,
    );
    super.buildInputs(e, t, r);
  }
  finalizeBuilding(e) {
    super.finalizeBuilding(e);
    e.addElements(this._iterationModeSection);
  }
};
