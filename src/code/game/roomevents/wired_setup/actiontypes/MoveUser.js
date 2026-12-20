var MoveUser = class extends DefaultActionType {
  static {
    __name(this, "MoveUser");
  }
  _moveGroup = null;
  _rotateGroup = null;
  get code() {
    return ActionTypeCodes.MOVE_USER;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let s = [new RadioButtonParam(-1, this.l("movefurni.0"), null, null, true)];
    for (let i = 0; i < 8; i += 1) {
      let radioButtonParam = new RadioButtonParam(i, "");
      radioButtonParam.iconAssetName = `move_${i}`;
      s.push(radioButtonParam);
    }
    this._moveGroup = presetManager.createRadioGroup(s, null, 4);
    this._moveGroup.selected = -1;
    let d = [new RadioButtonParam(-1, this.l("rotatefurni.0"), null, null, true)];
    for (let i = 0; i < 8; i += 1) {
      let radioButtonParam = new RadioButtonParam(i, "");
      radioButtonParam.iconAssetName = `move_${i}`;
      d.push(radioButtonParam);
    }
    let radioButtonParam = new RadioButtonParam(9, "");
    radioButtonParam.iconAssetName = "rotate_cw";
    d.push(radioButtonParam);
    let radioButtonParam2 = new RadioButtonParam(10, "");
    radioButtonParam2.iconAssetName = "rotate_ccw";
    d.push(radioButtonParam2);
    this._rotateGroup = presetManager.createRadioGroup(d, null, 4);
    this._rotateGroup.selected = -1;
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("moveuser"), this._moveGroup),
      presetManager.createSection(this.l("rotateuser"), this._rotateGroup),
    );
  }
  onEditStart(triggerable) {
    this._moveGroup.selected = triggerable.intParams[0] ?? -1;
    this._rotateGroup.selected = triggerable.intParams[1] ?? -1;
  }
  readIntParamsFromForm() {
    return [this._moveGroup.selected, this._rotateGroup.selected];
  }
};
