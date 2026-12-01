var DailyTaskRewardView = class {
  constructor(e, t) {
    this._reward = e;
    this._controller = t;
    let r = this._controller.view?.rewardTemplate;
    this._window = r?.clone();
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
    let e = this.rewardAmountBorder;
    let t = this.rewardAmountText;
    let r = this.rewardDisplayWidget;
    if (e == null || t == null || r == null) return;
    e.visible = this._reward.amount > 1;
    t.caption = `x${this._reward.amount}`;
    let a = r.widget;
    if (a != null) {
      a.productInfo = new RewardDisplayWrapper(this._reward);
    }
    if (!e.visible) {
      r.y = (r.parent?.height ?? r.height) / 2 - r.height / 2;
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
