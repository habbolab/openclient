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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let directionParams = [];
    for (let i = 0; i < 8; i += 1) {
      let radioButtonParam = new RadioButtonParam(i, "");
      radioButtonParam.iconAssetName = `move_${i}`;
      directionParams.push(radioButtonParam);
    }
    this._startDirectionGroup = presetManager.createRadioGroup(directionParams, null, 4);
    this._startDirectionGroup.selected = 0;
    let turnParams = [];
    for (let i = 0; i <= 6; i += 1) turnParams.push(new RadioButtonParam(i, this.l(`turn.${i}`)));
    this._turnGroup = presetManager.createRadioGroup(turnParams);
    this._turnGroup.selected = 0;
    this._blockOnCollide = presetManager.createCheckboxGroup([new CheckboxOptionParam(this.l("user_collide.0"), 0)]);
    wiredUIBuilder.addElements(
      presetManager.createSection(this.l("startdir"), this._startDirectionGroup),
      presetManager.createSection(this.l("turn"), this._turnGroup),
      presetManager.createSection(this.l("user_collide"), this._blockOnCollide),
    );
  }
  onEditStart(triggerable) {
    this._startDirectionGroup.selected = triggerable.intParams[0] ?? 0;
    this._turnGroup.selected = triggerable.intParams[1] ?? 0;
    this._blockOnCollide.get(0).selected = (triggerable.intParams[2] ?? 0) !== 0;
  }
  readIntParamsFromForm() {
    return [this._startDirectionGroup.selected, this._turnGroup.selected, this._blockOnCollide.get(0).selected ? 1 : 0];
  }
};
