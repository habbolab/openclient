var CinematicFollow = class extends DefaultActionType {
  static {
    __name(this, "CinematicFollow");
  }
  _targetUsers = false;
  get code() {
    return ActionTypeCodes._rb019e378015bec;
  }
  onEditStart(event) {
    this._targetUsers = event.getBoolean(0);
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
  mergedSelectionTitle(mergedIndex) {
    return mergedIndex === 0 ? "wiredfurni.params.cinematic.subject" : "wiredfurni.params.cinematic.viewers";
  }
  mergedSourceOptions(mergedIndex) {
    return mergedIndex === 0 ? super.mergedSourceOptions(mergedIndex) : [WiredInputSourcePicker.USER_SOURCE];
  }
  hasCustomTypePicker(mergedIndex) {
    return mergedIndex === 1;
  }
  setMergedType(mergedIndex, sourceType) {
    if (mergedIndex === 0) {
      this._targetUsers = sourceType === WiredInputSourcePicker.USER_SOURCE;
    }
  }
  getMergedType(mergedIndex) {
    return mergedIndex === 1 || this._targetUsers
      ? WiredInputSourcePicker.USER_SOURCE
      : WiredInputSourcePicker.FURNI_SOURCE;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  advancedAlwaysVisible() {
    return true;
  }
};
