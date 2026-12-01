var UsersInGroup = class UsersInGroup extends DefaultSelectorType {
  static {
    __name(this, "UsersInGroup");
  }
  static REQUEST_TIMEOUT = 5;
  _groupSelection = null;
  _groupDropdown = null;
  _guilds = null;
  _selectedGroupId = -1;
  _lastGuildRequestTime = 0;
  get code() {
    return SelectorCodes.USERS_IN_GROUP;
  }
  get inputMode() {
    return DefaultSelectorType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._groupDropdown = e.createDropdown(new DropdownParam(this.loc("wiredfurni.tooltip.group"), []));
    this._groupSelection = e.createRadioGroup([
      new RadioButtonParam(0, this.l("grouptype.0")),
      new RadioButtonParam(1, this.l("grouptype.1"), null, this._groupDropdown),
    ]);
    let a = e.createSection(this.l("groupselection"), this._groupSelection);
    r.addElements(a);
  }
  onEditStart(e) {
    this._selectedGroupId = e.stringParam === "" ? -1 : Number.parseInt(e.stringParam, 10);
    this.initGuilds(this._guilds ?? []);
    this.maybeGetGuildMemberships();
    if (e.stringParam !== "") {
      this._groupSelection.selected = 1;
    } else {
      this._groupSelection.selected = 0;
    }
  }
  readStringParamFromForm() {
    if (this._groupSelection.selected !== 1) return "";
    let e = this._groupDropdown.selected;
    return e == null ? "" : e.id.toString();
  }
  onGuildMemberships(e) {
    this.initGuilds(e.guilds);
  }
  maybeGetGuildMemberships() {
    let e = Date.now();
    if (e > this._lastGuildRequestTime + 1e3 * UsersInGroup.REQUEST_TIMEOUT) {
      this._lastGuildRequestTime = e;
      this.roomEvents.send(new GetGuildMembershipsMessageComposer());
    }
  }
  initGuilds(e) {
    let t = [];
    this._guilds = e;
    for (let r of this._guilds) t.push(new ExpandableDropdownOption(r.groupId, r.groupName));
    this._groupDropdown.reinit(t, this._selectedGroupId);
  }
};
