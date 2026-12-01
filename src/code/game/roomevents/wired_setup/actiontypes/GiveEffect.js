var GiveEffect = class extends DefaultActionType {
  static {
    __name(this, "GiveEffect");
  }
  _effectId = null;
  _priority = null;
  _type = null;
  get code() {
    return ActionTypeCodes.GIVE_EFFECT;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._effectId = e.createNumberInput(new NumberInputParam(13, 0, 1e4));
    this._priority = e.createNumberInput(new NumberInputParam(2, 0, 2));
    this._type = e.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.give_effect.type.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.give_effect.type.1}"),
      ],
      null,
      2,
    );
    r.addElements(
      e.createSection("${wiredfurni.params.give_effect.id}", this._effectId),
      e.createSection("${wiredfurni.params.give_effect.priority}", this._priority),
      e.createSection("${wiredfurni.params.give_effect.type}", this._type),
    );
  }
  onEditStart(e) {
    this._effectId.value = e.getInt(0);
    this._priority.value = e.getInt(1);
    this._type.selected = e.getBoolean(2) ? 1 : 0;
  }
  readIntParamsFromForm() {
    return [this._effectId.value, this._priority.value, this._type.selected];
  }
};
