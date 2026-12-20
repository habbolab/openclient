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
    for (let viewItem of this._viewItems) viewItem.replaceIcon(badgeImageReadyEvent);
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
    let viewConfigValue =
      customView == null ? this._viewConfig.getValue("view") : this._viewConfig.getValue(customView);
    let habboNotificationItemView = new HabboNotificationItemView(
      this._notifications.localization,
      this._assetSource.getAssetByName(customLayout),
      this._windowManager,
      this._styleConfig,
      viewConfigValue ?? new HabboMap(),
      notificationItem,
    );
    habboNotificationItemView.reposition(this.getNextAvailableVerticalPosition());
    this._viewItems.push(habboNotificationItemView);
    this._viewItems.sort((first, second) => first.verticalPosition - second.verticalPosition);
    return true;
  }
  isSpaceAvailable() {
    return (
      this.getNextAvailableVerticalPosition() + HabboNotificationItemView.MAX_HEIGHT <
      (this._windowManager.getDesktop(0)?.height ?? 0)
    );
  }
  hasNotificationId(notificationId) {
    if (notificationId == null) return false;
    for (let viewItem of this._viewItems)
      if (viewItem.notificationId === notificationId && !viewItem.readyOrFading) return true;
    return false;
  }
  removeNotificationById(notificationId) {
    if (notificationId != null)
      for (let viewItem of this._viewItems)
        if (viewItem.notificationId === notificationId) {
          viewItem.remove();
        }
  }
  update(deltaTime) {
    this.updateVerticalTargets();
    for (let viewItem of this._viewItems) viewItem.update(deltaTime);
    for (let index = 0; index < this._viewItems.length; index++) {
      let viewItem = this._viewItems[index];
      if (viewItem?.ready) {
        viewItem.dispose();
        this._viewItems.splice(index, 1);
        index--;
      }
    }
  }
  countVisibleItems() {
    let count = 0;
    for (let viewItem of this._viewItems)
      if (!viewItem.readyOrFading) {
        count++;
      }
    return count;
  }
  getDuplicateFadeThreshold() {
    let visibleCapacity = this.getVisibleCapacity();
    return visibleCapacity <= 0 ? Number.MAX_SAFE_INTEGER : Math.max(4, visibleCapacity * 0.65);
  }
  getVisibleCapacity() {
    if (this._windowManager == null || this._toolbar?.extensionView == null) return 0;
    let topOffset = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    let availableHeight = (this._windowManager.getDesktop(0)?.height ?? 0) - topOffset;
    if (availableHeight <= 0) return 0;
    let value = this._viewConfig.getValue("view");
    let itemHeight = Number(value?.getValue("height") ?? 0);
    if (itemHeight <= 0) {
      itemHeight = HabboNotificationItemView.MAX_HEIGHT;
    }
    return Math.max(
      0,
      Math.trunc(
        (availableHeight + HabboNotificationViewManager.SPACING) / (itemHeight + HabboNotificationViewManager.SPACING),
      ),
    );
  }
  findItemToReplace(notificationItem) {
    let itemsToReplace = new Set();
    this.findAllItemsToReplace(notificationItem, this._viewItems.length - 1, itemsToReplace);
    for (let viewItem of this._viewItems) if (itemsToReplace.has(viewItem)) return viewItem;
    return null;
  }
  findAllItemsToReplace(notificationItem, lastIndex, itemsToReplace) {
    if (notificationItem != null) {
      for (let i = 0; i <= lastIndex; i++) {
        let candidate = this._viewItems[i];
        if (
          candidate != null &&
          !candidate.readyOrFading &&
          candidate.styleName === notificationItem.style.styleName &&
          candidate.content === notificationItem.content &&
          !candidate.staysVisible
        ) {
          itemsToReplace.add(candidate);
          break;
        }
      }
      if (lastIndex >= 2) {
        this.findAllItemsToReplace(this._viewItems[lastIndex]?.item ?? null, lastIndex - 1, itemsToReplace);
        return;
      }
      if (itemsToReplace.size === 0)
        for (let viewItem of this._viewItems)
          if (!viewItem.readyOrFading && !viewItem.staysVisible) {
            itemsToReplace.add(viewItem);
          }
    }
  }
  updateVerticalTargets() {
    if (this._toolbar?.extensionView == null) return;
    let verticalOffset = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    for (let viewItem of this._viewItems)
      if (!viewItem.readyOrFading) {
        viewItem.setVerticalTarget(verticalOffset);
        verticalOffset += viewItem.height + HabboNotificationViewManager.SPACING;
      }
  }
  getNextAvailableVerticalPosition() {
    if (this._toolbar?.extensionView == null) return HabboNotificationViewManager.SPACING;
    let topPosition = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    if (this._viewItems.length === 0) return topPosition;
    let position = topPosition;
    for (let viewItem of this._viewItems) {
      if (position + viewItem.height < viewItem.verticalPosition) return position;
      position = viewItem.verticalPosition + viewItem.height + HabboNotificationViewManager.SPACING;
    }
    return position;
  }
  refreshTopMargin = __name((event) => {
    if (this._toolbar?.extensionView == null) return;
    let verticalPosition = this._toolbar.extensionView.screenHeight + HabboNotificationViewManager.SPACING;
    for (let viewItem of this._viewItems) {
      viewItem.reposition(verticalPosition);
      verticalPosition = viewItem.verticalPosition + viewItem.height + HabboNotificationViewManager.SPACING;
    }
  }, "refreshTopMargin");
};
