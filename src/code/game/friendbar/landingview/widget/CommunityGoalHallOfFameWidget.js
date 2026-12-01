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
  refreshPopup(e, t) {
    let r = e;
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
  extraLinkClicked(e) {
    if (this._data != null) {
      this.landingView.send(new ForwardToACompetitionRoomMessageComposer(this._data.goalCode, e.userId));
    }
  }
  onCommunityGoalHallOfFame(e) {
    this._data = e.getParser()?.data ?? null;
    this.refreshContent();
  }
  onTimingCode(e) {
    let t = e.getParser();
    let r = t?.code ?? "";
    if (t?.schedulingStr === this._schedulingStr && r !== "" && !this.disposed) {
      this.loadConfigurationOverrides(r);
      this.landingView.send(new GetCommunityGoalHallOfFameMessageComposer(r));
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
