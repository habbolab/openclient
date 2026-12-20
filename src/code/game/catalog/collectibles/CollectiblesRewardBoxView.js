var CollectiblesRewardBoxView = class CollectiblesRewardBoxView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    let content = this._controller?.assets.getAssetByName("collectible_reward_xml")?.content;
    this._window = content != null ? this._windowManager?.buildFromXML(content, 2) : null;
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
  showReward(baseItemWrapper, showNextImmediately) {
    if (baseItemWrapper.baseItem != null) {
      this._rewardQueue.push(baseItemWrapper);
      if (this._windowManager != null && this._window != null && this._window.parent == null) {
        this._windowManager.getDesktop(2)?.addChild(this._window);
        this.showNextRewardOrClose();
        return;
      }
      if (showNextImmediately) {
        this.showNextRewardOrClose();
      }
    }
  }
  update(deltaTimeMs) {
    if (this._rotatingStar == null) return;
    let rotationDelta = CollectiblesRewardBoxView.BG_STAR_ROTATE_SPEED * (deltaTimeMs / 1e3);
    this._rotatingStar.rotation += rotationDelta;
    this._rotatingStar.rotation %= 360;
    this._rotatingStar.invalidate();
  }
  onWindowCloseRequested = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.showNextRewardOrClose();
    }
  }, "onWindowCloseRequested");
  showNextRewardOrClose() {
    let reward = this._rewardQueue.shift() ?? null;
    if (reward != null) {
      this.populateRewardItem(reward);
      return;
    }
    this.hideWindow();
  }
  hideWindow() {
    if (this._windowManager == null || this._window == null || this._window.parent == null) return;
    this._windowManager.getDesktop(2)?.removeChild(this._window);
  }
  populateRewardItem(baseItemWrapper) {
    let productImage = this.productImage;
    if (productImage != null) {
      productImage.productInfo = baseItemWrapper;
    }
    this.setWindowColors(baseItemWrapper.baseItem.rarity);
    if (this.productNameText != null) {
      this.productNameText.caption = this._controller?.getProductName(baseItemWrapper) ?? "unknown";
    }
    if (this.rarityText != null) {
      this.rarityText.text = baseItemWrapper.baseItem.rarity.toUpperCase();
    }
  }
  setWindowColors(rarity) {
    let rarityColor = CollectibleRarity.getRarityColor(rarity);
    if (this._window != null) {
      this._window.color = rarityColor;
    }
    if (this.background != null) {
      this.background.color = rarityColor;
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
