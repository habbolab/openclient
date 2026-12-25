var ManageGroupMembership = class extends DefaultActionType {
  constructor(isRemoval) {
    super();
    this._isRemoval = isRemoval;
  }
  static {
    __name(this, "ManageGroupMembership");
  }
  _offerGroups;
  _cancelInvitationOption;
  get code() {
    return this._isRemoval ? ActionTypeCodes.REMOVE_FROM_GROUP : ActionTypeCodes.INVITE_TO_GROUP;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._offerGroups = presetManager.createDropdown(new DropdownParam("${wiredfurni.params.group.select}"));
    wiredUIBuilder.addElements(presetManager.createSection("${wiredfurni.params.group.owned}", this._offerGroups));
    if (this._isRemoval) {
      this._cancelInvitationOption = presetManager.createCheckboxOption(
        new CheckboxOptionParam("${wiredfurni.params.group.cancel_invitation}"),
      );
      wiredUIBuilder.addElements(
        presetManager.createPaddedContainerPreset(
          this._cancelInvitationOption,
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
    if (this._isRemoval) {
      this._cancelInvitationOption.selected = event.getBoolean(1);
    }
  }
  readIntParamsFromForm() {
    return this._isRemoval
      ? [this._offerGroups.selectedId, this._cancelInvitationOption.selected ? 1 : 0]
      : [this._offerGroups.selectedId];
  }
};
