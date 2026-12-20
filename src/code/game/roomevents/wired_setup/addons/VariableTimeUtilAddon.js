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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._modeDropdown = presetManager.createDropdown(
      new DropdownParam(this.l("choose_type"), [
        new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_VALUE, this.l("time_util.mode.0")),
        new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_CREATION_TIME, this.l("time_util.mode.1")),
        new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_LAST_UPDATE_TIME, this.l("time_util.mode.2")),
      ]),
    );
    let section = presetManager.createSection(this.l("choose_type"), this._modeDropdown);
    let subVariableParams = [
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
    this._subVariableCreator = presetManager.createSubVariableCreator(
      "wiredfurni.params.time_util.subvariable.",
      subVariableParams,
    );
    let subVariableSection = presetManager.createSection(
      this.loc("wiredfurni.params.create_subvariables"),
      this._subVariableCreator,
      SectionParam.EXPANDED,
    );
    let advancedSubVariableParams = [
      new SubVariableParam(20, "millisecond"),
      new SubVariableParam(21, "second"),
      new SubVariableParam(22, "minute"),
      new SubVariableParam(23, "hour"),
      new SubVariableParam(24, "day"),
      new SubVariableParam(25, "week"),
      new SubVariableParam(26, "month"),
    ];
    this._advancedSubVariableCreator = presetManager.createSubVariableCreator(
      "wiredfurni.params.time_util.subvariable.",
      advancedSubVariableParams,
    );
    let advancedSubVariableSection = presetManager.createSection(
      this.l("create_subvariables.advanced"),
      presetManager.createSimpleListView(true, [
        presetManager.createText(this.l("time_util.advanced_info")),
        this._advancedSubVariableCreator,
      ]),
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(section, subVariableSection, advancedSubVariableSection);
  }
  onEditStart(triggerable) {
    let int = triggerable.getInt(0);
    let mode = triggerable.getInt(1);
    this._subVariableCreator.mask = int & 65535;
    this._advancedSubVariableCreator.mask = int & 4294901760;
    let variables = triggerable.wiredContext.rulesetVariables?.variables ?? [];
    let options = [];
    if (this.showValue(variables, mode)) {
      options.push(new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_VALUE, this.l("time_util.mode.0")));
    }
    if (this.showCreationTime(variables, mode)) {
      options.push(new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_CREATION_TIME, this.l("time_util.mode.1")));
    }
    if (this.showLastUpdateTime(variables, mode)) {
      options.push(
        new ExpandableDropdownOption(VariableTimeUtilAddon.TYPE_LAST_UPDATE_TIME, this.l("time_util.mode.2")),
      );
    }
    this._modeDropdown.reinit(options, mode);
  }
  readIntParamsFromForm() {
    return [this._subVariableCreator.mask | this._advancedSubVariableCreator.mask, this._modeDropdown.selectedId];
  }
  showCreationTime(variables, mode) {
    if (mode === VariableTimeUtilAddon.TYPE_CREATION_TIME || variables.length === 0) return true;
    for (let variable of variables) if (variable.canReadCreationTime) return true;
    return false;
  }
  showLastUpdateTime(variables, mode) {
    if (mode === VariableTimeUtilAddon.TYPE_LAST_UPDATE_TIME || variables.length === 0) return true;
    for (let variable of variables) if (variable.canReadLastUpdateTime) return true;
    return false;
  }
  showValue(variables, mode) {
    if (mode === VariableTimeUtilAddon.TYPE_VALUE || variables.length === 0) return true;
    for (let variable of variables) if (variable.hasValue) return true;
    return false;
  }
};
