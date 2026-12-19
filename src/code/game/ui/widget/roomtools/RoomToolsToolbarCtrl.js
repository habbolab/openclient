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
  constructor(e, t, r) {
    super(e, t, r);
    let a = r.getAssetByName("room_tools_toolbar_xml")?.content;
    this._window = a != null ? t.buildFromXML(a) : null;
    if (this._window != null) {
      this._window.procedure = this.onWindowEvent;
      this._window.addEventListener(WindowMouseEvent.OVER, this.onWindowEvent);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onWindowEvent);
      e.localizations?.events?.addEventListener?.(HabboLocalizationEventType._r34470928c1c677, this._r39afaf846fce13);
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
      HabboLocalizationEventType._r34470928c1c677,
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
    let e = this._widget.roomHistory;
    if (e.canGoForward_()) {
      this._window.findChildByName("button_history_forward")?.enable();
    } else {
      this._window.findChildByName("button_history_forward")?.disable();
    }
    if (e.canGoBack_()) {
      this._window.findChildByName("button_history_back")?.enable();
    } else {
      this._window.findChildByName("button_history_back")?.disable();
    }
    if (e.length <= 1) {
      this._window.findChildByName("button_history")?.disable();
    } else {
      this._window.findChildByName("button_history")?.enable();
    }
    if (this._roomToolsHistory != null) {
      this._roomToolsHistory.populate(e.getHistoryView());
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
    let e = this._window.findChildByName("itemlist_buttons");
    let t = this._window.findChildByName("window_bg");
    let r = this._window.findChildByName("side_bar_collapse");
    let a = this._window.findChildByName("side_bar_expand");
    let s = this._window.findChildByName("button_collapse");
    let o = this._window.findChildByName("button_expand");
    let d = this._window.findChildByName("arrow_collapse");
    let c = this._window.findChildByName("arrow_expand");
    if (e != null && t != null && r != null && a != null) {
      let f = 0;
      for (let l = 0; l < e.numListItems; l++) {
        let b = e.getListItemAt(l);
        if (b?.visible) {
          f += b.height;
        }
      }
      r.height = f;
      r.x = 0;
      a.height = f;
      a.x = 0;
      a.y = 0;
      this._window.height = f;
      e.height = f;
      t.height = f;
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
  setCollapsed(e) {
    if (!(this._isCollapsed === e || this._window == null)) {
      this._isCollapsed = e;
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
      let s = this._window.findChildByName("side_bar_expand");
      return s != null ? s.width + RoomToolsCtrlBase.TOOLBAR_X : 0;
    }
    let e = 0;
    let t = this._window.findChildByName("window_bg");
    let r = this._window.findChildByName("side_bar_expand");
    let a = this._window.findChildByName("side_bar_collapse");
    if (t != null && t.visible) {
      e = Math.max(e, Math.round(t.x + t.width));
    }
    if (r != null && r.visible) {
      e = Math.max(e, Math.round(r.x + r.width));
    }
    if (a != null && a.visible) {
      e = Math.max(e, Math.round(a.x + a.width));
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
  beginAnimation(e) {
    this._animationStartOffset = this._expandedBranchOffset;
    this._animationTargetOffset = e;
    this._animationElapsedMs = 0;
    this._isAnimating = this._animationStartOffset !== this._animationTargetOffset;
    this.updateVisuals();
    if (this._isAnimating) {
      this.ensureUpdateRegistration();
      if (!this._isRegisteredForUpdates) {
        this._isAnimating = false;
        this.applyExpandedBranchOffset(e);
        this.updateVisuals();
      }
    }
  }
  ensureUpdateRegistration() {
    let e = this.getUpdateComponent();
    if (!this._isRegisteredForUpdates && e != null) {
      e.registerUpdateReceiver(this, 1);
      this._isRegisteredForUpdates = true;
    }
  }
  removeUpdateRegistration() {
    let e = this.getUpdateComponent();
    if (this._isRegisteredForUpdates && e != null) {
      e.removeUpdateReceiver(this);
    }
    this._isRegisteredForUpdates = false;
  }
  updateZoomControls() {
    if (this._window == null || this._widget == null) return;
    let e = this._widget.canZoomRoom(1);
    let t = this._widget.canZoomRoom(-1);
    let r = this._widget.getCurrentRoomZoomText();
    if (
      this._zoomControlsUpdated &&
      r === this._lastZoomText &&
      e === this._lastCanZoomIn &&
      t === this._lastCanZoomOut
    )
      return;
    this._r822a618a8de08b(r);
    let a = this._window.findChildByName("zoom_in_btn");
    if (a != null) {
      if (e) {
        a.enable();
      } else {
        a.disable();
      }
    }
    let s = this._window.findChildByName("zoom_out_btn");
    if (s != null) {
      if (t) {
        s.enable();
      } else {
        s.disable();
      }
    }
    this._zoomControlsUpdated = true;
    this._lastZoomText = r;
    this._lastCanZoomIn = e;
    this._lastCanZoomOut = t;
  }
  _r822a618a8de08b(e) {
    let t = this._window?.findChildByName("zoom_text");
    if (t == null) return;
    let r = RoomToolsToolbarCtrl._re78453acfdd60e;
    let a = this._widget?.localizations;
    let s = a?._r3d86b014dec240(r, "");
    if (a != null && s && s !== r) {
      a.registerParameter(r, "zoom_level", e);
    } else {
      t.localization = e;
    }
  }
  applyExpandedBranchOffset(e) {
    if (this._window == null) return;
    let t = this._window.findChildByName("window_bg");
    if (t != null) {
      this._expandedBranchOffset = e;
      t.x = RoomToolsToolbarCtrl.TOOLBAR_EXPAND_TARGET_X + e;
    }
  }
  getCollapsedExpandedOffsetX() {
    if (this._window == null) return 0;
    let e = this._window.findChildByName("window_bg");
    let t = this._window.findChildByName("side_bar_expand");
    return e == null || t == null ? 0 : t.width - e.width - RoomToolsToolbarCtrl.TOOLBAR_EXPAND_TARGET_X;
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
          let r = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
          r.iconName = HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_ROOM_TOOL;
          this.handler?.containerRef?.toolbar?.events.dispatchEvent?.(r);
          break;
        }
      }
  }, "onWindowEvent");
  showShareRoomLink() {
    let e = this.getEmbedData();
    let t = this._widget?.windowManager?.getWindowByName("share_room_link");
    if (t != null) {
      t.dispose();
      return;
    }
    let r = this._assets?.getAssetByName("share_room_xml")?.content;
    if (r != null) {
      t = this._widget?.windowManager?.buildFromXML(r);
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
      let a = t.findChildByName("thumbnail_image");
      if (a != null) {
        a.assetUri = this.getRoomThumbnailUrl() ?? "";
      }
    }
    try {
      System.setClipboard(e);
    } catch {}
  }
  getEmbedData(e = "navigator.embed.src", t = "") {
    let r = "";
    let a = "";
    let s = this._widget?.handler.navigator?.enteredGuestRoomData ?? null;
    if (s != null) {
      r = "private";
      a = String(s.flatId);
    }
    let o = this._widget?.handler.containerRef?.config ?? null;
    let d = o?.getProperty("user.hash") ?? "";
    if (this._widget?.localizations?.hasLocalization(e)) {
      this._widget.localizations.registerParameter(e, "roomType", r);
      this._widget.localizations.registerParameter(e, "embedCode", d);
      this._widget.localizations.registerParameter(e, "roomId", a);
    } else if (t !== "") {
      t = t.replace("${url.prefix}", o?.getProperty("url.prefix") ?? "");
      t = t.replace("%roomId%", a);
      return t;
    }
    return this._widget?.localizations?.getLocalization(e, t) ?? t;
  }
  getRoomThumbnailUrl() {
    let e = this._widget?.handler.navigator?.enteredGuestRoomData ?? null;
    if (e == null) return null;
    let t = this._widget?.handler.containerRef?.config ?? null;
    return e.officialRoomPicRef != null
      ? t?.getBoolean("new.navigator.official.room.thumbnails.in.amazon") === true
        ? `${t.getProperty("navigator.thumbnail.url_base")}${e.flatId}.png`
        : `${t?.getProperty("image.library.url") ?? ""}${e.officialRoomPicRef}`
      : `${t?.getProperty("navigator.thumbnail.url_base") ?? ""}${e.flatId}.png`;
  }
  updateRoomMouseBlockRect() {
    if (this._window == null || !this._window.visible || this.handler?.containerRef?.roomEngine == null) {
      this.removeRoomMouseBlockRect();
      return;
    }
    let e = this._window.findChildByName("window_bg");
    if (e == null || !e.visible || e.width <= 0 || e.height <= 0) {
      this.removeRoomMouseBlockRect();
      return;
    }
    let t = new FlashRectangle();
    e.getGlobalRectangle(t);
    if (t.isEmpty()) {
      this.removeRoomMouseBlockRect();
      return;
    }
    this.handler.containerRef.roomEngine.setMouseEventsDisabledRect(RoomToolsToolbarCtrl.ROOM_MOUSE_BLOCK_HANDLE_ID, t);
  }
  removeRoomMouseBlockRect() {
    this.handler?.containerRef?.roomEngine?.removeMouseEventsDisabledRect(
      RoomToolsToolbarCtrl.ROOM_MOUSE_BLOCK_HANDLE_ID,
    );
  }
};
