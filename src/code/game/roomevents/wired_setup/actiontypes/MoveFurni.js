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
  buildInputs(e, t, r) {
    let a = new RadioButtonParam(0, this.l("movefurni.0"), null, null, true);
    let s = new RadioButtonParam(4, "");
    s.iconAssetName = "move_0";
    let o = new RadioButtonParam(8, "");
    o.iconAssetName = "move_1";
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
    this._moveGroup = e.createRadioGroup([a, s, o, d, c, f, l, b, _, u, p, m], null, 4);
    this._moveGroup.selected = 0;
    let v = new RadioButtonParam(0, this.l("rotatefurni.0"));
    let w = new RadioButtonParam(1, this.l("rotatefurni.1"));
    w.iconAssetName = "rotate_cw";
    let I = new RadioButtonParam(2, this.l("rotatefurni.2"));
    I.iconAssetName = "rotate_ccw";
    let C = new RadioButtonParam(3, this.l("rotatefurni.3"));
    this._rotateGroup = e.createRadioGroup([v, w, I, C]);
    this._rotateGroup.selected = 0;
    r.addElements(
      e.createSection(this.l("movefurni"), this._moveGroup),
      e.createSection(this.l("rotatefurni"), this._rotateGroup),
    );
  }
  onEditStart(e) {
    this._moveGroup.selected = e.intParams[0] ?? 0;
    this._rotateGroup.selected = e.intParams[1] ?? 0;
  }
  readIntParamsFromForm() {
    return [this._moveGroup.selected, this._rotateGroup.selected];
  }
};
