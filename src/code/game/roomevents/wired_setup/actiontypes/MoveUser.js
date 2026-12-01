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
  buildInputs(e, t, r) {
    let s = [new RadioButtonParam(-1, this.l("movefurni.0"), null, null, true)];
    for (let l = 0; l < 8; l += 1) {
      let b = new RadioButtonParam(l, "");
      b.iconAssetName = `move_${l}`;
      s.push(b);
    }
    this._moveGroup = e.createRadioGroup(s, null, 4);
    this._moveGroup.selected = -1;
    let d = [new RadioButtonParam(-1, this.l("rotatefurni.0"), null, null, true)];
    for (let l = 0; l < 8; l += 1) {
      let b = new RadioButtonParam(l, "");
      b.iconAssetName = `move_${l}`;
      d.push(b);
    }
    let c = new RadioButtonParam(9, "");
    c.iconAssetName = "rotate_cw";
    d.push(c);
    let f = new RadioButtonParam(10, "");
    f.iconAssetName = "rotate_ccw";
    d.push(f);
    this._rotateGroup = e.createRadioGroup(d, null, 4);
    this._rotateGroup.selected = -1;
    r.addElements(
      e.createSection(this.l("moveuser"), this._moveGroup),
      e.createSection(this.l("rotateuser"), this._rotateGroup),
    );
  }
  onEditStart(e) {
    this._moveGroup.selected = e.intParams[0] ?? -1;
    this._rotateGroup.selected = e.intParams[1] ?? -1;
  }
  readIntParamsFromForm() {
    return [this._moveGroup.selected, this._rotateGroup.selected];
  }
};
