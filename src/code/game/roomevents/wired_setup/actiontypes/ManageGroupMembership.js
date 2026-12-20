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
  buildInputs(t, r, a) {
    this._offerGroups = t.createDropdown(new DropdownParam("${wiredfurni.params.group.select}"));
    a.addElements(t.createSection("${wiredfurni.params.group.owned}", this._offerGroups));
    if (this._r7e25c04da5a2e1) {
      this._r946f8100d0389f = t.createCheckboxOption(
        new CheckboxOptionParam("${wiredfurni.params.group.cancel_invitation}"),
      );
      a.addElements(
        t.createPaddedContainerPreset(this._r946f8100d0389f, r.sectionLeftRightMargin, 0, r.sectionLeftRightMargin, 0),
      );
    }
  }
  onEditStart(event) {
    let r = [];
    let int = event.getInt(0);
    let s = false;
    for (let o of event.wiredContext._roomVariablesList?.groups ?? []) {
      r.push(new ExpandableDropdownOption(o.id, o.name ?? ""));
      s = s || o.id === int;
    }
    if (r.length === 0) {
      r.push(new ExpandableDropdownOption(0, "${wiredfurni.params.group.none}"));
    } else {
      if (!s) {
        r.unshift(new ExpandableDropdownOption(0, "${wiredfurni.params.group.select}"));
      }
    }
    this._offerGroups.reinit(r, s ? int : 0);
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
