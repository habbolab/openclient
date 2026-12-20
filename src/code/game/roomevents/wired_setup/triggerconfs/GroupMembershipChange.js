var GroupMembershipChange = class GroupMembershipChange extends DefaultTriggerConf {
  static {
    __name(this, "GroupMembershipChange");
  }
  _groupSelection;
  _groupDropdown;
  _reda68d6b8bd8f6;
  _guilds = [];
  _selectedGroupId = -1;
  _lastGuildRequestTime = 0;
  static REQUEST_TIMEOUT = 5;
  get code() {
    return TriggerConfCodes._rbd65e04ca5258f;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(e, t, r) {
    this._groupDropdown = e.createDropdown(new DropdownParam(this.loc("wiredfurni.tooltip.group"), []));
    this._groupSelection = e.createRadioGroup([
      new RadioButtonParam(0, this.l("grouptype.0")),
      new RadioButtonParam(1, this.l("grouptype.1"), null, this._groupDropdown),
    ]);
    let section = e.createSection(this.l("groupselection"), this._groupSelection);
    this._reda68d6b8bd8f6 = e.createRadioGroup([
      new RadioButtonParam(0, this.l("group_membership_change.join")),
      new RadioButtonParam(1, this.l("group_membership_change.leave")),
    ]);
    let section2 = e.createSection(this.l("group_membership_change"), this._reda68d6b8bd8f6);
    r.addElements(section, section2);
  }
  onEditStart(event) {
    this._reda68d6b8bd8f6.selected = event.getInt(0);
    this._selectedGroupId = event.stringParam === "" ? -1 : Number(event.stringParam) | 0;
    this.initGuilds(this._guilds);
    this.maybeGetGuildMemberships();
    this._groupSelection.selected = event.stringParam === "" ? 0 : 1;
  }
  readIntParamsFromForm() {
    return [this._reda68d6b8bd8f6.selected];
  }
  readStringParamFromForm() {
    if (this._groupSelection.selected !== 1) return "";
    let selected = this._groupDropdown.selected;
    return selected == null ? "" : selected.id.toString();
  }
  onGuildMemberships(event) {
    this.initGuilds(event.guilds);
  }
  maybeGetGuildMemberships() {
    let e = Date.now();
    if (e > this._lastGuildRequestTime + 1e3 * GroupMembershipChange.REQUEST_TIMEOUT) {
      this._lastGuildRequestTime = e;
      this.roomEvents.send(new GetGuildMembershipsMessageComposer());
    }
  }
  initGuilds(guilds) {
    this._guilds = guilds;
    let t = guilds.map((r) => new ExpandableDropdownOption(r.groupId, r.groupName));
    this._groupDropdown.reinit(t, this._selectedGroupId);
  }
};
