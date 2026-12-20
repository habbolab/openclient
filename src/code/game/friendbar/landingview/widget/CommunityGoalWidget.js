var CommunityGoalWidget = class CommunityGoalWidget {
  constructor(landingView, votingMode = false) {
    this._landingView = landingView;
    this._votingMode = votingMode;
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
      new CommunityGoalProgressMessageEvent((messageEvent) => {
        this.onCommunityGoalProgress(messageEvent);
      }),
    );
    this._goalContainer = this._landingView?.getXmlWindow(
      this._votingMode ? "community_goal_voting" : "community_goal",
    );
    this._meterNeedle = this._goalContainer?.findChildByName("meter_needle");
    if (!this._votingMode) {
      let communityCatalogButton = this._goalContainer?.findChildByName("community_catalog_button");
      this._isInteractive = this._landingView?.getBoolean("landing.view.community.interactive") ?? true;
      if (communityCatalogButton != null) {
        communityCatalogButton.visible = this._isInteractive;
        communityCatalogButton.procedure = this.onCommunityCatalogButtonClick;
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
  update(elapsedMs) {
    this._meterDelayElapsedMs += elapsedMs;
    if (this._meterDelayElapsedMs > CommunityGoalWidget.METER_INITIAL_DELAY_MS) {
      this._buildupProgress += elapsedMs / CommunityGoalWidget.METER_BUILDUP_TIME_MS;
      if (this._buildupProgress > 1) {
        this._buildupProgress = 1;
        this._landingView?.removeUpdateReceiver(this);
      }
      this.updateMeter(Math.floor(this.getCurrentNeedleFrame() * this._buildupProgress));
    }
  }
  set settings(commonWidgetSettings) {
    WidgetContainerLayout.applyCommonWidgetSettings(this._goalContainer, commonWidgetSettings);
  }
  get communityProgress() {
    return this._communityProgress;
  }
  getCurrentNeedleFrame() {
    if (this._communityProgress == null) return 0;
    let CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES = CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES;
    if (this._communityProgress.communityHighestAchievedLevel >= CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length - 1)
      return CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES[CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length - 1] ?? 0;
    let communityHighestAchievedLevel = this._communityProgress.communityHighestAchievedLevel;
    let baseFrame = CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES[communityHighestAchievedLevel] ?? 0;
    let frameSpan = (CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES[communityHighestAchievedLevel + 1] ?? baseFrame) - baseFrame;
    return (
      baseFrame + Math.floor((this._communityProgress.percentCompletionTowardsNextLevel * (frameSpan + 0.001)) / 100)
    );
  }
  updateMeter(needleFrame, animated = true) {
    if (this._goalContainer != null) {
      for (let i = 1; i < CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length; i++) {
        let reached = animated && needleFrame >= (CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES[i] ?? 0);
        this._goalContainer.findChildByName("meter_level_" + i).visible = reached;
        this._goalContainer.findChildByName("meter_level_" + i + "_icon").visible = reached;
        this._goalContainer.findChildByName("meter_level_" + i + "_icon_locked").visible = !reached;
      }
      if (this._meterNeedle != null) {
        this._meterNeedle.assetUri = "landing_view_needle_meter_needle" + needleFrame;
      }
    }
  }
  setCampaignLocalization(elementName, keyPrefix) {
    let element = this._goalContainer?.findChildByName(elementName);
    if (element != null && this._communityProgress != null) {
      element.caption = "${" + keyPrefix + "." + this._communityProgress.goalCode + "}";
    }
  }
  campaignizeMeterElementAssetUri(windowModel) {
    let element = windowModel;
    if (element == null || this._communityProgress == null) return;
    let index = element.assetUri.indexOf(".png");
    if (index >= 0) {
      element.assetUri = element.assetUri.substring(0, index) + "_" + this._communityProgress.goalCode + ".png";
    }
  }
  initializeLocalizations() {
    if (!(this._communityProgress?.goalCode == null || this._goalContainer == null)) {
      for (let i = 0; i < CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length; i++) {
        this.campaignizeMeterElementAssetUri(this._goalContainer.findChildByName("meter_level_" + i));
        if (i > 0) {
          this.campaignizeMeterElementAssetUri(this._goalContainer.findChildByName("meter_level_" + i + "_icon"));
          this.campaignizeMeterElementAssetUri(
            this._goalContainer.findChildByName("meter_level_" + i + "_icon_locked"),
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
    for (let i = 1; i < CommunityGoalWidget.CHALLENGE_LEVEL_NEEDLE_BASE_FRAMES.length; i++) {
      this._goalContainer.findChildByName("meter_level_" + i).visible = false;
      this._goalContainer.findChildByName("meter_level_" + i + "_icon").visible = false;
      this._goalContainer.findChildByName("meter_level_" + i + "_icon_locked").visible = false;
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
    let goalInfo = this._goalContainer.findChildByName("goal_info");
    if (goalInfo != null) {
      goalInfo.height = goalInfo.textHeight + 6;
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
  onCommunityGoalProgress(messageEvent) {
    this._communityProgress = messageEvent.getParser()?.data ?? null;
    this._progressRequested = false;
    this.refreshContent();
    this._meterDelayElapsedMs = 0;
    this._buildupProgress = 0;
    this._landingView?.registerUpdateReceiver(this, 10);
  }
  onCommunityCatalogButtonClick = __name((mouseEvent) => {
    if (mouseEvent.type === WindowMouseEvent.CLICK) {
      let property = this._landingView?.getProperty("landing.view.community.catalog.target") ?? "";
      if (property.length > 0) {
        this._landingView?.catalog?.openCatalogPage(property);
      }
      this._landingView?.tracking?.trackGoogle("landingView", "click_communityCatalogTarget");
    }
  }, "onCommunityCatalogButtonClick");
};
