var CommunityGoalPrizesWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "CommunityGoalPrizesWidget");
  }
  _container = null;
  _data = null;
  _figure = "";
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    this._container = null;
    this._data = null;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("achievement_competition_prizes");
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((e) => {
        this.onCommunityGoalProgress(e);
      }),
    );
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new UserObjectEvent((e) => {
        this.onUserObject(e);
      }),
    );
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new UserChangeMessageEvent((e) => {
        this.onUserChange(e);
      }),
    );
  }
  refresh() {
    this.refreshContent();
  }
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._container, commonWidgetSettings);
  }
  refreshContent() {
    if (this._container == null) return;
    if (this._data == null) {
      this._container.visible = false;
      return;
    }
    this._container.visible = true;
    this.setPrizeRankLimits(1);
    this.setPrizeRankLimits(2);
    this.setPrizeRankLimits(3);
    this._landingView?.localizationManager?.registerParameter(
      this.getCompetitionSpecificKey("yourrankinfo"),
      "points",
      String(this._data.personalContributionScore),
    );
    this._container.findChildByName("caption_txt").caption = this.getCompetitionSpecificText("caption");
    this._container.findChildByName("info_txt").caption = this.getCompetitionSpecificText("info");
    this._container.findChildByName("reward_name_txt").caption = this.getCompetitionSpecificText("rewardname");
    this._container.findChildByName("reward_info_txt").caption = this.getCompetitionSpecificText("rewardinfo");
    this._container.findChildByName("rank_1_txt").caption = this.getCompetitionSpecificText("rank1");
    this._container.findChildByName("rank_2_txt").caption = this.getCompetitionSpecificText("rank2");
    this._container.findChildByName("rank_3_txt").caption = this.getCompetitionSpecificText("rank3");
    this._container.findChildByName("user_rank_border").visible =
      !this._data.hasGoalExpired || this._data.personalContributionRank > 0;
    let e = this._data.hasGoalExpired
      ? "yourfinalrank"
      : this._data.personalContributionRank > 0
        ? "yourrank"
        : "youarenotranked";
    this._landingView?.localizationManager?.registerParameter(
      this.getKey(e),
      "rank",
      String(this._data.personalContributionRank),
    );
    this._container.findChildByName("user_rank_txt").caption = this.getText(e);
    this._container.findChildByName("user_rank_info_txt").visible = !this._data.hasGoalExpired;
    this._container.findChildByName("user_rank_info_txt").caption = this.getCompetitionSpecificText(
      this._data.personalContributionRank > 0 ? "yourrankinfo" : "youarenotrankedinfo",
    );
    let childByName = this._container.findChildByName("reward_image");
    if (childByName != null) {
      childByName.assetUri = "${image.library.url}reception/" + this._data.goalCode + "Reward.png";
    }
  }
  setPrizeRankLimits(e) {
    if (this._data == null || this._container == null) return;
    let t = 1;
    for (let i = 0; i < e; i++) t += this.resolveStartRank(e - i);
    let r = 0;
    for (let i = 0; i < e; i++) r += this.resolveEndRank(e - i);
    let a = t === r ? this.getKey("rank") : this.getKey("ranks");
    let localizationWithParams =
      this._landingView?.localizationManager?.getLocalizationWithParams(a, "", "start", String(t), "end", String(r)) ??
      "";
    this._container.findChildByName("rank_" + e + "_info_txt").caption = localizationWithParams;
  }
  resolveStartRank(e) {
    return this._data?.rewardUserLimits?.[e - 2] ?? 0;
  }
  resolveEndRank(e) {
    return this._data?.rewardUserLimits?.[e - 1] ?? 0;
  }
  onCommunityGoalProgress(communityGoalProgressMessageEvent) {
    this._data = communityGoalProgressMessageEvent.getParser()?.data ?? null;
    this.refreshContent();
  }
  getKey(e) {
    return "landing.view.competition.prizes." + e;
  }
  getCompetitionSpecificKey(e) {
    return this.getKey((this._data?.goalCode ?? "") + "." + e);
  }
  getCompetitionSpecificText(e) {
    return "${" + this.getCompetitionSpecificKey(e) + "}";
  }
  getText(e) {
    return "${" + this.getKey(e) + "}";
  }
  onUserObject(userObjectEvent) {
    this._figure = userObjectEvent.getParser()?.figure ?? "";
    this.refreshAvatarInfo();
  }
  onUserChange(userChangeMessageEvent) {
    if (userChangeMessageEvent.id === -1) {
      this._figure = userChangeMessageEvent.figure;
      this.refreshAvatarInfo();
    }
  }
  refreshAvatarInfo() {
    let widget = this._container?.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = this._figure;
    }
  }
};
