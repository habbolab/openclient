var MoveFurni = class extends DefaultActionType {
  static {
    __name(this, "MoveFurni");
  }
  _moveGroup = null;
  _rotateGroup = null;
  get code() {
    return ActionTypeCodes.MOVE_FURNI;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let radioButtonParam = new RadioButtonParam(0, this.l("movefurni.0"), null, null, true);
    let radioButtonParam2 = new RadioButtonParam(4, "");
    radioButtonParam2.iconAssetName = "move_0";
    let radioButtonParam3 = new RadioButtonParam(8, "");
    radioButtonParam3.iconAssetName = "move_1";
    let d = new RadioButtonParam(5, "");
    d.iconAssetName = "move_2";
    let c = new RadioButtonParam(9, "");
    c.iconAssetName = "move_3";
    let f = new RadioButtonParam(6, "");
    f.iconAssetName = "move_4";
    let l = new RadioButtonParam(10, "");
    l.iconAssetName = "move_5";
    let b = new RadioButtonParam(7, "");
    b.iconAssetName = "move_6";
    let _ = new RadioButtonParam(11, "");
    _.iconAssetName = "move_7";
    let u = new RadioButtonParam(2, "");
    u.iconAssetName = "move_diag";
    let p = new RadioButtonParam(3, "");
    p.iconAssetName = "move_vrt";
    let m = new RadioButtonParam(1, "");
    m.iconAssetName = "move_rnd";
    this._moveGroup = presetManager.createRadioGroup(
      [radioButtonParam, radioButtonParam2, radioButtonParam3, d, c, f, l, b, _, u, p, m],
      null,
      4,
    );
    this._moveGroup.selected = 0;
    let v = new RadioButtonParam(0, this.l("rotatefurni.0"));
    let w = new RadioButtonParam(1, this.l("rotatefurni.1"));
    w.iconAssetName = "rotate_cw";
    let I = new RadioButtonParam(2, this.l("rotatefurni.2"));
    I.iconAssetName = "rotate_ccw";
    let C = new RadioButtonParam(3, this.l("rotatefurni.3"));
    this._rotateGroup = presetManager.createRadioGroup([v, w, I, C]);
    this._rotateGroup.selected = 0;
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("movefurni"), this._moveGroup),
      presetManager.createSection(this.l("rotatefurni"), this._rotateGroup),
    );
  }
  onEditStart(triggerable) {
    this._moveGroup.selected = triggerable.intParams[0] ?? 0;
    this._rotateGroup.selected = triggerable.intParams[1] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._moveGroup.selected, this._rotateGroup.selected];
  }
};
