var RoomToolsToolbarCtrl = class RoomToolsToolbarCtrl extends RoomToolsCtrlBase {
  static {
    __name(this, "RoomToolsToolbarCtrl");
  }
  static TOOLBAR_EXPAND_TARGET_X = 1;
  static ANIMATION_DURATION_MS = 140;
  static ROOM_MOUSE_BLOCK_HANDLE_ID = "room_tools_toolbar";
  static _re78453acfdd60e = "room.zoom.text";
  _roomToolsHistory = null;
  _disposed = false;
  _isAnimating = false;
  _isRegisteredForUpdates = false;
  _expandedBranchOffset = 0;
  _animationStartOffset = 0;
  _animationTargetOffset = 0;
  _animationElapsedMs = 0;
  _zoomControlsUpdated = false;
  _lastZoomText = "";
  _lastCanZoomIn = false;
  _lastCanZoomOut = false;
  _r39afaf846fce13 = __name(() => this._r822a618a8de08b(this._lastZoomText), "_r39afaf846fce13");
  constructor(roomToolsWidget, windowManagerComponent, assetLibraryCollection) {
    super(roomToolsWidget, windowManagerComponent, assetLibraryCollection);
    let content = assetLibraryCollection.getAssetByName("room_tools_toolbar_xml")?.content;
    this._window = content != null ? windowManagerComponent.buildFromXML(content) : null;
    if (this._window != null) {
      this._window.procedure = this.onWindowEvent;
      this._window.addEventListener(WindowMouseEvent.OVER, this.onWindowEvent);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowEvent);
      roomToolsWidget.localizations?.events?.addEventListener?.(
        HabboLocalizationEventType.LANGUAGE_CHANGED,
        this._r39afaf846fce13,
      );
      this._expandedBranchOffset = this.getCollapsedExpandedOffsetX();
      this.updateVisuals();
      this.ensureUpdateRegistration();
    }
  }
  dispose() {
    if (this._disposed) return;
    this.removeUpdateRegistration();
    this.removeRoomMouseBlockRect();
    this._widget?.localizations?.events?.removeEventListener?.(
      HabboLocalizationEventType.LANGUAGE_CHANGED,
      this._r39afaf846fce13,
    );
    this._roomToolsHistory?.dispose();
    this._roomToolsHistory = null;
    this._widget?.windowManager?.getWindowByName("share_room_link")?.dispose();
    super.dispose();
    this._disposed = true;
  }
  get disposed() {
    return this._disposed;
  }
  updateRoomHistoryButtons() {
    if (this._window == null || this._widget == null) return;
    let roomHistory = this._widget.roomHistory;
    if (roomHistory.canGoForward_()) {
      this._window.findChildByName("button_history_forward")?.enable();
    } else {
      this._window.findChildByName("button_history_forward")?.disable();
    }
    if (roomHistory.canGoBack_()) {
      this._window.findChildByName("button_history_back")?.enable();
    } else {
      this._window.findChildByName("button_history_back")?.disable();
    }
    if (roomHistory.length <= 1) {
      this._window.findChildByName("button_history")?.disable();
    } else {
      this._window.findChildByName("button_history")?.enable();
    }
    if (this._roomToolsHistory != null) {
      this._roomToolsHistory.populate(roomHistory.getHistoryView());
      this.updatePosition();
    }
  }
  disableRoomHistoryButtons() {
    this._window?.findChildByName("button_history_forward")?.disable();
    this._window?.findChildByName("button_history_back")?.disable();
  }
  release() {
    if (this._roomToolsHistory != null) {
      this.toggleHistory();
    }
  }
  setChatHistoryButton(e) {
    this.setElementVisible("button_chat_history", e);
  }
  setAchievementsButton(e) {
    this.setElementVisible("button_achievements", e);
  }
  setCameraButton(e) {
    this.setElementVisible("button_camera", e);
  }
  setLikeButton(e) {
    this.setElementVisible("button_like", e);
  }
  setElementVisible(e, t) {
    if (this._window != null) {
      this._window.visible = !this._widget?._rcd3705bdcee63e;
      super.setElementVisible(e, t);
      this.updatePosition();
    }
  }
  set visible(e) {
    if (this._window != null) {
      this._window.visible = e && !this._widget?._rcd3705bdcee63e;
      if (this._window.visible) {
        this.updatePosition();
      } else {
        this.removeRoomMouseBlockRect();
      }
    }
  }
  updatePosition() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("itemlist_buttons");
    let childByName2 = this._window.findChildByName("window_bg");
    let childByName3 = this._window.findChildByName("side_bar_collapse");
    let a = this._window.findChildByName("side_bar_expand");
    let s = this._window.findChildByName("button_collapse");
    let o = this._window.findChildByName("button_expand");
    let d = this._window.findChildByName("arrow_collapse");
    let c = this._window.findChildByName("arrow_expand");
    if (childByName != null && childByName2 != null && childByName3 != null && a != null) {
      let f = 0;
      for (let i = 0; i < childByName.numListItems; i++) {
        let b = childByName.getListItemAt(i);
        if (b?.visible) {
          f += b.height;
        }
      }
      childByName3.height = f;
      childByName3.x = 0;
      a.height = f;
      a.x = 0;
      a.y = 0;
      this._window.height = f;
      childByName.height = f;
      childByName2.height = f;
      if (s != null) {
        s.height = f;
      }
      if (o != null) {
        o.height = f;
      }
      if (d != null) {
        d.y = f * 0.5 - d.height * 0.5;
      }
      if (c != null) {
        c.y = f * 0.5 - c.height * 0.5;
      }
    }
    this._window.position = new FlashPoint(
      RoomToolsCtrlBase.TOOLBAR_X,
      this._window.desktop.height - RoomToolsCtrlBase.DISTANCE_FROM_BOTTOM - this._window.height,
    );
    if (this._roomToolsHistory?.window != null) {
      this._roomToolsHistory.window.position = new FlashPoint(
        this.right - this._roomToolsHistory.window.width,
        this._window.position.y - this._roomToolsHistory.window.height,
      );
    }
    this.updateRoomMouseBlockRect();
  }
  setCollapsed(isCollapsed) {
    if (!(this._isCollapsed === isCollapsed || this._window == null)) {
      this._isCollapsed = isCollapsed;
      this.beginAnimation(this._isCollapsed ? this.getCollapsedExpandedOffsetX() : 0);
    }
  }
  update(e) {
    if (this._isAnimating) {
      this._animationElapsedMs += e;
      let t = Math.min(1, this._animationElapsedMs / RoomToolsToolbarCtrl.ANIMATION_DURATION_MS);
      let r = 1 - Math.pow(1 - t, 3);
      this.applyExpandedBranchOffset(
        this._animationStartOffset + (this._animationTargetOffset - this._animationStartOffset) * r,
      );
      this.updatePosition();
      if (t >= 1) {
        this._isAnimating = false;
        this.applyExpandedBranchOffset(this._animationTargetOffset);
        this.updateVisuals();
      }
    }
    this.updateZoomControls();
  }
  get right() {
    if (this._window == null || !this._window.visible) return 0;
    if (this._isCollapsed && !this._isAnimating) {
      let childByName = this._window.findChildByName("side_bar_expand");
      return childByName != null ? childByName.width + RoomToolsCtrlBase.TOOLBAR_X : 0;
    }
    let e = 0;
    let childByName = this._window.findChildByName("window_bg");
    let childByName2 = this._window.findChildByName("side_bar_expand");
    let childByName3 = this._window.findChildByName("side_bar_collapse");
    if (childByName != null && childByName.visible) {
      e = Math.max(e, Math.round(childByName.x + childByName.width));
    }
    if (childByName2 != null && childByName2.visible) {
      e = Math.max(e, Math.round(childByName2.x + childByName2.width));
    }
    if (childByName3 != null && childByName3.visible) {
      e = Math.max(e, Math.round(childByName3.x + childByName3.width));
    }
    return e + RoomToolsCtrlBase.TOOLBAR_X;
  }
  toggleHistory() {
    if (this._roomToolsHistory != null) {
      this._roomToolsHistory.dispose();
      this._roomToolsHistory = null;
    } else {
      this._roomToolsHistory = new RoomToolsHistory(this._windowManager, this._assets, this.handler);
      this._roomToolsHistory.populate(this._widget?.roomHistory.getHistoryView() ?? []);
      this.updatePosition();
    }
  }
  updateVisuals() {
    if (!(this._window == null || this._window.findChildByName("window_bg") == null)) {
      this._window.findChildByName("window_bg").visible = !this._isCollapsed || this._isAnimating;
      this._window.findChildByName("side_bar_collapse").visible = !this._isCollapsed;
      this._window.findChildByName("side_bar_expand").visible = this._isCollapsed;
      this.applyExpandedBranchOffset(this._expandedBranchOffset);
      this.updatePosition();
      this.updateZoomControls();
    }
  }
  beginAnimation(animationTargetOffset) {
    this._animationStartOffset = this._expandedBranchOffset;
    this._animationTargetOffset = animationTargetOffset;
    this._animationElapsedMs = 0;
    this._isAnimating = this._animationStartOffset !== this._animationTargetOffset;
    this.updateVisuals();
    if (this._isAnimating) {
      this.ensureUpdateRegistration();
      if (!this._isRegisteredForUpdates) {
        this._isAnimating = false;
        this.applyExpandedBranchOffset(animationTargetOffset);
        this.updateVisuals();
      }
    }
  }
  ensureUpdateRegistration() {
    let updateComponent = this.getUpdateComponent();
    if (!this._isRegisteredForUpdates && updateComponent != null) {
      updateComponent.registerUpdateReceiver(this, 1);
      this._isRegisteredForUpdates = true;
    }
  }
  removeUpdateRegistration() {
    let updateComponent = this.getUpdateComponent();
    if (this._isRegisteredForUpdates && updateComponent != null) {
      updateComponent.removeUpdateReceiver(this);
    }
    this._isRegisteredForUpdates = false;
  }
  updateZoomControls() {
    if (this._window == null || this._widget == null) return;
    let e = this._widget.canZoomRoom(1);
    let t = this._widget.canZoomRoom(-1);
    let currentRoomZoomText = this._widget.getCurrentRoomZoomText();
    if (
      this._zoomControlsUpdated &&
      currentRoomZoomText === this._lastZoomText &&
      e === this._lastCanZoomIn &&
      t === this._lastCanZoomOut
    )
      return;
    this._r822a618a8de08b(currentRoomZoomText);
    let childByName = this._window.findChildByName("zoom_in_btn");
    if (childByName != null) {
      if (e) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
    let childByName2 = this._window.findChildByName("zoom_out_btn");
    if (childByName2 != null) {
      if (t) {
        childByName2.enable();
      } else {
        childByName2.disable();
      }
    }
    this._zoomControlsUpdated = true;
    this._lastZoomText = currentRoomZoomText;
    this._lastCanZoomIn = e;
    this._lastCanZoomOut = t;
  }
  _r822a618a8de08b(e) {
    let childByName = this._window?.findChildByName("zoom_text");
    if (childByName == null) return;
    let re78453acfdd60e = RoomToolsToolbarCtrl._re78453acfdd60e;
    let localizations = this._widget?.localizations;
    let s = localizations?._r3d86b014dec240(re78453acfdd60e, "");
    if (localizations != null && s && s !== re78453acfdd60e) {
      localizations.registerParameter(re78453acfdd60e, "zoom_level", e);
    } else {
      childByName.localization = e;
    }
  }
  applyExpandedBranchOffset(expandedBranchOffset) {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("window_bg");
    if (childByName != null) {
      this._expandedBranchOffset = expandedBranchOffset;
      childByName.x = RoomToolsToolbarCtrl.TOOLBAR_EXPAND_TARGET_X + expandedBranchOffset;
    }
  }
  getCollapsedExpandedOffsetX() {
    if (this._window == null) return 0;
    let childByName = this._window.findChildByName("window_bg");
    let childByName2 = this._window.findChildByName("side_bar_expand");
    return childByName == null || childByName2 == null
      ? 0
      : childByName2.width - childByName.width - RoomToolsToolbarCtrl.TOOLBAR_EXPAND_TARGET_X;
  }
  getUpdateComponent() {
    return this.handler?.containerRef?.roomEngine ?? null;
  }
  onWindowEvent = __name((e, t) => {
    if (
      e.type === WindowEvent.WINDOW_EVENT_PARENT_RESIZED &&
      this._window?.parent != null &&
      e.target === this._window.parent
    ) {
      this.updatePosition();
      return;
    }
    if (e.type === WindowMouseEvent.CLICK)
      switch ((this.clearCollapseTimer(), t.name)) {
        case "button_settings":
          this.handler?.toggleRoomInfoWindow();
          break;
        case "zoom_in_btn":
          this._widget?.zoomRoom(1);
          this.updateZoomControls();
          break;
        case "zoom_out_btn":
          this._widget?.zoomRoom(-1);
          this.updateZoomControls();
          break;
        case "button_zoom":
          this._widget?.messageListener?.processWidgetMessage(new RoomWidgetZoomToggleMessage());
          break;
        case "button_collapse":
        case "button_expand":
          this._widget?.setCollapsed(!this._isCollapsed);
          this.handler?.sessionDataManager?.setRoomToolsState(!this._isCollapsed);
          break;
        case "button_history_back":
          this._widget?.goToPreviousRoom();
          break;
        case "button_history_forward":
          this._widget?.goToNextRoom();
          break;
        case "button_history":
          this.toggleHistory();
          break;
        case "button_chat_history":
          this._widget?.freeFlowChat?.toggleVisibility();
          break;
        case "button_achievements":
          this._widget?.handler.containerRef?.roomEngine?.context.createLinkEvent(
            "questengine/achievements/wired_games",
          );
          break;
        case "button_like":
          this.handler?.rateRoom();
          this._window?.findChildByName("button_like")?.disable();
          break;
        case "button_share":
          this.showShareRoomLink();
          break;
        case "button_camera": {
          let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
          habboToolbarEvent.iconName = HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_ROOM_TOOL;
          this.handler?.containerRef?.toolbar?.events.dispatchEvent?.(habboToolbarEvent);
          break;
        }
      }
  }, "onWindowEvent");
  showShareRoomLink() {
    let embedData = this.getEmbedData();
    let t = this._widget?.windowManager?.getWindowByName("share_room_link");
    if (t != null) {
      t.dispose();
      return;
    }
    let content = this._assets?.getAssetByName("share_room_xml")?.content;
    if (content != null) {
      t = this._widget?.windowManager?.buildFromXML(content);
    }
    if (t != null) {
      this.handler?.containerRef?.habboTracking?.trackEventLog("RoomLink", "click", "client.room_link.clicked");
      t.name = "share_room_link";
      t.center();
      t.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, () => t?.dispose());
      t.findChildByName("embed_src_txt").caption = this.getEmbedData();
      t.findChildByName("embed_src_direct_txt").caption = this.getEmbedData(
        "embed_src_direct_txt",
        "${url.prefix}/room/%roomId%",
      );
      let childByName = t.findChildByName("thumbnail_image");
      if (childByName != null) {
        childByName.assetUri = this.getRoomThumbnailUrl() ?? "";
      }
    }
    try {
      System.setClipboard(embedData);
    } catch {}
  }
  getEmbedData(e = "navigator.embed.src", t = "") {
    let r = "";
    let a = "";
    let enteredGuestRoomData = this._widget?.handler.navigator?.enteredGuestRoomData ?? null;
    if (enteredGuestRoomData != null) {
      r = "private";
      a = String(enteredGuestRoomData.flatId);
    }
    let config = this._widget?.handler.containerRef?.config ?? null;
    let property = config?.getProperty("user.hash") ?? "";
    if (this._widget?.localizations?.hasLocalization(e)) {
      this._widget.localizations.registerParameter(e, "roomType", r);
      this._widget.localizations.registerParameter(e, "embedCode", property);
      this._widget.localizations.registerParameter(e, "roomId", a);
    } else if (t !== "") {
      t = t.replace("${url.prefix}", config?.getProperty("url.prefix") ?? "");
      t = t.replace("%roomId%", a);
      return t;
    }
    return this._widget?.localizations?.getLocalization(e, t) ?? t;
  }
  getRoomThumbnailUrl() {
    let enteredGuestRoomData = this._widget?.handler.navigator?.enteredGuestRoomData ?? null;
    if (enteredGuestRoomData == null) return null;
    let config = this._widget?.handler.containerRef?.config ?? null;
    return enteredGuestRoomData.officialRoomPicRef != null
      ? config?.getBoolean("new.navigator.official.room.thumbnails.in.amazon") === true
        ? `${config.getProperty("navigator.thumbnail.url_base")}${enteredGuestRoomData.flatId}.png`
        : `${config?.getProperty("image.library.url") ?? ""}${enteredGuestRoomData.officialRoomPicRef}`
      : `${config?.getProperty("navigator.thumbnail.url_base") ?? ""}${enteredGuestRoomData.flatId}.png`;
  }
  updateRoomMouseBlockRect() {
    if (this._window == null || !this._window.visible || this.handler?.containerRef?.roomEngine == null) {
      this.removeRoomMouseBlockRect();
      return;
    }
    let childByName = this._window.findChildByName("window_bg");
    if (childByName == null || !childByName.visible || childByName.width <= 0 || childByName.height <= 0) {
      this.removeRoomMouseBlockRect();
      return;
    }
    let flashRectangle = new FlashRectangle();
    childByName.getGlobalRectangle(flashRectangle);
    if (flashRectangle.isEmpty()) {
      this.removeRoomMouseBlockRect();
      return;
    }
    this.handler.containerRef.roomEngine.setMouseEventsDisabledRect(
      RoomToolsToolbarCtrl.ROOM_MOUSE_BLOCK_HANDLE_ID,
      flashRectangle,
    );
  }
  removeRoomMouseBlockRect() {
    this.handler?.containerRef?.roomEngine?.removeMouseEventsDisabledRect(
      RoomToolsToolbarCtrl.ROOM_MOUSE_BLOCK_HANDLE_ID,
    );
  }
};
