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
  onEditStart(e) {
    this._actionDropdown.selectedId = e.intParams[0];
    this.updateExtraSections(e.stringParam);
  }
  readStringParamFromForm() {
    let e = this.getSelectedAction();
    if (e != null && e.hasExtra) {
      let t = this.getSelectedExtraCode(e.code);
      if (t !== -1) return e.convertCodeToExtraString(t);
    }
    return "";
  }
  readIntParamsFromForm() {
    let e = this.getSelectedAction();
    return [e == null ? 0 : e.code];
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._actionDropdown = e.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.action"), this.buildActionOptions(), (...d) => {
        this.onActionSelected(d[0]);
      }),
    );
    let a = e.createSection(this.l("action_selection"), this._actionDropdown);
    this._signDropdown = e.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.sign"), this.buildSignOptions()),
    );
    let s = new CheckboxOptionParam(this.l("sign_filter"), 0);
    s.extra2 = this._signDropdown;
    this._signFilterCheckbox = e.createCheckboxGroup([s]);
    this._signSection = e.createSection(this.l("sign_selection"), this._signFilterCheckbox);
    this._danceDropdown = e.createDropdown(
      new DropdownParam(this.loc("wiredfurni.tooltip.dance"), this.buildDanceOptions()),
    );
    let o = new CheckboxOptionParam(this.l("dance_filter"), 0);
    o.extra2 = this._danceDropdown;
    this._danceFilterCheckbox = e.createCheckboxGroup([o]);
    this._danceSection = e.createSection(this.l("dance_selection"), this._danceFilterCheckbox);
    this._signSection.visible = false;
    this._danceSection.visible = false;
    r.addElements(a, this._signSection, this._danceSection);
  }
  onActionSelected = __name((e) => {
    this.updateExtraSections();
  }, "onActionSelected");
  updateExtraSections(e = "") {
    let t = this.getSelectedAction();
    if (t == null || !t.hasExtra) {
      this._signSection.visible = false;
      this._danceSection.visible = false;
      return;
    }
    let r = t.code === ActorIsPerformingAction.SIGN_ACTION_CODE;
    let a = t.code === ActorIsPerformingAction.DANCE_ACTION_CODE;
    this._signSection.visible = r;
    this._danceSection.visible = a;
    if (r) {
      if (e === "") {
        this._signFilterCheckbox.get(0).selected = false;
        this._signDropdown.selectedId = -1;
      } else {
        this._signFilterCheckbox.get(0).selected = true;
        this._signDropdown.selectedId = t.convertExtraStringToCode(e);
      }
    }
    if (a) {
      if (e === "") {
        this._danceFilterCheckbox.get(0).selected = false;
        this._danceDropdown.selectedId = -1;
      } else {
        this._danceFilterCheckbox.get(0).selected = true;
        this._danceDropdown.selectedId = t.convertExtraStringToCode(e);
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
    for (let t = 0; t <= 17; t += 1) e.push(new ExpandableDropdownOption(t, this.l(`action.sign.${t}`)));
    return e;
  }
  buildDanceOptions() {
    let e = [];
    for (let t = 1; t <= 4; t += 1) e.push(new ExpandableDropdownOption(t, this.l(`action.dance.${t}`)));
    return e;
  }
};
