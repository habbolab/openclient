var RelativeFurniMove = class RelativeFurniMove extends DefaultActionType {
  static {
    __name(this, "RelativeFurniMove");
  }
  static AXIS_POSITIVE = 4;
  static AXIS_NEGATIVE = 5;
  _horizontalDirectionGroup = null;
  _verticalDirectionGroup = null;
  _horizontalSlider = null;
  _verticalSlider = null;
  get code() {
    return ActionTypeCodes.RELATIVE_FURNI_MOVE;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._horizontalDirectionGroup = e.createRadioGroup(
      [
        this.createAxisOption(RelativeFurniMove.AXIS_POSITIVE, "move_2"),
        this.createAxisOption(RelativeFurniMove.AXIS_NEGATIVE, "move_6"),
      ],
      null,
      4,
    );
    this._horizontalDirectionGroup.selected = RelativeFurniMove.AXIS_POSITIVE;
    let a = e.createText(this.l("movement.horizontal.distance"), new TextParam(TextParam.MODE_MULTILINE));
    this._horizontalSlider = e.createSliderPreset(0, 20, 1);
    this._horizontalSlider.addEventListener(FlashEvent.CHANGE, this.onHorizontalSliderChange);
    let s = e.createSimpleListView(true, [this._horizontalDirectionGroup, a, this._horizontalSlider]);
    let o = e.createSection(this.l("movement.horizontal.selection"), s);
    this._verticalDirectionGroup = e.createRadioGroup(
      [
        this.createAxisOption(RelativeFurniMove.AXIS_POSITIVE, "move_4"),
        this.createAxisOption(RelativeFurniMove.AXIS_NEGATIVE, "move_0"),
      ],
      null,
      4,
    );
    this._verticalDirectionGroup.selected = RelativeFurniMove.AXIS_POSITIVE;
    let d = e.createText(this.l("movement.vertical.distance"), new TextParam(TextParam.MODE_MULTILINE));
    this._verticalSlider = e.createSliderPreset(0, 20, 1);
    this._verticalSlider.addEventListener(FlashEvent.CHANGE, this.onVerticalSliderChange);
    let c = e.createSimpleListView(true, [this._verticalDirectionGroup, d, this._verticalSlider]);
    let f = e.createSection(this.l("movement.vertical.selection"), c);
    this.updateDistanceLocalization("horizontal", 0);
    this.updateDistanceLocalization("vertical", 0);
    r.addElements(o, f);
  }
  onEditStart(e) {
    this.setAxisValue(e.intParams[0] ?? 0, this._horizontalDirectionGroup, this._horizontalSlider, "horizontal");
    this.setAxisValue(e.intParams[1] ?? 0, this._verticalDirectionGroup, this._verticalSlider, "vertical");
  }
  readIntParamsFromForm() {
    return [
      this.getAxisValue(this._horizontalDirectionGroup, this._horizontalSlider),
      this.getAxisValue(this._verticalDirectionGroup, this._verticalSlider),
    ];
  }
  createAxisOption(e, t) {
    let r = new RadioButtonParam(e, "");
    r.iconAssetName = t;
    return r;
  }
  getAxisValue(e, t) {
    let r = t.value;
    return e.selected === RelativeFurniMove.AXIS_NEGATIVE ? -r : r;
  }
  setAxisValue(e, t, r, a) {
    let s = Math.abs(e);
    r.value = s;
    t.selected = e < 0 ? RelativeFurniMove.AXIS_NEGATIVE : RelativeFurniMove.AXIS_POSITIVE;
    this.updateDistanceLocalization(a, s);
  }
  onHorizontalSliderChange = __name((e) => {
    this.updateDistanceLocalization("horizontal", this._horizontalSlider.value);
  }, "onHorizontalSliderChange");
  onVerticalSliderChange = __name((e) => {
    this.updateDistanceLocalization("vertical", this._verticalSlider.value);
  }, "onVerticalSliderChange");
  updateDistanceLocalization(e, t) {
    this.roomEvents.localization.registerParameter(`wiredfurni.params.movement.${e}.distance`, "distance", String(t));
  }
};
