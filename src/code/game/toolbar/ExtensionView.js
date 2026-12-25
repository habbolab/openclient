var ExtensionView = class ExtensionView {
  static {
    __name(this, "ExtensionView");
  }
  static MARGIN = 3;
  static PURSE_EXTENSION_OFFSET = -8;
  _toolbar;
  _extensionListWindow = null;
  _items = new HabboMap();
  _disposed = false;
  _isExtensionListVisible = true;
  _landingView = false;
  _extensionWindows = [];
  _windowManager;
  _extraMargin = 0;
  constructor(windowManager, toolbar) {
    this._toolbar = toolbar;
    this._windowManager = windowManager;
    let extensionGridXml = toolbar.assets.getAssetByName("extension_grid_xml");
    if (extensionGridXml != null) {
      this._extensionListWindow = windowManager.buildFromXML(extensionGridXml.content, 1);
    }
    if (this._extensionListWindow == null) {
      toolbar.context.error("Unable to initialize toolbar extension view window from XML.", false);
      return;
    }
    this._extensionListWindow.x =
      this._extensionListWindow.desktop.width -
      this._extensionListWindow.width -
      ExtensionView.MARGIN -
      this.extraMargin;
    this._extensionListWindow.y = ExtensionView.MARGIN;
    this.refreshVisibility();
  }
  get visible() {
    return this._extensionListWindow?.visible ?? false;
  }
  set visible(isExtensionListVisible) {
    this._isExtensionListVisible = isExtensionListVisible;
    this.refreshVisibility();
  }
  refreshVisibility() {
    if (this._extensionListWindow != null) {
      this._extensionListWindow.visible = this._isExtensionListVisible;
      this.refreshItemWindow();
      this.queueResizeEvent();
    }
  }
  get screenHeight() {
    return this._extensionListWindow?.visible ? this._extensionListWindow.height + this._extensionListWindow.y : 0;
  }
  get landingView() {
    return this._landingView;
  }
  set landingView(landingView) {
    this._landingView = landingView;
    this.refreshItemWindow();
  }
  get extraMargin() {
    return this._extraMargin;
  }
  set extraMargin(extraMargin) {
    this._extraMargin = extraMargin;
    if (this._extensionListWindow != null) {
      this._extensionListWindow.x =
        this._extensionListWindow.desktop.width -
        this._extensionListWindow.width -
        ExtensionView.MARGIN -
        this.extraMargin;
    }
  }
  dispose() {
    if (!this._disposed) {
      for (let extensionId of this._items.getKeys()) this.detachExtension(extensionId);
      this._extensionListWindow?.dispose();
      this._extensionListWindow = null;
      this._extensionWindows = [];
      this._toolbar = null;
      this._windowManager = null;
      this._items.dispose();
      this._disposed = true;
    }
  }
  attachExtension(extensionId, windowModel, index = -1, insertBeforeNames = null) {
    if (!(this._disposed || this._items.getValue(extensionId) != null)) {
      this._items.add(extensionId, windowModel);
      index = insertBeforeNames != null ? this.resolveIndex(insertBeforeNames) : index;
      if (index === -1) {
        this._extensionWindows.push(windowModel);
      } else {
        this._extensionWindows.splice(index, 0, windowModel);
      }
      if (this._extensionListWindow != null) {
        this._toolbar?.createAndAttachDimmerWindow(windowModel);
        this.refreshItemWindow();
      }
      this.queueResizeEvent();
    }
  }
  detachExtension(extensionId) {
    if (this._disposed) return;
    let value = this._items.getValue(extensionId);
    if (value != null) {
      let index = this._extensionWindows.indexOf(value);
      if (index >= 0) {
        this._extensionWindows.splice(index, 1);
      }
      if (this._extensionListWindow != null) {
        this._toolbar?.removeDimmer(value);
        this.refreshItemWindow();
      }
    }
    this._items.remove(extensionId);
    this.queueResizeEvent();
  }
  hasExtension(extensionId) {
    return this._items.getValue(extensionId) != null;
  }
  refreshItemWindow() {
    if (this._extensionListWindow == null) return;
    this._extensionListWindow.removeListItems();
    this._extensionListWindow.y = ExtensionView.MARGIN;
    let isCinematicCameraActive = this._toolbar?.roomEngine?.isCinematicCameraActive ?? false;
    for (let extensionWindow of this._extensionWindows) {
      let keyForWindow = this.getKeyForWindow(extensionWindow);
      if (!(
        isCinematicCameraActive &&
        keyForWindow !== ToolbarDisplayExtensionIds.PURSE &&
        keyForWindow !== ToolbarDisplayExtensionIds.SETTINGS_EXTENSION_ID
      )) {
        if (
          keyForWindow.startsWith(ToolbarDisplayExtensionIds.NEW_FEATURE) ||
          keyForWindow.startsWith(ToolbarDisplayExtensionIds.SEASONAL_CURRENCY_EXTENSION_ID)
        ) {
          this._extensionListWindow.addListItem(extensionWindow);
          continue;
        }
        switch (keyForWindow) {
          case ToolbarDisplayExtensionIds.LOGOUT_TOOLS:
          case ToolbarDisplayExtensionIds.CREDITS_EXTENSION_ID:
          case ToolbarDisplayExtensionIds.ENGAGEMENT_CURRENCY_EXTENSION_ID:
          case ToolbarDisplayExtensionIds.CLUB_EXTENSION_ID:
          case ToolbarDisplayExtensionIds.TALENT_PROMO_EXTENSION_ID:
          case ToolbarDisplayExtensionIds.CLUB_PROMO:
          case ToolbarDisplayExtensionIds.VIP_QUESTS:
          case ToolbarDisplayExtensionIds.VIDEO_OFFERS:
          case ToolbarDisplayExtensionIds.SETTINGS_EXTENSION_ID:
          case ToolbarDisplayExtensionIds.PHONE_NUMBER:
          case ToolbarDisplayExtensionIds.VERIFICATION_CODE:
          case ToolbarDisplayExtensionIds.RETURN_GIFT:
          case ToolbarDisplayExtensionIds.NEW_FEATURE:
          case ToolbarDisplayExtensionIds.TARGETED_OFFER:
            this._extensionListWindow.addListItem(extensionWindow);
            break;
          case ToolbarDisplayExtensionIds.PURSE:
            this._extensionListWindow.addListItem(extensionWindow);
            this._extensionListWindow.y =
              ExtensionView.MARGIN + (isCinematicCameraActive ? 0 : ExtensionView.PURSE_EXTENSION_OFFSET);
            break;
          default:
            if (!this._landingView) {
              this._extensionListWindow.addListItem(extensionWindow);
            }
            break;
        }
      }
    }
    this._extensionListWindow.arrangeListItems();
    this._extensionListWindow.invalidate();
  }
  removeDimmers() {
    for (let extensionWindow of this._extensionWindows) this._toolbar?.removeDimmer(extensionWindow);
  }
  getIconLocation(iconType) {
    let iconWindow = null;
    if (iconType === HabboToolbarIconEnum.EXT_GROUP) {
      iconWindow = this._items.getValue("room_group_info") ?? null;
    }
    if (iconWindow != null && iconWindow.visible) {
      let flashRectangle = new FlashRectangle();
      iconWindow.getGlobalRectangle(flashRectangle);
      return flashRectangle;
    }
    return null;
  }
  getIcon(iconType) {
    return iconType === HabboToolbarIconEnum.EXT_GROUP ? (this._items.getValue("room_group_info") ?? null) : null;
  }
  getKeyForWindow(windowModel) {
    let index = this._items.getValues().indexOf(windowModel);
    return index >= 0 ? (this._items.getKeys()[index] ?? "") : "";
  }
  resolveIndex(insertBeforeNames) {
    for (let i = 0; i < this._extensionWindows.length; i++)
      if (insertBeforeNames.includes(this._extensionWindows[i].name)) return i;
    return -1;
  }
  queueResizeEvent() {
    let timer = new Timer(25, 1);
    timer.addEventListener(TimerEvent.TIMER_COMPLETE, this.onResizeTimer);
    timer.start();
  }
  onResizeTimer = __name((event) => {
    this._toolbar?.events.dispatchEvent?.(new ExtensionViewEvent(ExtensionViewEvent.EXTENSION_VIEW_RESIZED));
  }, "onResizeTimer");
};
