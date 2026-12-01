var ActorFacingDirection = class extends DefaultConditionType {
  static {
    __name(this, "ActorFacingDirection");
  }
  _directions = null;
  get code() {
    return ConditionCodes.USER_DIRECTION;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    let a = [];
    for (let s = 0; s < 8; s += 1) {
      let o = new CheckboxOptionParam("");
      o.iconAssetName = `move_${s}`;
      a.push(o);
    }
    this._directions = e.createCheckboxGroup(a, null, 4);
    r.addElements(e.createSection(this.l("direction_selection"), this._directions));
  }
  onEditStart(e) {
    let t = e.intParams[0];
    for (let r = 0; r < 8; r += 1) this._directions.get(r).selected = (t & (1 << r)) > 0;
  }
  readIntParamsFromForm() {
    let e = 0;
    for (let t = 0; t < this._directions.numCheckboxes; t += 1)
      if (this._directions.get(t).selected) {
        e |= 1 << t;
      }
    return [e];
  }
};
