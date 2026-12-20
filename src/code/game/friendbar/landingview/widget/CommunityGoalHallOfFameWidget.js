var CommunityGoalHallOfFameWidget = class extends UserListWidget {
  static {
    __name(this, "CommunityGoalHallOfFameWidget");
  }
  _data = null;
  _schedulingStr = "";
  initialize() {
    super.initialize();
    this._schedulingStr = this.landingView.getProperty("landing.view.dynamic.slot.6.conf");
  }
  refresh() {
    this.landingView.send(new GetCurrentTimingCodeMessageComposer(this._schedulingStr));
  }
  registerMessageListeners() {
    this.landingView.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalHallOfFameMessageEvent((e) => {
        this.onCommunityGoalHallOfFame(e);
      }),
    );
    this.landingView.communicationManager?.addHabboConnectionMessageEvent(
      new CurrentTimingCodeMessageEvent((e) => {
        this.onTimingCode(e);
      }),
    );
  }
  get users() {
    return this._data?.hof ?? null;
  }
  refreshPopup(hallOfFameEntryData, t) {
    let r = hallOfFameEntryData;
    t.findChildByName("user_name_txt").caption = r.userName;
    this.landingView.localizationManager?.registerParameter(
      "landing.view.competition.hof.points",
      "points",
      String(r.currentScore),
    );
    t.findChildByName("score_txt").caption = this.getText("landing.view.competition.hof.points");
    t.findChildByName("rank_desc_txt").caption = this.getText(
      "landing.view.competition.hof." + this._data?.goalCode + ".rankdesc.leader",
    );
  }
  getPopupXml() {
    return "competition_user_popup";
  }
  hasExtraLink() {
    return this.landingView.getBoolean("landing.view.communitygoalhof.hasroomlink");
  }
  extraLinkClicked(hallOfFameEntryData) {
    if (this._data != null) {
      this.landingView.send(
        new ForwardToACompetitionRoomMessageComposer(this._data.goalCode, hallOfFameEntryData.userId),
      );
    }
  }
  onCommunityGoalHallOfFame(communityGoalHallOfFameMessageEvent) {
    this._data = communityGoalHallOfFameMessageEvent.getParser()?.data ?? null;
    this.refreshContent();
  }
  onTimingCode(currentTimingCodeMessageEvent) {
    let parser = currentTimingCodeMessageEvent.getParser();
    let code = parser?.code ?? "";
    if (parser?.schedulingStr === this._schedulingStr && code !== "" && !this.disposed) {
      this.loadConfigurationOverrides(code);
      this.landingView.send(new GetCommunityGoalHallOfFameMessageComposer(code));
    }
  }
  loadConfigurationOverrides(e) {
    let t = "landing.view." + e + ".avatarlist.yoffsets.array";
    if (this.landingView.propertyExists(t)) {
      this.avatarOffsetsY = this.landingView
        .getProperty(t)
        .split(",")
        .map((s) => Number.parseInt(s));
    }
    let r = "landing.view." + e + ".avatarlist.widths.array";
    if (this.landingView.propertyExists(r)) {
      this.avatarContainerWidths = this.landingView
        .getProperty(r)
        .split(",")
        .map((s) => Number.parseInt(s));
    }
    let a = "landing.view." + e + ".avatarlist.startoffset";
    if (this.landingView.propertyExists(a)) {
      this.startOffset = Number.parseInt(this.landingView.getProperty(a));
    }
  }
};
