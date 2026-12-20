var CancelTransaction = class extends DefaultActionType {
  static {
    __name(this, "CancelTransaction");
  }
  _matchCriteriaGroup = null;
  get code() {
    return ActionTypeCodes.CANCEL_TRANSACTION;
  }
  readIntParamsFromForm() {
    return [this._matchCriteriaGroup.selected];
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  onEditStart(triggerable) {
    this._matchCriteriaGroup.selected = triggerable.intParams[0] ?? 0;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.cancel_transaction.usage_info}");
    this._matchCriteriaGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.cancel_transaction.match_criteria.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.cancel_transaction.match_criteria.1}"),
      ],
      this.onChangeCancelMode,
    );
    let section = presetManager.createSection(
      "${wiredfurni.params.cancel_transaction.match_criteria}",
      this._matchCriteriaGroup,
    );
    wiredUIBuilder.addElements(usageInfoSection, section);
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.FURNI_SOURCE && selectionIndex === 0
      ? this._matchCriteriaGroup.selected === 1
      : false;
  }
  onChangeCancelMode = __name((cancelMode) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
  }, "onChangeCancelMode");
};
