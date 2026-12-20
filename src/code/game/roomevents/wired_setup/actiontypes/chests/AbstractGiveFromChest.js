var AbstractGiveFromChest = class AbstractGiveFromChest extends DefaultActionType {
  static {
    __name(this, "AbstractGiveFromChest");
  }
  static MODE_AMOUNT = 0;
  static MODE_ALL = 1;
  _rewardingModeSection = null;
  _amountSection = null;
  _rewardPopupSection = null;
  _rewardingModeRadioGroup = null;
  _rewardText = null;
  _showByDefault = null;
  readIntParamsFromForm() {
    let e = [];
    e.push(this._rewardingModeRadioGroup.selected);
    e.push(this._amountSection.numberValue);
    e.push(this._amountSection.option);
    e.push(this._amountSection.target);
    e.push(this._showByDefault.get(0).selected ? 1 : 0);
    return e;
  }
  readVariableIdsFromForm() {
    return [this._amountSection.finalizeSelection];
  }
  readStringParamFromForm() {
    return this._rewardText.text;
  }
  onEditStart(triggerable) {
    let intParams = triggerable.intParams;
    let r = triggerable.variableIds[0] ?? WiredVariable.NO_VARIABLE_ID;
    let a = intParams[0] ?? 0;
    this._rewardingModeRadioGroup.selected = a;
    let s = intParams[1] ?? 0;
    let o = intParams[2] ?? 0;
    let d = intParams[3] ?? 0;
    if (a === AbstractGiveFromChest.MODE_AMOUNT) {
      if (o === 0) {
        r = WiredVariable.NO_VARIABLE_ID;
      } else {
        s = 1;
      }
    } else {
      r = WiredVariable.NO_VARIABLE_ID;
      s = 1;
    }
    this._amountSection.disabled = a === AbstractGiveFromChest.MODE_ALL;
    this._amountSection.init(triggerable.wiredContext.roomVariablesList, r, d, o, s);
    this._showByDefault.get(0).selected = triggerable.getBoolean(4);
    this._rewardText.text = triggerable.stringParam;
  }
  get rewardingMode() {
    return this._rewardingModeRadioGroup.selected;
  }
  onEditInitialized() {
    this._amountSection.onEditInitialized();
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE && e === 0 ? this._amountSection.disabled : false;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let a = [new RadioButtonParam(0, this.l("rewarding_mode.0")), new RadioButtonParam(1, this.l("rewarding_mode.1"))];
    this._rewardingModeRadioGroup = presetManager.createRadioGroup(a, this.onModeChange);
    this._rewardingModeSection = presetManager.createSection(this.l("rewarding_mode"), this._rewardingModeRadioGroup);
    this._amountSection = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      this.l("amount_to_give"),
      1,
      2147483647,
    );
    this._rewardText = presetManager.createTextArea(
      new TextAreaParam(45, -1, 3, -1, 200, "", "${wiredfurni.reward_contract.reward_popup.text.tooltip}"),
    );
    this._showByDefault = presetManager.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.reward_contract.reward_popup.show_by_default}"),
    ]);
    let simpleListView = presetManager.createSimpleListView(true, [this._rewardText, this._showByDefault]);
    this._rewardPopupSection = presetManager.createSection(
      "${wiredfurni.reward_contract.reward_popup}",
      simpleListView,
    );
    this.finalizeBuilding(wiredUIBuilder);
  }
  finalizeBuilding(wiredUIBuilder) {
    wiredUIBuilder.addElements(this._rewardingModeSection, this._amountSection, this._rewardPopupSection);
  }
  onModeChange = __name((e) => {
    this._amountSection.disabled = e === AbstractGiveFromChest.MODE_ALL;
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }, "onModeChange");
  mergedSelectionTitle(e) {
    return "wiredfurni.params.sources.merged.title.variables_reference";
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.chests";
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.sources.users.title.reward_user";
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  mergedSelections() {
    return [[1, 1]];
  }
  setMergedType(e, t) {
    this._amountSection.target = t;
  }
  getMergedType(e) {
    return this._amountSection.target;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
