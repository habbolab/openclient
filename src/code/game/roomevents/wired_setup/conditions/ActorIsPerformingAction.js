var ActorIsPerformingAction = class ActorIsPerformingAction extends DefaultConditionType {
  static {
    __name(this, "ActorIsPerformingAction");
  }
  static SIGN_ACTION_CODE = 10;
  static DANCE_ACTION_CODE = 11;
  _actionDropdown = null;
  _signFilterCheckbox = null;
  _danceFilterCheckbox = null;
  _signDropdown = null;
  _danceDropdown = null;
  _signSection = null;
  _danceSection = null;
  get code() {
    return ConditionCodes.PERFORMING_ACTION;
  }
  get negativeCode() {
    return ConditionCodes.NOT_PERFORMING_ACTION;
  }
  onEditStart(triggerable) {
    this._actionDropdown.selectedId = triggerable.intParams[0];
    this.updateExtraSections(triggerable.stringParam);
  }
  readStringParamFromForm() {
    let selectedAction = this.getSelectedAction();
    if (selectedAction != null && selectedAction.hasExtra) {
      let selectedExtraCode = this.getSelectedExtraCode(selectedAction.code);
      if (selectedExtraCode !== -1) return selectedAction.convertCodeToExtraString(selectedExtraCode);
    }
    return "";
  }
  readIntParamsFromForm() {
    let selectedAction = this.getSelectedAction();
    return [selectedAction == null ? 0 : selectedAction.code];
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._actionDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.action"), this.buildActionOptions(), (...d) => {
        this.onActionSelected(d[0]);
      }),
    );
    let section = presetManager.createSection(this.l("action_selection"), this._actionDropdown);
    this._signDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.sign"), this.buildSignOptions()),
    );
    let checkboxOptionParam = new CheckboxOptionParam(this.l("sign_filter"), 0);
    checkboxOptionParam.extra2 = this._signDropdown;
    this._signFilterCheckbox = presetManager.createCheckboxGroup([checkboxOptionParam]);
    this._signSection = presetManager.createSection(this.l("sign_selection"), this._signFilterCheckbox);
    this._danceDropdown = presetManager.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.dance"), this.buildDanceOptions()),
    );
    let checkboxOptionParam2 = new CheckboxOptionParam(this.l("dance_filter"), 0);
    checkboxOptionParam2.extra2 = this._danceDropdown;
    this._danceFilterCheckbox = presetManager.createCheckboxGroup([checkboxOptionParam2]);
    this._danceSection = presetManager.createSection(this.l("dance_selection"), this._danceFilterCheckbox);
    this._signSection.visible = false;
    this._danceSection.visible = false;
    wiredUIBuilder.addElements(section, this._signSection, this._danceSection);
  }
  onActionSelected = __name((e) => {
    this.updateExtraSections();
  }, "onActionSelected");
  updateExtraSections(e = "") {
    let selectedAction = this.getSelectedAction();
    if (selectedAction == null || !selectedAction.hasExtra) {
      this._signSection.visible = false;
      this._danceSection.visible = false;
      return;
    }
    let r = selectedAction.code === ActorIsPerformingAction.SIGN_ACTION_CODE;
    let a = selectedAction.code === ActorIsPerformingAction.DANCE_ACTION_CODE;
    this._signSection.visible = r;
    this._danceSection.visible = a;
    if (r) {
      if (e === "") {
        this._signFilterCheckbox.get(0).selected = false;
        this._signDropdown.selectedId = -1;
      } else {
        this._signFilterCheckbox.get(0).selected = true;
        this._signDropdown.selectedId = selectedAction.convertExtraStringToCode(e);
      }
    }
    if (a) {
      if (e === "") {
        this._danceFilterCheckbox.get(0).selected = false;
        this._danceDropdown.selectedId = -1;
      } else {
        this._danceFilterCheckbox.get(0).selected = true;
        this._danceDropdown.selectedId = selectedAction.convertExtraStringToCode(e);
      }
    }
  }
  getSelectedAction() {
    return ActorIsPerformingAction.getActionByCode(this._actionDropdown.selectedId);
  }
  static getActionByCode(e) {
    for (let t of WiredUserAction.allWiredUserActions) if (e === t.code) return t;
    return null;
  }
  getSelectedExtraCode(e) {
    return e === ActorIsPerformingAction.SIGN_ACTION_CODE
      ? this._signFilterCheckbox.get(0).selected
        ? this._signDropdown.selectedId
        : -1
      : e === ActorIsPerformingAction.DANCE_ACTION_CODE && this._danceFilterCheckbox.get(0).selected
        ? this._danceDropdown.selectedId
        : -1;
  }
  buildActionOptions() {
    let e = [];
    for (let t of WiredUserAction.allWiredUserActions)
      e.push(new ExpandableDropdownOption(t.code, this.l(`action.${t.code}`)));
    return e;
  }
  buildSignOptions() {
    let e = [];
    for (let i = 0; i <= 17; i += 1) e.push(new ExpandableDropdownOption(i, this.l(`action.sign.${i}`)));
    return e;
  }
  buildDanceOptions() {
    let e = [];
    for (let i = 1; i <= 4; i += 1) e.push(new ExpandableDropdownOption(i, this.l(`action.dance.${i}`)));
    return e;
  }
};
