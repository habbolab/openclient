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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._effectId = presetManager.createNumberInput(new NumberInputParam(13, 0, 1e4));
    this._priority = presetManager.createNumberInput(new NumberInputParam(1, 0, 2));
    this._type = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.give_effect.type.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.give_effect.type.1}"),
      ],
      null,
      2,
    );
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.give_effect.id}", this._effectId),
      presetManager.createSection("${wiredfurni.params.give_effect.priority}", this._priority),
      presetManager.createSection("${wiredfurni.params.give_effect.type}", this._type),
    );
  }
  onEditStart(triggerable) {
    this._effectId.value = triggerable.getInt(0);
    this._priority.value = triggerable.getInt(1);
    this._type.selected = triggerable.getBoolean(2) ? 1 : 0;
  }
  readIntParamsFromForm() {
    return [this._effectId.value, this._priority.value, this._type.selected];
  }
};
