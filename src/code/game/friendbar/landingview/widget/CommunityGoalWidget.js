var CommunityGoalWidget = class CommunityGoalWidget {
  constructor(e, t = false) {
    this._landingView = e;
    this._votingMode = t;
  }
  static {
    __name(this, "CommunityGoalWidget");
  }
  static CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES = [0, 8, 16, 23];
  static METER_INITIAL_DELAY_MS = 1500;
  static METER_BUILDUP_TIME_MS = 1e3;
  _goalContainer = null;
  _communityProgress = null;
  _meterNeedle = null;
  _progressRequested = false;
  _meterDelayElapsedMs = 0;
  _buildupProgress = 0;
  _isInitialized = false;
  _isInteractive = true;
  get container() {
    return this._goalContainer;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView?.removeUpdateReceiver(this);
    this._landingView = null;
    this._goalContainer = null;
    this._communityProgress = null;
    this._meterNeedle = null;
  }
  initialize() {
    this._landingView?.communicationManager?.addHabboConnectionMessageEvent(
      new CommunityGoalProgressMessageEvent((e) => {
        this.onCommunityGoalProgress(e);
      }),
    );
    this._goalContainer = this._landingView?.getXmlWindow(
      this._votingMode ? "community_goal_voting" : "community_goal",
    );
    this._meterNeedle = this._goalContainer?.findChildByName("meter_needle");
    if (!this._votingMode) {
      let e = this._goalContainer?.findChildByName("community_catalog_button");
      this._isInteractive = this._landingView?.getBoolean("landing.view.community.interactive") ?? true;
      if (e != null) {
        e.visible = this._isInteractive;
        e.procedure = this.onCommunityCatalogButtonClick;
      }
    }
    if (this._goalContainer != null) {
      HabboLandingView.positionAfterAndStretch(this._goalContainer, "community_title", "hdr_line");
    }
  }
  refresh() {
    this.requestCommunityGoalProgress();
    this.refreshContent();
  }
  update(e) {
    this._meterDelayElapsedMs += e;
    if (this._meterDelayElapsedMs > CommunityGoalWidget.METER_INITIAL_DELAY_MS) {
      this._buildupProgress += e / CommunityGoalWidget.METER_BUILDUP_TIME_MS;
      if (this._buildupProgress > 1) {
        this._buildupProgress = 1;
        this._landingView?.removeUpdateReceiver(this);
      }
      this.updateMeter(Math.floor(this.getCurrentNeedleFrame() * this._buildupProgress));
    }
  }
  set settings(e) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._goalContainer, e);
  }
  get communityProgress() {
    return this._communityProgress;
  }
  getCurrentNeedleFrame() {
    if (this._communityProgress == null) return 0;
    let e = CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES;
    if (this._communityProgress.communityHighestAchievedLevel >= e.length - 1) return e[e.length - 1] ?? 0;
    let t = this._communityProgress.communityHighestAchievedLevel;
    let r = e[t] ?? 0;
    let s = (e[t + 1] ?? r) - r;
    return r + Math.floor((this._communityProgress.percentCompletionTowardsNextLevel * (s + 0.001)) / 100);
  }
  updateMeter(e, t = true) {
    if (this._goalContainer != null) {
      for (let r = 1; r < CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length; r++) {
        let a = t && e >= (CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES[r] ?? 0);
        this._goalContainer.findChildByName("meter_level_" + r).visible = a;
        this._goalContainer.findChildByName("meter_level_" + r + "_icon").visible = a;
        this._goalContainer.findChildByName("meter_level_" + r + "_icon_locked").visible = !a;
      }
      if (this._meterNeedle != null) {
        this._meterNeedle.assetUri = "landing_view_needle_meter_needle" + e;
      }
    }
  }
  setCampaignLocalization(e, t) {
    let r = this._goalContainer?.findChildByName(e);
    if (r != null && this._communityProgress != null) {
      r.caption = "${" + t + "." + this._communityProgress.goalCode + "}";
    }
  }
  campaignizeMeterElementAssetUri(e) {
    let t = e;
    if (t == null || this._communityProgress == null) return;
    let r = t.assetUri.indexOf(".png");
    if (r >= 0) {
      t.assetUri = t.assetUri.substring(0, r) + "_" + this._communityProgress.goalCode + ".png";
    }
  }
  initializeLocalizations() {
    if (!(this._communityProgress?.goalCode == null || this._goalContainer == null)) {
      for (let e = 0; e < CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length; e++) {
        this.campaignizeMeterElementAssetUri(this._goalContainer.findChildByName("meter_level_" + e));
        if (e > 0) {
          this.campaignizeMeterElementAssetUri(this._goalContainer.findChildByName("meter_level_" + e + "_icon"));
          this.campaignizeMeterElementAssetUri(
            this._goalContainer.findChildByName("meter_level_" + e + "_icon_locked"),
          );
        }
      }
      this.setCampaignLocalization("community_title", "landing.view.community.headline");
      this.setCampaignLocalization("goal_caption", "landing.view.community.caption");
      this.setCampaignLocalization("goal_info", "landing.view.community.info");
      this.setCampaignLocalization("community_catalog_button", "landing.view.community_catalog_button.text");
      this._isInitialized = true;
    }
  }
  refreshContent() {
    if (this._goalContainer == null) return;
    if (this._communityProgress == null) {
      this._goalContainer.visible = false;
      return;
    }
    if (!this._isInitialized) {
      this.initializeLocalizations();
    }
    for (let t = 1; t < CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length; t++) {
      this._goalContainer.findChildByName("meter_level_" + t).visible = false;
      this._goalContainer.findChildByName("meter_level_" + t + "_icon").visible = false;
      this._goalContainer.findChildByName("meter_level_" + t + "_icon_locked").visible = false;
    }
    this._landingView?.localizationManager?.registerParameter(
      "landing.view.community.meter",
      "userRank",
      String(this._communityProgress.personalContributionRank),
    );
    this._landingView?.localizationManager?.registerParameter(
      "landing.view.community.meter",
      "userAmount",
      String(this._communityProgress.personalContributionScore),
    );
    this._landingView?.localizationManager?.registerParameter(
      "landing.view.community.meter",
      "totalAmount",
      String(this._communityProgress.communityTotalScore),
    );
    this._landingView?.localizationManager?.registerParameter(
      "landing.view.community.meter." + this._communityProgress.goalCode,
      "totalAmount",
      String(this._communityProgress.communityTotalScore),
    );
    this.setCampaignLocalization("community_total_status", "landing.view.community.meter");
    if (this._votingMode) {
      this.setCampaignLocalization("community_vote_one_button", "landing.view.vote_one_button.text");
      this.setCampaignLocalization("community_vote_two_button", "landing.view.vote_two_button.text");
    } else {
      this._goalContainer.findChildByName("community_catalog_button").visible = this._isInteractive;
    }
    let e = this._goalContainer.findChildByName("goal_info");
    if (e != null) {
      e.height = e.textHeight + 6;
    }
    this._goalContainer.visible = true;
    this._goalContainer.invalidate();
  }
  requestCommunityGoalProgress() {
    if (!this._progressRequested) {
      this._landingView?.send(new GetCommunityGoalProgressMessageComposer());
      this._progressRequested = true;
    }
  }
  onCommunityGoalProgress(e) {
    this._communityProgress = e.getParser()?.data ?? null;
    this._progressRequested = false;
    this.refreshContent();
    this._meterDelayElapsedMs = 0;
    this._buildupProgress = 0;
    this._landingView?.registerUpdateReceiver(this, 10);
  }
  onCommunityCatalogButtonClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let t = this._landingView?.getProperty("landing.view.community.catalog.target") ?? "";
      if (t.length > 0) {
        this._landingView?.catalog?.openCatalogPage(t);
      }
      this._landingView?.tracking?.trackGoogle("landingView", "click_communityCatalogTarget");
    }
  }, "onCommunityCatalogButtonClick");
};
