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
      new CommunityGoalHallOfFameMessageEvent((messageEvent) => {
        this.onCommunityGoalHallOfFame(messageEvent);
      }),
    );
    this.landingView.communicationManager?.addHabboConnectionMessageEvent(
      new CurrentTimingCodeMessageEvent((messageEvent) => {
        this.onTimingCode(messageEvent);
      }),
    );
  }
  get users() {
    return this._data?.hof ?? null;
  }
  refreshPopup(hallOfFameEntryData, popup) {
    let entry = hallOfFameEntryData;
    popup.findChildByName("user_name_txt").caption = entry.userName;
    this.landingView.localizationManager?.registerParameter(
      "landing.view.competition.hof.points",
      "points",
      String(entry.currentScore),
    );
    popup.findChildByName("score_txt").caption = this.getText("landing.view.competition.hof.points");
    popup.findChildByName("rank_desc_txt").caption = this.getText(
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
  loadConfigurationOverrides(code) {
    let offsetsKey = "landing.view." + code + ".avatarlist.yoffsets.array";
    if (this.landingView.propertyExists(offsetsKey)) {
      this.avatarOffsetsY = this.landingView
        .getProperty(offsetsKey)
        .split(",")
        .map((part) => Number.parseInt(part));
    }
    let widthsKey = "landing.view." + code + ".avatarlist.widths.array";
    if (this.landingView.propertyExists(widthsKey)) {
      this.avatarContainerWidths = this.landingView
        .getProperty(widthsKey)
        .split(",")
        .map((part) => Number.parseInt(part));
    }
    let startOffsetKey = "landing.view." + code + ".avatarlist.startoffset";
    if (this.landingView.propertyExists(startOffsetKey)) {
      this.startOffset = Number.parseInt(this.landingView.getProperty(startOffsetKey));
    }
  }
};
