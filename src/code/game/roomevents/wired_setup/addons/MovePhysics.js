var MovePhysics = class extends DefaultAddonType {
  static {
    __name(this, "MovePhysics");
  }
  _options = null;
  get code() {
    return AddonCodes.MOVE_PHYSICS;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._options = e.createCheckboxGroup([
      new CheckboxOptionParam(this.l("movephysics.keep_altitude"), 0),
      new CheckboxOptionParam(this.l("movephysics.move_through_furni"), 1),
      new CheckboxOptionParam(this.l("movephysics.move_through_users"), 2),
      new CheckboxOptionParam(this.l("movephysics.block_by_furni"), 3),
    ]);
    let a = e.createSection(this.l("select_options"), this._options);
    r.addElements(a);
  }
  onEditStart(e) {
    this._options.get(0).selected = e.getBoolean(0);
    this._options.get(1).selected = e.getBoolean(1);
    this._options.get(2).selected = e.getBoolean(2);
    this._options.get(3).selected = e.getBoolean(3);
  }
  readIntParamsFromForm() {
    return [
      this._options.get(0).selected ? 1 : 0,
      this._options.get(1).selected ? 1 : 0,
      this._options.get(2).selected ? 1 : 0,
      this._options.get(3).selected ? 1 : 0,
    ];
  }
  furniSelectionTitle(e) {
    return `wiredfurni.params.sources.furni.title.physics.${e}`;
  }
  userSelectionTitle(e) {
    return `wiredfurni.params.sources.users.title.physics.${e}`;
  }
};
