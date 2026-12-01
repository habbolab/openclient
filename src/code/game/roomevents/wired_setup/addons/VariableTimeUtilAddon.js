var VariableTimeUtilAddon = class VariableTimeUtilAddon extends DefaultAddonType {
  static {
    __name(this, "VariableTimeUtilAddon");
  }
  static TYPE_VALUE = 0;
  static TYPE_CREATION_TIME = 1;
  static TYPE_LAST_UPDATE_TIME = 2;
  _modeDropdown = null;
  _subVariableCreator = null;
  _advancedSubVariableCreator = null;
  get code() {
    return AddonCodes.VARIABLE_TIME_UTIL;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._modeDropdown = e.createDropdown(
      new DropdownParam(this.l("choose_type"), [
        new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_VALUE, this.l("time_util.mode.0")),
        new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_CREATION_TIME, this.l("time_util.mode.1")),
        new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_LAST_UPDATE_TIME, this.l("time_util.mode.2")),
      ]),
    );
    let a = e.createSection(this.l("choose_type"), this._modeDropdown);
    let s = [
      new SubVariableParam(1, "milliseconds_of_seconds"),
      new SubVariableParam(2, "seconds_of_minute"),
      new SubVariableParam(3, "minute_of_hour"),
      new SubVariableParam(4, "hour_of_day"),
      new SubVariableParam(5, "day_of_week"),
      new SubVariableParam(6, "day_of_month"),
      new SubVariableParam(7, "day_of_year"),
      new SubVariableParam(8, "week_of_year"),
      new SubVariableParam(9, "month_of_year"),
      new SubVariableParam(10, "year"),
    ];
    this._subVariableCreator = e.createSubVariableCreator("wiredfurni.params.time_util.subvariable.", s);
    let o = e.createSection(
      this.loc("wiredfurni.params.create_subvariables"),
      this._subVariableCreator,
      SectionParam.EXPANDED,
    );
    let d = [
      new SubVariableParam(20, "millisecond"),
      new SubVariableParam(21, "second"),
      new SubVariableParam(22, "minute"),
      new SubVariableParam(23, "hour"),
      new SubVariableParam(24, "day"),
      new SubVariableParam(25, "week"),
      new SubVariableParam(26, "month"),
    ];
    this._advancedSubVariableCreator = e.createSubVariableCreator("wiredfurni.params.time_util.subvariable.", d);
    let c = e.createSection(
      this.l("create_subvariables.advanced"),
      e.createSimpleListView(true, [e.createText(this.l("time_util.advanced_info")), this._advancedSubVariableCreator]),
      SectionParam.COLLAPSED,
    );
    r.addElements(a, o, c);
  }
  onEditStart(e) {
    let t = e.getInt(0);
    let r = e.getInt(1);
    this._subVariableCreator.mask = t & 65535;
    this._advancedSubVariableCreator.mask = t & 4294901760;
    let s = e.wiredContext.rulesetVariables?.variables ?? [];
    let o = [];
    if (this.showValue(s, r)) {
      o.push(new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_VALUE, this.l("time_util.mode.0")));
    }
    if (this.showCreationTime(s, r)) {
      o.push(new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_CREATION_TIME, this.l("time_util.mode.1")));
    }
    if (this.showLastUpdateTime(s, r)) {
      o.push(new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_LAST_UPDATE_TIME, this.l("time_util.mode.2")));
    }
    this._modeDropdown.reinit(o, r);
  }
  readIntParamsFromForm() {
    return [this._subVariableCreator.mask | this._advancedSubVariableCreator.mask, this._modeDropdown.selectedId];
  }
  showCreationTime(e, t) {
    if (t === VariableTimeUtilAddon.TYPE_CREATION_TIME || e.length === 0) return true;
    for (let r of e) if (r.canReadCreationTime) return true;
    return false;
  }
  showLastUpdateTime(e, t) {
    if (t === VariableTimeUtilAddon.TYPE_LAST_UPDATE_TIME || e.length === 0) return true;
    for (let r of e) if (r.canReadLastUpdateTime) return true;
    return false;
  }
  showValue(e, t) {
    if (t === VariableTimeUtilAddon.TYPE_VALUE || e.length === 0) return true;
    for (let r of e) if (r.hasValue) return true;
    return false;
  }
};
