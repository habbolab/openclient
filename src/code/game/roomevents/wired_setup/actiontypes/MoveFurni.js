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
    let moveParam2 = new RadioButtonParam(5, "");
    moveParam2.iconAssetName = "move_2";
    let moveParam3 = new RadioButtonParam(9, "");
    moveParam3.iconAssetName = "move_3";
    let moveParam4 = new RadioButtonParam(6, "");
    moveParam4.iconAssetName = "move_4";
    let moveParam5 = new RadioButtonParam(10, "");
    moveParam5.iconAssetName = "move_5";
    let moveParam6 = new RadioButtonParam(7, "");
    moveParam6.iconAssetName = "move_6";
    let moveParam7 = new RadioButtonParam(11, "");
    moveParam7.iconAssetName = "move_7";
    let diagonalParam = new RadioButtonParam(2, "");
    diagonalParam.iconAssetName = "move_diag";
    let verticalParam = new RadioButtonParam(3, "");
    verticalParam.iconAssetName = "move_vrt";
    let randomParam = new RadioButtonParam(1, "");
    randomParam.iconAssetName = "move_rnd";
    this._moveGroup = presetManager.createRadioGroup(
      [
        radioButtonParam,
        radioButtonParam2,
        radioButtonParam3,
        moveParam2,
        moveParam3,
        moveParam4,
        moveParam5,
        moveParam6,
        moveParam7,
        diagonalParam,
        verticalParam,
        randomParam,
      ],
      null,
      4,
    );
    this._moveGroup.selected = 0;
    let rotateNoneParam = new RadioButtonParam(0, this.l("rotatefurni.0"));
    let rotateCwParam = new RadioButtonParam(1, this.l("rotatefurni.1"));
    rotateCwParam.iconAssetName = "rotate_cw";
    let rotateCcwParam = new RadioButtonParam(2, this.l("rotatefurni.2"));
    rotateCcwParam.iconAssetName = "rotate_ccw";
    let rotateParam3 = new RadioButtonParam(3, this.l("rotatefurni.3"));
    this._rotateGroup = presetManager.createRadioGroup([rotateNoneParam, rotateCwParam, rotateCcwParam, rotateParam3]);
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
