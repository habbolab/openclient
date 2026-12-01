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
  onEditStart(e) {
    this._matchCriteriaGroup.selected = e.intParams[0] ?? 0;
  }
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.cancel_transaction.usage_info}");
    this._matchCriteriaGroup = e.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.cancel_transaction.match_criteria.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.cancel_transaction.match_criteria.1}"),
      ],
      this.onChangeCancelMode,
    );
    let s = e.createSection("${wiredfurni.params.cancel_transaction.match_criteria}", this._matchCriteriaGroup);
    r.addElements(a, s);
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.FURNI_SOURCE && e === 0 ? this._matchCriteriaGroup.selected === 1 : false;
  }
  onChangeCancelMode = __name((e) => {
    this.roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.FURNI_SOURCE, 0);
  }, "onChangeCancelMode");
};
