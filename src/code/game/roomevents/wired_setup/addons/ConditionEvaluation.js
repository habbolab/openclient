var ConditionEvaluation = class ConditionEvaluation extends DefaultAddonType {
  static {
    __name(this, "ConditionEvaluation");
  }
  static COMPARE_MODE_OFFSET = 4;
  static _compareTypes = 3;
  _noteText = null;
  _evalModeGroup = null;
  _compareInputs = [];
  get code() {
    return AddonCodes.CONDITION_EVALUATION;
  }
  get forceFurniSelection() {
    return true;
  }
  onEditStart(e) {
    for (let r = 0; r < ConditionEvaluation._compareTypes; r++) this._compareInputs[r].value = 0;
    let t = e.intParams[0] ?? 0;
    if (t === -1) {
      let r = e.intParams[1] ?? 0;
      let a = e.intParams[2] ?? 0;
      t = ConditionEvaluation.COMPARE_MODE_OFFSET + r;
      if (r >= 0 && r < this._compareInputs.length) {
        this._compareInputs[r].value = a;
      }
    }
    this._evalModeGroup.selected = t;
  }
  readIntParamsFromForm() {
    let e = [];
    let t = this._evalModeGroup.selected;
    let r = 0;
    let a = 0;
    if (t >= ConditionEvaluation.COMPARE_MODE_OFFSET) {
      r = t - ConditionEvaluation.COMPARE_MODE_OFFSET;
      a = this._compareInputs[r].value;
      t = -1;
    }
    e.push(t);
    e.push(r);
    e.push(a);
    return e;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._noteText = e.createUsageInfoSection(this.l("cond_eval.note"));
    this._compareInputs = [];
    for (let s = 0; s < ConditionEvaluation._compareTypes; s++)
      this._compareInputs.push(e.createNumberInput(new NumberInputParam(0, 0, 1e3, 35, 0, false, false)));
    this._evalModeGroup = e.createRadioGroup([
      new RadioButtonParam(0, this.l("eval_mode.0")),
      new RadioButtonParam(1, this.l("eval_mode.1")),
      new RadioButtonParam(2, this.l("eval_mode.2")),
      new RadioButtonParam(3, this.l("eval_mode.3")),
      new RadioButtonParam(4, this.l("eval_mode.cmp.0"), this._compareInputs[0]),
      new RadioButtonParam(5, this.l("eval_mode.cmp.1"), this._compareInputs[1]),
      new RadioButtonParam(6, this.l("eval_mode.cmp.2"), this._compareInputs[2]),
    ]);
    let a = e.createSection(this.l("eval_mode"), this._evalModeGroup);
    r.addElements(this._noteText, a);
  }
};
