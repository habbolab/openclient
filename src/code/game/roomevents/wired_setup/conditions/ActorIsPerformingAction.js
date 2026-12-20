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
      new DropdownParam(this.loc("wiredfurni.tooltip.action"), this.buildActionOptions(), (...args) => {
        this.onActionSelected(args[0]);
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
    let danceCheckboxOptionParam = new CheckboxOptionParam(this.l("dance_filter"), 0);
    danceCheckboxOptionParam.extra2 = this._danceDropdown;
    this._danceFilterCheckbox = presetManager.createCheckboxGroup([danceCheckboxOptionParam]);
    this._danceSection = presetManager.createSection(this.l("dance_selection"), this._danceFilterCheckbox);
    this._signSection.visible = false;
    this._danceSection.visible = false;
    wiredUIBuilder.addElements(section, this._signSection, this._danceSection);
  }
  onActionSelected = __name((actionId) => {
    this.updateExtraSections();
  }, "onActionSelected");
  updateExtraSections(extraString = "") {
    let selectedAction = this.getSelectedAction();
    if (selectedAction == null || !selectedAction.hasExtra) {
      this._signSection.visible = false;
      this._danceSection.visible = false;
      return;
    }
    let isSign = selectedAction.code === ActorIsPerformingAction.SIGN_ACTION_CODE;
    let isDance = selectedAction.code === ActorIsPerformingAction.DANCE_ACTION_CODE;
    this._signSection.visible = isSign;
    this._danceSection.visible = isDance;
    if (isSign) {
      if (extraString === "") {
        this._signFilterCheckbox.get(0).selected = false;
        this._signDropdown.selectedId = -1;
      } else {
        this._signFilterCheckbox.get(0).selected = true;
        this._signDropdown.selectedId = selectedAction.convertExtraStringToCode(extraString);
      }
    }
    if (isDance) {
      if (extraString === "") {
        this._danceFilterCheckbox.get(0).selected = false;
        this._danceDropdown.selectedId = -1;
      } else {
        this._danceFilterCheckbox.get(0).selected = true;
        this._danceDropdown.selectedId = selectedAction.convertExtraStringToCode(extraString);
      }
    }
  }
  getSelectedAction() {
    return ActorIsPerformingAction.getActionByCode(this._actionDropdown.selectedId);
  }
  static getActionByCode(code) {
    for (let action of WiredUserAction.allWiredUserActions) if (code === action.code) return action;
    return null;
  }
  getSelectedExtraCode(actionCode) {
    return actionCode === ActorIsPerformingAction.SIGN_ACTION_CODE
      ? this._signFilterCheckbox.get(0).selected
        ? this._signDropdown.selectedId
        : -1
      : actionCode === ActorIsPerformingAction.DANCE_ACTION_CODE && this._danceFilterCheckbox.get(0).selected
        ? this._danceDropdown.selectedId
        : -1;
  }
  buildActionOptions() {
    let options = [];
    for (let action of WiredUserAction.allWiredUserActions)
      options.push(new ExpandableDropdownOption(action.code, this.l(`action.${action.code}`)));
    return options;
  }
  buildSignOptions() {
    let options = [];
    for (let i = 0; i <= 17; i += 1) options.push(new ExpandableDropdownOption(i, this.l(`action.sign.${i}`)));
    return options;
  }
  buildDanceOptions() {
    let options = [];
    for (let i = 1; i <= 4; i += 1) options.push(new ExpandableDropdownOption(i, this.l(`action.dance.${i}`)));
    return options;
  }
};
