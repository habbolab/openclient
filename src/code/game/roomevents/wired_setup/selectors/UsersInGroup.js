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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._groupDropdown = presetManager.createDropdown(new DropdownParam(this.loc("wiredfurni.tooltip.group"), []));
    this._groupSelection = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("grouptype.0")),
      new RadioButtonParam(1, this.l("grouptype.1"), null, this._groupDropdown),
    ]);
    let section = presetManager.createSection(this.l("groupselection"), this._groupSelection);
    wiredUIBuilder.addElements(section);
  }
  onEditStart(triggerable) {
    this._selectedGroupId = triggerable.stringParam === "" ? -1 : Number.parseInt(triggerable.stringParam, 10);
    this.initGuilds(this._guilds ?? []);
    this.maybeGetGuildMemberships();
    if (triggerable.stringParam !== "") {
      this._groupSelection.selected = 1;
    } else {
      this._groupSelection.selected = 0;
    }
  }
  readStringParamFromForm() {
    if (this._groupSelection.selected !== 1) return "";
    let selected = this._groupDropdown.selected;
    return selected == null ? "" : selected.id.toString();
  }
  onGuildMemberships(guildMembershipsMessageEvent) {
    this.initGuilds(guildMembershipsMessageEvent.guilds);
  }
  maybeGetGuildMemberships() {
    let now = Date.now();
    if (now > this._lastGuildRequestTime + 1e3 * UsersInGroup.REQUEST_TIMEOUT) {
      this._lastGuildRequestTime = now;
      this.roomEvents.send(new GetGuildMembershipsMessageComposer());
    }
  }
  initGuilds(guilds) {
    let options = [];
    this._guilds = guilds;
    for (let guild of this._guilds) options.push(new ExpandableDropdownOption(guild.groupId, guild.groupName));
    this._groupDropdown.reinit(options, this._selectedGroupId);
  }
};
