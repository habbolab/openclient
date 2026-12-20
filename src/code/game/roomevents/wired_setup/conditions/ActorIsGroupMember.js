var ActorIsGroupMember = class ActorIsGroupMember extends DefaultConditionType {
  static {
    __name(this, "ActorIsGroupMember");
  }
  static REQUEST_TIMEOUT = 5;
  _guilds = [];
  _selectedGroupId = -1;
  _lastGuildRequestTime = 0;
  _groupSelection = null;
  _groupDropdown = null;
  get code() {
    return ConditionCodes.ACTOR_IS_GROUP_MEMBER;
  }
  get negativeCode() {
    return ConditionCodes.NOT_ACTOR_IS_GROUP_MEMBER;
  }
  get inputMode() {
    return DefaultConditionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._groupDropdown = presetManager.createDropdown(new DropdownParam(this.loc("wiredfurni.tooltip.group"), []));
    this._groupSelection = presetManager.createRadioGroup([
      new RadioButtonParam(0, this.l("grouptype.0")),
      new RadioButtonParam(1, this.l("grouptype.1"), null, this._groupDropdown),
    ]);
    wiredUIBuilder.addElements(presetManager.createSection(this.l("groupselection"), this._groupSelection));
  }
  readStringParamFromForm() {
    if (this._groupSelection.selected !== 1) return "";
    let selected = this._groupDropdown.selected;
    return selected == null ? "" : selected.id.toString();
  }
  onEditStart(triggerable) {
    this._selectedGroupId = triggerable.stringParam === "" ? -1 : Number(triggerable.stringParam);
    this.initGuilds(this._guilds);
    this.maybeGetGuildMemberships();
    if (triggerable.stringParam !== "") {
      this._groupSelection.selected = 1;
    } else {
      this._groupSelection.selected = 0;
    }
  }
  maybeGetGuildMemberships() {
    let now = Date.now();
    if (now > this._lastGuildRequestTime + 1e3 * ActorIsGroupMember.REQUEST_TIMEOUT) {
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
  onGuildMemberships(guildMembershipsMessageEvent) {
    this.initGuilds(guildMembershipsMessageEvent.guilds);
  }
};
