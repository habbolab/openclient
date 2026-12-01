var CollectiblesRewardBoxView = class CollectiblesRewardBoxView {
  constructor(e, t) {
    this._controller = e;
    this._windowManager = t;
    let r = this._controller?.assets.getAssetByName("collectible_reward_xml")?.content;
    this._window = r != null ? this._windowManager?.buildFromXML(r, 2) : null;
    this._rotatingStar = this.rotatingStar;
    this._controller?.registerUpdateReceiver(this, 1);
    this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowCloseRequested);
    this.okButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowCloseRequested);
  }
  static {
    __name(this, "CollectiblesRewardBoxView");
  }
  static BG_STAR_ROTATE_SPEED = 20;
  _window;
  _rotatingStar;
  _rewardQueue = [];
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._controller?.removeUpdateReceiver(this);
      this._window?.dispose();
      this._window = null;
      this._rotatingStar = null;
      this._rewardQueue = [];
      this._controller = null;
      this._windowManager = null;
    }
  }
  showReward(e, t) {
    if (e.baseItem != null) {
      this._rewardQueue.push(e);
      if (this._windowManager != null && this._window != null && this._window.parent == null) {
        this._windowManager.getDesktop(2)?.addChild(this._window);
        this.showNextRewardOrClose();
        return;
      }
      if (t) {
        this.showNextRewardOrClose();
      }
    }
  }
  update(e) {
    if (this._rotatingStar == null) return;
    let t = CollectiblesRewardBoxView.BG_STAR_ROTATE_SPEED * (e / 1e3);
    this._rotatingStar.rotation += t;
    this._rotatingStar.rotation %= 360;
    this._rotatingStar.invalidate();
  }
  onWindowCloseRequested = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.showNextRewardOrClose();
    }
  }, "onWindowCloseRequested");
  showNextRewardOrClose() {
    let e = this._rewardQueue.shift() ?? null;
    if (e != null) {
      this.populateRewardItem(e);
      return;
    }
    this.hideWindow();
  }
  hideWindow() {
    if (this._windowManager == null || this._window == null || this._window.parent == null) return;
    this._windowManager.getDesktop(2)?.removeChild(this._window);
  }
  populateRewardItem(e) {
    let t = this.productImage;
    if (t != null) {
      t.productInfo = e;
    }
    this.setWindowColors(e.baseItem.rarity);
    if (this.productNameText != null) {
      this.productNameText.caption = this._controller?.getProductName(e) ?? "unknown";
    }
    if (this.rarityText != null) {
      this.rarityText.text = e.baseItem.rarity.toUpperCase();
    }
  }
  setWindowColors(e) {
    let t = CollectibleRarity.getRarityColor(e);
    if (this._window != null) {
      this._window.color = t;
    }
    if (this.background != null) {
      this.background.color = t;
    }
  }
  get background() {
    return this._window?.findChildByName("background");
  }
  get productImage() {
    return this._window?.findChildByName("product_image")?.widget;
  }
  get productNameText() {
    return this._window?.findChildByName("product_name");
  }
  get closeButton() {
    return this._window?.findChildByName("header_button_close");
  }
  get okButton() {
    return this._window?.findChildByName("ok_button");
  }
  get rotatingStar() {
    return this._window?.findChildByName("rotating_star");
  }
  get rarityText() {
    return this._window?.findChildByName("rarity_text");
  }
};
