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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._options = presetManager.createCheckboxGroup([
      new CheckboxOptionParam(this.l("movephysics.keep_altitude"), 0),
      new CheckboxOptionParam(this.l("movephysics.move_through_furni"), 1),
      new CheckboxOptionParam(this.l("movephysics.move_through_users"), 2),
      new CheckboxOptionParam(this.l("movephysics.block_by_furni"), 3),
    ]);
    let section = presetManager.createSection(this.l("select_options"), this._options);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._options.get(0).selected = triggerable.getBoolean(0);
    this._options.get(1).selected = triggerable.getBoolean(1);
    this._options.get(2).selected = triggerable.getBoolean(2);
    this._options.get(3).selected = triggerable.getBoolean(3);
  }
  readIntParamsFromForm() {
    return [
      this._options.get(0).selected ? 1 : 0,
      this._options.get(1).selected ? 1 : 0,
      this._options.get(2).selected ? 1 : 0,
      this._options.get(3).selected ? 1 : 0,
    ];
  }
  furniSelectionTitle(physicsId) {
    return `wiredfurni.params.sources.furni.title.physics.${physicsId}`;
  }
  userSelectionTitle(physicsId) {
    return `wiredfurni.params.sources.users.title.physics.${physicsId}`;
  }
};
