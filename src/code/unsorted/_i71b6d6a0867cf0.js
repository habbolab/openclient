var _i71b6d6a0867cf0 = class extends DefaultActionType {
  static {
    __name(this, "_i71b6d6a0867cf0");
  }
  _targetUsers = false;
  get code() {
    return ActionTypeCodes._rb019e378015bec;
  }
  onEditStart(e) {
    this._targetUsers = e.getBoolean(0);
  }
  readIntParamsFromForm() {
    return [Number(this._targetUsers)];
  }
  mergedSelections() {
    return [
      [0, 1],
      [-1, 0],
    ];
  }
  mergedSelectionTitle(e) {
    return e === 0 ? "wiredfurni.params.cinematic.subject" : "wiredfurni.params.cinematic.viewers";
  }
  mergedSourceOptions(e) {
    return e === 0 ? super.mergedSourceOptions(e) : [WiredInputSourcePicker.USER_SOURCE];
  }
  hasCustomTypePicker(e) {
    return e === 1;
  }
  setMergedType(e, t) {
    if (e === 0) {
      this._targetUsers = t === WiredInputSourcePicker.USER_SOURCE;
    }
  }
  getMergedType(e) {
    return e === 1 || this._targetUsers ? WiredInputSourcePicker.USER_SOURCE : WiredInputSourcePicker.FURNI_SOURCE;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
