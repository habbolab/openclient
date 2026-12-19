var _ib651356c3211cd = class extends DefaultActionType {
  static {
    __name(this, "_ib651356c3211cd");
  }
  _warningTextPreset;
  _colors;
  get code() {
    return ActionTypeCodes._rba23ac9fcc6d16;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get allowDelaying() {
    return false;
  }
  buildInputs(e, t, r) {
    this._warningTextPreset = e.createUsageWarningSection("${wiredfurni.params.speech_visibility.warning}");
    this._colors = e.createColorPalette(_i947e15162a5dd3.palette);
    r.addElements(
      this._warningTextPreset,
      e.createUsageInfoSection("${wiredfurni.params.speech_visibility.usage_info}"),
      e.createSection("${wiredfurni.params.speech_visibility.indicator_color}", this._colors),
    );
  }
  onEditStart(e) {
    this._warningTextPreset.visible =
      e.wiredContext._globalVariableInfo == null || !e.wiredContext._globalVariableInfo._r1c3cdef5952a59;
    this._colors.color = _i947e15162a5dd3.color(e.getInt(0));
  }
  readIntParamsFromForm() {
    return [_i947e15162a5dd3.id(this._colors.color)];
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.speech_visibility.audience";
  }
  advancedAlwaysVisible() {
    return true;
  }
};
