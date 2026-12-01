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
  _landingView = false;
  _extensionWindows = [];
  _windowManager;
  _extraMargin = 0;
  constructor(e, t) {
    this._toolbar = t;
    this._windowManager = e;
    let r = t.assets.getAssetByName("extension_grid_xml");
    if (r != null) {
      this._extensionListWindow = e.buildFromXML(r.content, 1);
    }
    if (this._extensionListWindow == null) {
      t.context.error("Unable to initialize toolbar extension view window from XML.", false);
      return;
    }
    this._extensionListWindow.x =
      this._extensionListWindow.desktop.width -
      this._extensionListWindow.width -
      ExtensionView.MARGIN -
      this.extraMargin;
    this._extensionListWindow.y = ExtensionView.MARGIN;
    this._extensionListWindow.visible = true;
  }
  get visible() {
    return this._extensionListWindow?.visible ?? false;
  }
  set visible(e) {
    if (this._extensionListWindow != null) {
      this._extensionListWindow.visible = e;
    }
  }
  get screenHeight() {
    return this._extensionListWindow == null ? 0 : this._extensionListWindow.height + this._extensionListWindow.y;
  }
  get landingView() {
    return this._landingView;
  }
  set landingView(e) {
    this._landingView = e;
    this.refreshItemWindow();
  }
  get extraMargin() {
    return this._extraMargin;
  }
  set extraMargin(e) {
    this._extraMargin = e;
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
      for (let e of this._items.getKeys()) this.detachExtension(e);
      this._extensionListWindow?.dispose();
      this._extensionListWindow = null;
      this._extensionWindows = [];
      this._toolbar = null;
      this._windowManager = null;
      this._items.dispose();
      this._disposed = true;
    }
  }
  attachExtension(e, t, r = -1, a = null) {
    if (!(this._disposed || this._items.getValue(e) != null)) {
      this._items.add(e, t);
      r = a != null ? this.resolveIndex(a) : r;
      if (r === -1) {
        this._extensionWindows.push(t);
      } else {
        this._extensionWindows.splice(r, 0, t);
      }
      if (this._extensionListWindow != null) {
        this._toolbar?.createAndAttachDimmerWindow(t);
        this.refreshItemWindow();
      }
      this.queueResizeEvent();
    }
  }
  detachExtension(e) {
    if (this._disposed) return;
    let t = this._items.getValue(e);
    if (t != null) {
      let r = this._extensionWindows.indexOf(t);
      if (r >= 0) {
        this._extensionWindows.splice(r, 1);
      }
      if (this._extensionListWindow != null) {
        this._toolbar?.removeDimmer(t);
        this.refreshItemWindow();
      }
    }
    this._items.remove(e);
    this.queueResizeEvent();
  }
  hasExtension(e) {
    return this._items.getValue(e) != null;
  }
  refreshItemWindow() {
    if (this._extensionListWindow != null) {
      this._extensionListWindow.removeListItems();
      this._extensionListWindow.y = ExtensionView.MARGIN;
      for (let e of this._extensionWindows) {
        let t = this.getKeyForWindow(e);
        if (
          t.startsWith(ToolbarDisplayExtensionIds.NEW_FEATURE) ||
          t.startsWith(ToolbarDisplayExtensionIds.SEASONAL_CURRENCY_EXTENSION_ID)
        ) {
          this._extensionListWindow.addListItem(e);
          continue;
        }
        switch (t) {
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
            this._extensionListWindow.addListItem(e);
            break;
          case ToolbarDisplayExtensionIds.PURSE:
            this._extensionListWindow.addListItem(e);
            this._extensionListWindow.y = ExtensionView.MARGIN + ExtensionView.PURSE_EXTENSION_OFFSET;
            break;
          default:
            if (!this._landingView) {
              this._extensionListWindow.addListItem(e);
            }
            break;
        }
      }
      this._extensionListWindow.arrangeListItems();
      this._extensionListWindow.invalidate();
    }
  }
  removeDimmers() {
    for (let e of this._extensionWindows) this._toolbar?.removeDimmer(e);
  }
  getIconLocation(e) {
    let t = null;
    if (e === HabboToolbarIconEnum.EXT_GROUP) {
      t = this._items.getValue("room_group_info") ?? null;
    }
    if (t != null && t.visible) {
      let r = new FlashRectangle();
      t.getGlobalRectangle(r);
      return r;
    }
    return null;
  }
  getIcon(e) {
    return e === HabboToolbarIconEnum.EXT_GROUP ? (this._items.getValue("room_group_info") ?? null) : null;
  }
  getKeyForWindow(e) {
    let r = this._items.getValues().indexOf(e);
    return r >= 0 ? (this._items.getKeys()[r] ?? "") : "";
  }
  resolveIndex(e) {
    for (let t = 0; t < this._extensionWindows.length; t++) if (e.includes(this._extensionWindows[t].name)) return t;
    return -1;
  }
  queueResizeEvent() {
    let e = new Timer(25, 1);
    e.addEventListener(TimerEvent.TIMER_COMPLETE, this.onResizeTimer);
    e.start();
  }
  onResizeTimer = __name((e) => {
    this._toolbar?.events.dispatchEvent?.(new ExtensionViewEvent(ExtensionViewEvent.EXTENSION_VIEW_RESIZED));
  }, "onResizeTimer");
};
