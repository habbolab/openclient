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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._horizontalDirectionGroup = presetManager.createRadioGroup(
      [
        this.createAxisOption(RelativeFurniMove.AXIS_POSITIVE, "move_2"),
        this.createAxisOption(RelativeFurniMove.AXIS_NEGATIVE, "move_6"),
      ],
      null,
      4,
    );
    this._horizontalDirectionGroup.selected = RelativeFurniMove.AXIS_POSITIVE;
    let text = presetManager.createText(
      this.l("movement.horizontal.distance"),
      new TextParam(TextParam.MODE_MULTILINE),
    );
    this._horizontalSlider = presetManager.createSliderPreset(0, 20, 1);
    this._horizontalSlider.addEventListener(FlashEvent.CHANGE, this.onHorizontalSliderChange);
    let simpleListView = presetManager.createSimpleListView(true, [
      this._horizontalDirectionGroup,
      text,
      this._horizontalSlider,
    ]);
    let section = presetManager.createSection(this.l("movement.horizontal.selection"), simpleListView);
    this._verticalDirectionGroup = presetManager.createRadioGroup(
      [
        this.createAxisOption(RelativeFurniMove.AXIS_POSITIVE, "move_4"),
        this.createAxisOption(RelativeFurniMove.AXIS_NEGATIVE, "move_0"),
      ],
      null,
      4,
    );
    this._verticalDirectionGroup.selected = RelativeFurniMove.AXIS_POSITIVE;
    let distanceText = presetManager.createText(
      this.l("movement.vertical.distance"),
      new TextParam(TextParam.MODE_MULTILINE),
    );
    this._verticalSlider = presetManager.createSliderPreset(0, 20, 1);
    this._verticalSlider.addEventListener(FlashEvent.CHANGE, this.onVerticalSliderChange);
    let verticalListView = presetManager.createSimpleListView(true, [
      this._verticalDirectionGroup,
      distanceText,
      this._verticalSlider,
    ]);
    let verticalSection = presetManager.createSection(this.l("movement.vertical.selection"), verticalListView);
    this.updateDistanceLocalization("horizontal", 0);
    this.updateDistanceLocalization("vertical", 0);
    wiredUIBuilder.addElements(section, verticalSection);
  }
  onEditStart(triggerable) {
    this.setAxisValue(
      triggerable.intParams[0] ?? 0,
      this._horizontalDirectionGroup,
      this._horizontalSlider,
      "horizontal",
    );
    this.setAxisValue(triggerable.intParams[1] ?? 0, this._verticalDirectionGroup, this._verticalSlider, "vertical");
  }
  readIntParamsFromForm() {
    return [
      this.getAxisValue(this._horizontalDirectionGroup, this._horizontalSlider),
      this.getAxisValue(this._verticalDirectionGroup, this._verticalSlider),
    ];
  }
  createAxisOption(axisOption, iconAssetName) {
    let radioButtonParam = new RadioButtonParam(axisOption, "");
    radioButtonParam.iconAssetName = iconAssetName;
    return radioButtonParam;
  }
  getAxisValue(radioGroupPreset, sliderPreset) {
    let value = sliderPreset.value;
    return radioGroupPreset.selected === RelativeFurniMove.AXIS_NEGATIVE ? -value : value;
  }
  setAxisValue(signedValue, radioGroupPreset, sliderPreset, axisName) {
    let distance = Math.abs(signedValue);
    sliderPreset.value = distance;
    radioGroupPreset.selected = signedValue < 0 ? RelativeFurniMove.AXIS_NEGATIVE : RelativeFurniMove.AXIS_POSITIVE;
    this.updateDistanceLocalization(axisName, distance);
  }
  onHorizontalSliderChange = __name((event) => {
    this.updateDistanceLocalization("horizontal", this._horizontalSlider.value);
  }, "onHorizontalSliderChange");
  onVerticalSliderChange = __name((event) => {
    this.updateDistanceLocalization("vertical", this._verticalSlider.value);
  }, "onVerticalSliderChange");
  updateDistanceLocalization(axisName, distance) {
    this.roomEvents.localization.registerParameter(
      `wiredfurni.params.movement.${axisName}.distance`,
      "distance",
      String(distance),
    );
  }
};
