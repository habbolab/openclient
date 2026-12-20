var DailyTaskRewardView = class {
  constructor(reward, controller) {
    this._reward = reward;
    this._controller = controller;
    let rewardTemplate = this._controller.view?.rewardTemplate;
    this._window = rewardTemplate?.clone();
    this.initializeUI();
  }
  static {
    __name(this, "DailyTaskRewardView");
  }
  _window = null;
  _disposed = false;
  get reward() {
    return this._reward;
  }
  get window() {
    return this._window;
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._controller = null;
      this._reward = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  initializeUI() {
    let rewardAmountBorder = this.rewardAmountBorder;
    let rewardAmountText = this.rewardAmountText;
    let rewardDisplayWidget = this.rewardDisplayWidget;
    if (rewardAmountBorder == null || rewardAmountText == null || rewardDisplayWidget == null) return;
    rewardAmountBorder.visible = this._reward.amount > 1;
    rewardAmountText.caption = `x${this._reward.amount}`;
    let widget = rewardDisplayWidget.widget;
    if (widget != null) {
      widget.productInfo = new RewardDisplayWrapper(this._reward);
    }
    if (!rewardAmountBorder.visible) {
      rewardDisplayWidget.y =
        (rewardDisplayWidget.parent?.height ?? rewardDisplayWidget.height) / 2 - rewardDisplayWidget.height / 2;
    }
  }
  get rewardDisplayWidget() {
    return this._window?.findChildByName("reward_display_widget");
  }
  get rewardAmountBorder() {
    return this._window?.findChildByName("reward_amount_border");
  }
  get rewardAmountText() {
    return this._window?.findChildByName("reward_amount_text");
  }
};
