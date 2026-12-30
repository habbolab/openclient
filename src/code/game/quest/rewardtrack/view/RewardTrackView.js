var RewardTrackView = class RewardTrackView {
  constructor(controller, track) {
    this._controller = controller;
    this._track = track;
    this._theme = RewardTrackTheme.resolve(this._track.theme);
    this._window = this._controller.windowManager.buildFromXML(
      xmlFactory(this._controller.assets.getAssetByName("reward_track_main_xml").content),
      RewardTrackController.DESKTOP_WINDOW_LAYER,
    );
    this._initialHeight_ = this._window.height;
    this._theme.applyTo(this._window);
    this.extractTemplates();
    this._window.enableLookupCache();
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onCloseButtonClicked);
  }
  static {
    __name(this, "RewardTrackView");
  }
  static MIN_HEIGHT = 536;
  static MARGIN = 8;
  _initialHeight_;
  _window;
  _prizeTemplate = null;
  _premiumPrizeTemplate = null;
  _pointIndicatorTemplate = null;
  _taskTemplate = null;
  _taskLevelTemplate = null;
  _theme;
  _headerView = null;
  _prizeTrackView = null;
  _taskListView = null;
  _taskDetailsView = null;
  _disposed = false;
  initialize() {
    this.layoutPremiumTier();
    this._headerView = new RewardTrackHeaderView(this._controller, this.headerContainer, this._track);
    this._taskDetailsView = new RewardTrackTaskDetailsView(
      this._controller,
      this.taskInfoContainer,
      this._taskLevelTemplate,
      this._theme,
    );
    this._taskListView = new RewardTrackTaskListView(
      this._controller,
      this.taskListContainer,
      this._taskTemplate,
      this._taskDetailsView,
      this._track,
      this._theme,
    );
    this._prizeTrackView = new RewardTrackPrizeTrackView(
      this._controller,
      this._track,
      this.prizeContent,
      this.pointsIndicator,
      this.mainLoadingBar,
      this._prizeTemplate,
      this._premiumPrizeTemplate,
      this._pointIndicatorTemplate,
      this.previousButton,
      this.nextButton,
      this.previousUnclaimedIndicator,
      this.nextUnclaimedIndicator,
    );
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.onParentResized_);
    this.fitToDesktop();
  }
  layoutPremiumTier() {
    let premiumTierContainer = this.premiumTierContainer;
    premiumTierContainer.visible = this._track.hasPremiumConfig;
    if (!premiumTierContainer.visible) return;
    let premiumLabels = premiumTierContainer.findChildByName("premium_labels");
    if (premiumLabels.height <= 30) return;
    let premiumImage = premiumTierContainer.findChildByName("premium_image");
    premiumLabels.y = premiumTierContainer.height - premiumLabels.height - 2;
    premiumImage.visible = premiumLabels.y >= 36;
    premiumImage.assetUri = "reward_track_reward_gift_premium";
    premiumImage.y = 0;
    premiumImage.x = Math.floor((premiumLabels.width - 41) / 2);
  }
  extractTemplates() {
    this._prizeTemplate = this.prizeContent.removeChild(this.prizeContent.findChildByName("prize_template"));
    this._premiumPrizeTemplate = this.prizeContent.removeChild(
      this.prizeContent.findChildByName("prize_template_premium"),
    );
    this._pointIndicatorTemplate = this.pointsIndicator.removeChild(
      this.pointsIndicator.findChildByName("point_indicator_template"),
    );
    this._taskTemplate = this.tasksList.removeListItemAt(0);
    this._taskLevelTemplate = this.levelsList.removeListItemAt(0);
  }
  show() {
    this._headerView.refreshOwnAvatar();
    if (this._window.parent === null) {
      let desktop = this._controller.windowManager.getDesktop(RewardTrackController.DESKTOP_WINDOW_LAYER);
      if (desktop !== null) {
        desktop.addChild(this._window);
      }
    }
    this.fitToDesktop();
  }
  onParentResized_ = __name(() => {
    this.fitToDesktop();
  }, "onParentResized_");
  fitToDesktop() {
    let window = this._window;
    let desktop = window.desktop;
    let windowHeight = Math.min(
      this._initialHeight_,
      Math.max(RewardTrackView.MIN_HEIGHT, desktop.height - 2 * RewardTrackView.MARGIN),
    );
    if (window.height !== windowHeight) {
      window.height = windowHeight;
      this._taskListView.layout(windowHeight < this._initialHeight_);
      this._taskDetailsView.layout(windowHeight < this._initialHeight_);
    }
    window.x = Math.min(Math.max(0, window.x), desktop.width - window.width);
    let topMargin = Math.max(0, Math.min(RewardTrackView.MARGIN, Math.floor((desktop.height - windowHeight) / 2)));
    window.y = Math.max(topMargin, Math.min(window.y, desktop.height - windowHeight - topMargin));
  }
  hide() {
    if (this._window.parent !== null) {
      let desktop = this._controller.windowManager.getDesktop(RewardTrackController.DESKTOP_WINDOW_LAYER);
      if (desktop !== null) {
        desktop.removeChild(this._window);
      }
    }
  }
  activate() {
    this._window.activate();
  }
  center() {
    this._window.center();
  }
  isShowing() {
    return this._window.parent !== null;
  }
  get shouldAnimate() {
    return this.isShowing();
  }
  taskProgressUpdated(rewardTrackTask, hadProgress, wasComplete) {
    this._headerView.refreshPoints();
    this._prizeTrackView.pointsUpdated(this.shouldAnimate);
    if (rewardTrackTask !== null) {
      this._taskListView.taskProgressUpdated(rewardTrackTask, hadProgress, wasComplete, this.shouldAnimate);
    }
  }
  prizeClaimed(rewardTrackPrize) {
    this._headerView.refreshRewardsCollected();
    this._prizeTrackView.prizeClaimed(rewardTrackPrize);
  }
  premiumPurchased() {
    this._headerView.refreshPoints();
    this._taskListView.premiumUpdated();
    this._prizeTrackView.premiumUpdated(this.shouldAnimate);
  }
  update(deltaMs) {
    this._taskListView.update(deltaMs);
    this._prizeTrackView.update(deltaMs);
  }
  get location() {
    return new FlashPoint(this._window.x, this._window.y);
  }
  setLocation(location) {
    this._window.x = location.x;
    this._window.y = location.y;
  }
  onCloseButtonClicked = __name(() => {
    this.hide();
  }, "onCloseButtonClicked");
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._window.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.onParentResized_);
      if (this._prizeTrackView !== null) {
        this._prizeTrackView.dispose();
      }
      if (this._taskListView !== null) {
        this._taskListView.dispose();
      }
      if (this._taskDetailsView !== null) {
        this._taskDetailsView.dispose();
      }
      if (this._headerView !== null) {
        this._headerView.dispose();
      }
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onCloseButtonClicked);
      this.hide();
      this._prizeTemplate.dispose();
      this._premiumPrizeTemplate.dispose();
      this._pointIndicatorTemplate.dispose();
      this._taskTemplate.dispose();
      this._taskLevelTemplate.dispose();
      this._window.dispose();
      this._prizeTrackView = null;
      this._taskListView = null;
      this._taskDetailsView = null;
      this._headerView = null;
      this._prizeTemplate = null;
      this._premiumPrizeTemplate = null;
      this._pointIndicatorTemplate = null;
      this._taskTemplate = null;
      this._taskLevelTemplate = null;
      this._window = null;
      this._controller = null;
      this._track = null;
      this._theme = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get track() {
    return this._track;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get headerContainer() {
    return this._window.findChildByName("header");
  }
  get prizeContent() {
    return this._window.findChildByName("prize_content");
  }
  get premiumTierContainer() {
    return this._window.findChildByName("premium_tier_cont");
  }
  get pointsIndicator() {
    return this._window.findChildByName("points_indicator");
  }
  get trackContainer() {
    return this._window.findChildByName("track");
  }
  get mainLoadingBar() {
    return this.trackContainer.findChildByName("loading_bar");
  }
  get previousButton() {
    return this._window.findChildByName("previous_btn");
  }
  get nextButton() {
    return this._window.findChildByName("next_btn");
  }
  get previousUnclaimedIndicator() {
    return this._window.findChildByName("previous_unclaimed_indicator");
  }
  get nextUnclaimedIndicator() {
    return this._window.findChildByName("next_unclaimed_indicator");
  }
  get taskListContainer() {
    return this._window.findChildByName("task_list");
  }
  get taskInfoContainer() {
    return this._window.findChildByName("task_info");
  }
  get tasksList() {
    return this._window.findChildByName("tasks");
  }
  get levelsList() {
    return this._window.findChildByName("levels");
  }
};
