var ManageGroupMembership = class extends DefaultActionType {
  constructor(r7e25c04da5a2e1) {
    super();
    this._r7e25c04da5a2e1 = r7e25c04da5a2e1;
  }
  static {
    __name(this, "ManageGroupMembership");
  }
  _offerGroups;
  _r946f8100d0389f;
  get code() {
    return this._r7e25c04da5a2e1 ? ActionTypeCodes._r9ade285ded5be3 : ActionTypeCodes._r97897820fef649;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._offerGroups = presetManager.createDropdown(new DropdownParam("${wiredfurni.params.group.select}"));
    wiredUIBuilder.addElements(presetManager.createSection("${wiredfurni.params.group.owned}", this._offerGroups));
    if (this._r7e25c04da5a2e1) {
      this._r946f8100d0389f = presetManager.createCheckboxOption(
        new CheckboxOptionParam("${wiredfurni.params.group.cancel_invitation}"),
      );
      wiredUIBuilder.addElements(
        presetManager.createPaddedContainerPreset(
          this._r946f8100d0389f,
          wiredStyle.sectionLeftRightMargin,
          0,
          wiredStyle.sectionLeftRightMargin,
          0,
        ),
      );
    }
  }
  onEditStart(event) {
    let options = [];
    let int = event.getInt(0);
    let groupFound = false;
    for (let group of event.wiredContext._roomVariablesList?.groups ?? []) {
      options.push(new ExpandableDropdownOption(group.id, group.name ?? ""));
      groupFound = groupFound || group.id === int;
    }
    if (options.length === 0) {
      options.push(new ExpandableDropdownOption(0, "${wiredfurni.params.group.none}"));
    } else {
      if (!groupFound) {
        options.unshift(new ExpandableDropdownOption(0, "${wiredfurni.params.group.select}"));
      }
    }
    this._offerGroups.reinit(options, groupFound ? int : 0);
    if (this._r7e25c04da5a2e1) {
      this._r946f8100d0389f.selected = event.getBoolean(1);
    }
  }
  readIntParamsFromForm() {
    return this._r7e25c04da5a2e1
      ? [this._offerGroups.selectedId, this._r946f8100d0389f.selected ? 1 : 0]
      : [this._offerGroups.selectedId];
  }
};
