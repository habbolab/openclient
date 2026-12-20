var HabboNotificationViewManager = class HabboNotificationViewManager {
  constructor(notifications, assetSource, windowManager, toolbar, styleConfig, viewConfig) {
    this._notifications = notifications;
    this._assetSource = assetSource;
    this._windowManager = windowManager;
    this._toolbar = toolbar;
    this._styleConfig = styleConfig;
    this._viewConfig = viewConfig;
    this._toolbar?.events?.addEventListener?.(ExtensionViewEvent.EXTENSION_VIEW_RESIZED, this.refreshTopMargin);
    this._notifications.registerUpdateReceiver(this, 2);
  }
  static {
    __name(this, "HabboNotificationViewManager");
  }
  static SPACING = 4;
  _viewItems = [];
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  replaceIcon(badgeImageReadyEvent) {
    for (let t of this._viewItems) t.replaceIcon(badgeImageReadyEvent);
  }
  dispose() {
    for (; this._viewItems.length > 0;) this._viewItems.pop()?.dispose();
    this._assetSource = null;
    this._windowManager = null;
    if (this._styleConfig != null) {
      this._styleConfig.dispose();
      this._styleConfig = null;
    }
    if (this._viewConfig != null) {
      this._viewConfig.dispose();
      this._viewConfig = null;
    }
    if (this._toolbar != null) {
      this._toolbar.events?.removeEventListener?.(ExtensionViewEvent.EXTENSION_VIEW_RESIZED, this.refreshTopMargin);
      this._toolbar = null;
    }
    if (this._notifications != null) {
      this._notifications.removeUpdateReceiver(this);
      this._notifications = null;
    }
    this._disposed = true;
  }
  showItem(notificationItem) {
    if (!this.isSpaceAvailable()) return false;
    if (this.countVisibleItems() >= this.getDuplicateFadeThreshold()) {
      let itemToReplace = this.findItemToReplace(notificationItem);
      itemToReplace?.remove();
    }
    let customLayout = notificationItem.style.customLayout ?? "layout_notification_xml";
    let customView = notificationItem.style.customView;
    let a = customView == null ? this._viewConfig.getValue("view") : this._viewConfig.getValue(customView);
    let habboNotificationItemView = new HabboNotificationItemView(
      this._notifications.localization,
      this._assetSource.getAssetByName(customLayout),
      this._windowManager,
      this._styleConfig,
      a ?? new HabboMap(),
      notificationItem,
    );
    habboNotificationItemView.reposition(this.getNextAvailableVerticalPosition());
    this._viewItems.push(habboNotificationItemView);
    this._viewItems.sort((o, d) => o.verticalPosition - d.verticalPosition);
    return true;
  }
  isSpaceAvailable() {
    return (
      this.getNextAvailableVerticalPosition() + HabboNotificationItemView.MAX_HEIGHT <
      (this._windowManager.getDesktop(0)?.height ?? 0)
    );
  }
  hasNotificationId(e) {
    if (e == null) return false;
    for (let t of this._viewItems) if (t.notificationId === e && !t.readyOrFading) return true;
    return false;
  }
  removeNotificationById(e) {
    if (e != null)
      for (let t of this._viewItems)
        if (t.notificationId === e) {
          t.remove();
        }
  }
  update(e) {
    this.updateVerticalTargets();
    for (let t of this._viewItems) t.update(e);
    for (let t = 0; t < this._viewItems.length; t++) {
      let r = this._viewItems[t];
      if (r?.ready) {
        r.dispose();
        this._viewItems.splice(t, 1);
        t--;
      }
    }
  }
  countVisibleItems() {
    let e = 0;
    for (let t of this._viewItems)
      if (!t.readyOrFading) {
        e++;
      }
    return e;
  }
  getDuplicateFadeThreshold() {
    let visibleCapacity = this.getVisibleCapacity();
    return visibleCapacity <= 0 ? Number.MAX_SAFE_INTEGER : Math.max(4, visibleCapacity * 0.65);
  }
  getVisibleCapacity() {
    if (this._windowManager == null || this._toolbar?.extensionView == null) return 0;
    let e = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    let r = (this._windowManager.getDesktop(0)?.height ?? 0) - e;
    if (r <= 0) return 0;
    let value = this._viewConfig.getValue("view");
    let s = Number(value?.getValue("height") ?? 0);
    if (s <= 0) {
      s = HabboNotificationItemView.MAX_HEIGHT;
    }
    return Math.max(
      0,
      Math.trunc((r + HabboNotificationViewManager.SPACING) / (s + HabboNotificationViewManager.SPACING)),
    );
  }
  findItemToReplace(notificationItem) {
    let t = new Set();
    this.findAllItemsToReplace(notificationItem, this._viewItems.length - 1, t);
    for (let r of this._viewItems) if (t.has(r)) return r;
    return null;
  }
  findAllItemsToReplace(notificationItem, t, r) {
    if (notificationItem != null) {
      for (let i = 0; i <= t; i++) {
        let s = this._viewItems[i];
        if (
          s != null &&
          !s.readyOrFading &&
          s.styleName === notificationItem.style.styleName &&
          s.content === notificationItem.content &&
          !s.staysVisible
        ) {
          r.add(s);
          break;
        }
      }
      if (t >= 2) {
        this.findAllItemsToReplace(this._viewItems[t]?.item ?? null, t - 1, r);
        return;
      }
      if (r.size === 0)
        for (let a of this._viewItems)
          if (!a.readyOrFading && !a.staysVisible) {
            r.add(a);
          }
    }
  }
  updateVerticalTargets() {
    if (this._toolbar?.extensionView == null) return;
    let e = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    for (let t of this._viewItems)
      if (!t.readyOrFading) {
        t.setVerticalTarget(e);
        e += t.height + HabboNotificationViewManager.SPACING;
      }
  }
  getNextAvailableVerticalPosition() {
    if (this._toolbar?.extensionView == null) return HabboNotificationViewManager.SPACING;
    let e = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    if (this._viewItems.length === 0) return e;
    let t = e;
    for (let r of this._viewItems) {
      if (t + r.height < r.verticalPosition) return t;
      t = r.verticalPosition + r.height + HabboNotificationViewManager.SPACING;
    }
    return t;
  }
  refreshTopMargin = __name((e) => {
    if (this._toolbar?.extensionView == null) return;
    let t = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    for (let r of this._viewItems) {
      r.reposition(t);
      t = r.verticalPosition + r.height + HabboNotificationViewManager.SPACING;
    }
  }, "refreshTopMargin");
};
