var ExtraInfoViewManager = class ExtraInfoViewManager {
  constructor(widget, catalog) {
    this._widget = widget;
    this._catalog = catalog;
    this._catalog.registerUpdateReceiver(this, 10);
  }
  static {
    __name(this, "ExtraInfoViewManager");
  }
  static SLIDE_ANIMATION_LENGTH = 0.5;
  static MAX_ANIM_Y_OFFSET = 28;
  _items = new Map();
  _nextItemId = 0;
  _disposed = false;
  _elapsedSeconds = 0;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._catalog.removeUpdateReceiver(this);
      for (let item of this._items.values()) item.dispose();
      this._items.clear();
      this._disposed = true;
    }
  }
  clear() {
    for (; (this._widget.window?.numChildren ?? 0) > 0;) this._widget.window?.removeChildAt(0);
    for (let item of this._items.values()) item.dispose();
    this._items.clear();
    this.render();
  }
  addItem(extraInfoItemData) {
    let itemId = this._nextItemId++;
    let item = null;
    switch (extraInfoItemData.type) {
      case ExtraInfoItemData.TYPE_PROMO:
        item = new ExtraInfoPromoItem(this._widget, itemId, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_BUNDLES_INFO_SCREEN:
        item = new ExtraInfoBundlesInfoItem(this._widget, itemId, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_DISCOUNT_VALUE:
        item = new ExtraInfoDiscountValueItem(itemId, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_BONUS_BADGE:
        item = new ExtraInfoBonusBadgeItem(itemId, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_BONUS_ACHIEVEMENT:
        item = new ExtraInfoBonusAchievementItem(itemId, extraInfoItemData, this._catalog);
        break;
    }
    if (item == null) return -1;
    item.creationSeconds = this._elapsedSeconds;
    this._items.set(itemId, item);
    let renderedWindow = item.getRenderedWindow();
    if (renderedWindow != null && this._widget.window != null) {
      renderedWindow.width = this._widget.window.width;
      this._widget.window.addChild(renderedWindow);
      this.sortWindows();
    }
    this.render();
    return item.id;
  }
  removeItem(itemId) {
    let item = this.getItem(itemId);
    if (item != null) {
      item.removalSeconds = this._elapsedSeconds;
      if (item.alignment === ExtraInfoListItem.ALIGN_OVERLAY) {
        this.reallyRemoveItem(item.id);
      }
      this.render();
    }
  }
  getItem(itemId) {
    return this._items.get(itemId) ?? null;
  }
  update(deltaMs) {
    this._elapsedSeconds += deltaMs / 1e3;
    this.render();
  }
  reallyRemoveItem(itemId) {
    let renderedWindow = this.getItem(itemId)?.getRenderedWindow();
    if (renderedWindow != null) {
      this._widget.window?.removeChild(renderedWindow);
    }
    this._items.delete(itemId);
  }
  calculateBounce(startSeconds, reverse = false) {
    return reverse
      ? 1 -
          Math.abs(
            Math.cos(
              ((this._elapsedSeconds - startSeconds) / ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH) * (Math.PI / 2),
            ),
          )
      : 1 -
          Math.abs(
            Math.sin(
              ((this._elapsedSeconds - startSeconds) / ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH) * (Math.PI / 2),
            ),
          );
  }
  render() {
    let topOffset = 0;
    let bottomOffset = this._widget.window?.height ?? 0;
    for (let item of this._items.values()) {
      let renderedWindow = item.getRenderedWindow();
      if (renderedWindow == null) continue;
      let bounce = 0;
      if (this._elapsedSeconds - ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH <= item.creationSeconds) {
        bounce = this.calculateBounce(item.creationSeconds);
      }
      if (
        item.isItemRemoved &&
        ((bounce = this.calculateBounce(item.removalSeconds, true)),
        this._elapsedSeconds > item.removalSeconds + ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH)
      ) {
        this.reallyRemoveItem(item.id);
        break;
      }
      if (item.alignment === ExtraInfoListItem.ALIGN_TOP) {
        renderedWindow.y = topOffset;
        renderedWindow.y -= bounce * Math.min(renderedWindow.height, ExtraInfoViewManager.MAX_ANIM_Y_OFFSET);
        topOffset += renderedWindow.height;
      } else {
        if (item.alignment === ExtraInfoListItem.ALIGN_BOTTOM) {
          renderedWindow.y = bottomOffset - renderedWindow.height;
          renderedWindow.y += bounce * Math.min(renderedWindow.height, ExtraInfoViewManager.MAX_ANIM_Y_OFFSET);
          bottomOffset -= renderedWindow.height;
        } else {
          if (item.alignment === ExtraInfoListItem.ALIGN_OVERLAY) {
            renderedWindow.y = 0;
          }
        }
      }
    }
  }
  sortWindows() {
    let topIndex = (this._widget.window?.numChildren ?? 1) - 1;
    for (let item of this._items.values())
      if (item.alwaysOnTop) {
        let renderedWindow = item.getRenderedWindow();
        if (renderedWindow != null) {
          this._widget.window?.setChildIndex(renderedWindow, topIndex);
        }
      }
  }
};
