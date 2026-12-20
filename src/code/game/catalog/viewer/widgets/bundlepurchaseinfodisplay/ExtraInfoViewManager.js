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
      for (let e of this._items.values()) e.dispose();
      this._items.clear();
      this._disposed = true;
    }
  }
  clear() {
    for (; (this._widget.window?.numChildren ?? 0) > 0;) this._widget.window?.removeChildAt(0);
    for (let e of this._items.values()) e.dispose();
    this._items.clear();
    this.render();
  }
  addItem(extraInfoItemData) {
    let t = this._nextItemId++;
    let r = null;
    switch (extraInfoItemData.type) {
      case ExtraInfoItemData.TYPE_PROMO:
        r = new ExtraInfoPromoItem(this._widget, t, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_BUNDLES_INFO_SCREEN:
        r = new ExtraInfoBundlesInfoItem(this._widget, t, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_DISCOUNT_VALUE:
        r = new ExtraInfoDiscountValueItem(t, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_BONUS_BADGE:
        r = new ExtraInfoBonusBadgeItem(t, extraInfoItemData, this._catalog);
        break;
      case ExtraInfoItemData.TYPE_BONUS_ACHIEVEMENT:
        r = new ExtraInfoBonusAchievementItem(t, extraInfoItemData, this._catalog);
        break;
    }
    if (r == null) return -1;
    r.creationSeconds = this._elapsedSeconds;
    this._items.set(t, r);
    let renderedWindow = r.getRenderedWindow();
    if (renderedWindow != null && this._widget.window != null) {
      renderedWindow.width = this._widget.window.width;
      this._widget.window.addChild(renderedWindow);
      this.sortWindows();
    }
    this.render();
    return r.id;
  }
  removeItem(e) {
    let item = this.getItem(e);
    if (item != null) {
      item.removalSeconds = this._elapsedSeconds;
      if (item.alignment === ExtraInfoListItem.ALIGN_OVERLAY) {
        this.reallyRemoveItem(item.id);
      }
      this.render();
    }
  }
  getItem(e) {
    return this._items.get(e) ?? null;
  }
  update(e) {
    this._elapsedSeconds += e / 1e3;
    this.render();
  }
  reallyRemoveItem(e) {
    let renderedWindow = this.getItem(e)?.getRenderedWindow();
    if (renderedWindow != null) {
      this._widget.window?.removeChild(renderedWindow);
    }
    this._items.delete(e);
  }
  calculateBounce(e, t = false) {
    return t
      ? 1 -
          Math.abs(Math.cos(((this._elapsedSeconds - e) / ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH) * (Math.PI / 2)))
      : 1 -
          Math.abs(
            Math.sin(((this._elapsedSeconds - e) / ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH) * (Math.PI / 2)),
          );
  }
  render() {
    let e = 0;
    let t = this._widget.window?.height ?? 0;
    for (let r of this._items.values()) {
      let renderedWindow = r.getRenderedWindow();
      if (renderedWindow == null) continue;
      let s = 0;
      if (this._elapsedSeconds - ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH <= r.creationSeconds) {
        s = this.calculateBounce(r.creationSeconds);
      }
      if (
        r.isItemRemoved &&
        ((s = this.calculateBounce(r.removalSeconds, true)),
        this._elapsedSeconds > r.removalSeconds + ExtraInfoViewManager.SLIDE_ANIMATION_LENGTH)
      ) {
        this.reallyRemoveItem(r.id);
        break;
      }
      if (r.alignment === ExtraInfoListItem.ALIGN_TOP) {
        renderedWindow.y = e;
        renderedWindow.y -= s * Math.min(renderedWindow.height, ExtraInfoViewManager.MAX_ANIM_Y_OFFSET);
        e += renderedWindow.height;
      } else {
        if (r.alignment === ExtraInfoListItem.ALIGN_BOTTOM) {
          renderedWindow.y = t - renderedWindow.height;
          renderedWindow.y += s * Math.min(renderedWindow.height, ExtraInfoViewManager.MAX_ANIM_Y_OFFSET);
          t -= renderedWindow.height;
        } else {
          if (r.alignment === ExtraInfoListItem.ALIGN_OVERLAY) {
            renderedWindow.y = 0;
          }
        }
      }
    }
  }
  sortWindows() {
    let e = (this._widget.window?.numChildren ?? 1) - 1;
    for (let t of this._items.values())
      if (t.alwaysOnTop) {
        let renderedWindow = t.getRenderedWindow();
        if (renderedWindow != null) {
          this._widget.window?.setChildIndex(renderedWindow, e);
        }
      }
  }
};
