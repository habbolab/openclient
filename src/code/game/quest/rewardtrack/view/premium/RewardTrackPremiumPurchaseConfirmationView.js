var RewardTrackPremiumPurchaseConfirmationView = class RewardTrackPremiumPurchaseConfirmationView {
  constructor(controller, track) {
    this._controller = controller;
    this._track = track;
    this._window = this._controller.windowManager.buildFromXML(
      xmlFactory(this._controller.assets.getAssetByName("reward_track_premium_purchase_confirmation_xml").content),
      RewardTrackController.DESKTOP_WINDOW_LAYER,
    );
    this._window.enableLookupCache();
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    this.confirmButton.addEventListener(WindowMouseEvent.CLICK, this.onConfirmClicked);
    this.initializeUI();
  }
  static {
    __name(this, "RewardTrackPremiumPurchaseConfirmationView");
  }
  static RETRY_ENABLE_DELAY_MS = 500;
  _window;
  _retryEnableTimer = null;
  _purchasePending = false;
  _disposed = false;
  initializeUI() {
    this.boostBenefitText.text = this._controller.localizationManager.getLocalizationWithParams(
      "reward_track.premium.confirm.benefit.boost",
      "",
      "percent",
      String(Math.round((this._track.taskPointsBoost - 1) * 100)),
    );
    this.instantPointsBenefitText.text = this._controller.localizationManager.getLocalizationWithParams(
      "reward_track.premium.confirm.benefit.instant_points",
      "",
      "points",
      String(this._track.instantPoints),
    );
    this.boostBenefitRow.visible = this._track.taskPointsBoost > 1;
    this.rewardsBenefitRow.visible = this._track.hasPremiumPrizes;
    this.instantPointsBenefitRow.visible = this._track.instantPoints > 0;
    this.tasksBenefitRow.visible = this._track.hasPremiumTasks;
    this.levelsBenefitRow.visible = this._track.hasPremiumLevels;
    this.priceCreditsText.text = String(this._track.costCredits);
    this.priceDiamondsText.text = String(this._track.costDiamonds);
    this.priceCreditsText.visible = this._track.costCredits > 0;
    this.creditsIcon.visible = this._track.costCredits > 0;
    this.priceDiamondsText.visible = this._track.costDiamonds > 0;
    this.diamondsIcon.visible = this._track.costDiamonds > 0;
    this.pricePlusText.visible = this._track.costCredits > 0 && this._track.costDiamonds > 0;
  }
  show() {
    if (this._window.parent === null) {
      let desktop = this._controller.windowManager.getDesktop(RewardTrackController.DESKTOP_WINDOW_LAYER);
      if (desktop !== null) {
        desktop.addChild(this._window);
      }
    }
    this._window.center();
    this._window.activate();
  }
  purchaseFailed() {
    if (this._retryEnableTimer !== null) {
      this._retryEnableTimer.stop();
      this._retryEnableTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
    }
    this._retryEnableTimer = new Timer(RewardTrackPremiumPurchaseConfirmationView.RETRY_ENABLE_DELAY_MS, 1);
    this._retryEnableTimer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
    this._retryEnableTimer.start();
  }
  onConfirmClicked = __name(() => {
    this.setPending(true);
    this._controller.purchasePremium(this._track.id);
  }, "onConfirmClicked");
  onRetryTimerComplete = __name(() => {
    this._retryEnableTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
    this._retryEnableTimer = null;
    this.setPending(false);
  }, "onRetryTimerComplete");
  onCloseOrCancelClick = __name((event) => {
    if (!(event.type !== WindowMouseEvent.CLICK || this._purchasePending)) {
      this._controller.closePremiumPurchaseConfirmation();
    }
  }, "onCloseOrCancelClick");
  setPending(purchasePending) {
    this._purchasePending = purchasePending;
    if (this._purchasePending) {
      this.confirmButton.disable();
      this.cancelButton.disable();
      this.closeButton.disable();
      return;
    }
    this.confirmButton.enable();
    this.cancelButton.enable();
    this.closeButton.enable();
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._retryEnableTimer !== null) {
        this._retryEnableTimer.stop();
        this._retryEnableTimer.removeEventListener(TimerEvent.TIMER_COMPLETE, this.onRetryTimerComplete);
        this._retryEnableTimer = null;
      }
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
      this.cancelButton.removeEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
      this.confirmButton.removeEventListener(WindowMouseEvent.CLICK, this.onConfirmClicked);
      if (this._window.parent !== null) {
        this._window.parent.removeChild(this._window);
      }
      this._window.dispose();
      this._window = null;
      this._controller = null;
      this._track = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get benefitsList() {
    return this._window.findChildByName("benefits");
  }
  get boostBenefitRow() {
    return this.benefitsList.findChildByName("benefit_boost_row");
  }
  get boostBenefitText() {
    return this.benefitsList.findChildByName("benefit_boost_txt");
  }
  get rewardsBenefitRow() {
    return this.benefitsList.findChildByName("benefit_rewards_row");
  }
  get rewardsBenefitText() {
    return this.benefitsList.findChildByName("benefit_rewards_txt");
  }
  get instantPointsBenefitRow() {
    return this.benefitsList.findChildByName("benefit_instant_points_row");
  }
  get instantPointsBenefitText() {
    return this.benefitsList.findChildByName("benefit_instant_points_txt");
  }
  get tasksBenefitRow() {
    return this.benefitsList.findChildByName("benefit_tasks_row");
  }
  get tasksBenefitText() {
    return this.benefitsList.findChildByName("benefit_tasks_txt");
  }
  get levelsBenefitRow() {
    return this.benefitsList.findChildByName("benefit_levels_row");
  }
  get levelsBenefitText() {
    return this.benefitsList.findChildByName("benefit_levels_txt");
  }
  get priceCreditsText() {
    return this._window.findChildByName("price_credits");
  }
  get pricePlusText() {
    return this._window.findChildByName("plus_txt");
  }
  get priceDiamondsText() {
    return this._window.findChildByName("price_diamonds");
  }
  get creditsIcon() {
    return this._window.findChildByName("credits_icon");
  }
  get diamondsIcon() {
    return this._window.findChildByName("diamonds_icon");
  }
  get cancelButton() {
    return this._window.findChildByName("cancel_button");
  }
  get confirmButton() {
    return this._window.findChildByName("confirm_button");
  }
};
