var GroupMembershipChange = class GroupMembershipChange extends DefaultTriggerConf {
  static {
    __name(this, "GroupMembershipChange");
  }
  _groupSelection;
  _groupDropdown;
  _changeTypeRadioGroup;
  _guilds = [];
  _selectedGroupId = -1;
  _lastGuildRequestTime = 0;
  static REQUEST_TIMEOUT = 5;
  get code() {
    return TriggerConfCodes.GROUP_MEMBERSHIP_CHANGE;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._groupDropdown = presetManager.createDropdown(new DropdownParam(this.loc("wiredfurni.tooltip.group"), []));
    this._groupSelection = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("grouptype.0")),
      new RadioButtonParam(1, this.l("grouptype.1"), null, this._groupDropdown),
    ]);
    let section = presetManager.createSection(this.l("groupselection"), this._groupSelection);
    this._changeTypeRadioGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("group_membership_change.join")),
      new RadioButtonParam(1, this.l("group_membership_change.leave")),
    ]);
    let changeTypeSection = presetManager.createSection(this.l("group_membership_change"), this._changeTypeRadioGroup);
    wiredUIBuilder.addElements(section, changeTypeSection);
  }
  onEditStart(event) {
    this._changeTypeRadioGroup.selected = event.getInt(0);
    this._selectedGroupId = event.stringParam === "" ? -1 : Number(event.stringParam) | 0;
    this.initGuilds(this._guilds);
    this.maybeGetGuildMemberships();
    this._groupSelection.selected = event.stringParam === "" ? 0 : 1;
  }
  readIntParamsFromForm() {
    return [this._changeTypeRadioGroup.selected];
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
    let now = Date.now();
    if (now > this._lastGuildRequestTime + 1e3 * GroupMembershipChange.REQUEST_TIMEOUT) {
      this._lastGuildRequestTime = now;
      this.roomEvents.send(new GetGuildMembershipsMessageComposer());
    }
  }
  initGuilds(guilds) {
    this._guilds = guilds;
    let options = guilds.map((guild) => new ExpandableDropdownOption(guild.groupId, guild.groupName));
    this._groupDropdown.reinit(options, this._selectedGroupId);
  }
};
