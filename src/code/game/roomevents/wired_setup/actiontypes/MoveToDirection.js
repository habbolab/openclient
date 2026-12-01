var MoveToDirection = class extends DefaultActionType {
  static {
    __name(this, "MoveToDirection");
  }
  _startDirectionGroup = null;
  _turnGroup = null;
  _blockOnCollide = null;
  get code() {
    return ActionTypeCodes.MOVE_TO_DIRECTION;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = [];
    for (let o = 0; o < 8; o += 1) {
      let d = new RadioButtonParam(o, "");
      d.iconAssetName = `move_${o}`;
      a.push(d);
    }
    this._startDirectionGroup = e.createRadioGroup(a, null, 4);
    this._startDirectionGroup.selected = 0;
    let s = [];
    for (let o = 0; o <= 6; o += 1) s.push(new RadioButtonParam(o, this.l(`turn.${o}`)));
    this._turnGroup = e.createRadioGroup(s);
    this._turnGroup.selected = 0;
    this._blockOnCollide = e.createCheckboxGroup([new CheckboxOptionParam(this.l("user_collide.0"), 0)]);
    r.addElements(
      e.createSection(this.l("startdir"), this._startDirectionGroup),
      e.createSection(this.l("turn"), this._turnGroup),
      e.createSection(this.l("user_collide"), this._blockOnCollide),
    );
  }
  onEditStart(e) {
    this._startDirectionGroup.selected = e.intParams[0] ?? 0;
    this._turnGroup.selected = e.intParams[1] ?? 0;
    this._blockOnCollide.get(0).selected = (e.intParams[2] ?? 0) !== 0;
  }
  readIntParamsFromForm() {
    return [this._startDirectionGroup.selected, this._turnGroup.selected, this._blockOnCollide.get(0).selected ? 1 : 0];
  }
};
