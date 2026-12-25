var RoomToolsToolbarCtrl = class RoomToolsToolbarCtrl extends RoomToolsCtrlBase {
  static {
    __name(this, "RoomToolsToolbarCtrl");
  }
  static TOOLBAR_EXPAND_TARGET_X = 1;
  static ANIMATION_DURATION_MS = 140;
  static ROOM_MOUSE_BLOCK_HANDLE_ID = "room_tools_toolbar";
  static ZOOM_TEXT_LOCALIZATION_KEY = "room.zoom.text";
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
  onLanguageChanged = __name(() => this.updateZoomText(this._lastZoomText), "onLanguageChanged");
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
        this.onLanguageChanged,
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
      this.onLanguageChanged,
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
  setChatHistoryButton(visible) {
    this.setElementVisible("button_chat_history", visible);
  }
  setAchievementsButton(visible) {
    this.setElementVisible("button_achievements", visible);
  }
  setCameraButton(visible) {
    this.setElementVisible("button_camera", visible);
  }
  setLikeButton(visible) {
    this.setElementVisible("button_like", visible);
  }
  setElementVisible(name, visible) {
    if (this._window != null) {
      this._window.visible = !this._widget?.isCinematicCameraActive;
      super.setElementVisible(name, visible);
      this.updatePosition();
    }
  }
  set visible(visible) {
    if (this._window != null) {
      this._window.visible = visible && !this._widget?.isCinematicCameraActive;
      if (this._window.visible) {
        this.updatePosition();
      } else {
        this.removeRoomMouseBlockRect();
      }
    }
  }
  updatePosition() {
    if (this._window == null) return;
    let itemlistButtons = this._window.findChildByName("itemlist_buttons");
    let windowBackground = this._window.findChildByName("window_bg");
    let sideBarCollapse = this._window.findChildByName("side_bar_collapse");
    let sideBarExpand = this._window.findChildByName("side_bar_expand");
    let buttonCollapse = this._window.findChildByName("button_collapse");
    let buttonExpand = this._window.findChildByName("button_expand");
    let arrowCollapse = this._window.findChildByName("arrow_collapse");
    let arrowExpand = this._window.findChildByName("arrow_expand");
    if (itemlistButtons != null && windowBackground != null && sideBarCollapse != null && sideBarExpand != null) {
      let totalHeight = 0;
      for (let i = 0; i < itemlistButtons.numListItems; i++) {
        let listItem = itemlistButtons.getListItemAt(i);
        if (listItem?.visible) {
          totalHeight += listItem.height;
        }
      }
      sideBarCollapse.height = totalHeight;
      sideBarCollapse.x = 0;
      sideBarExpand.height = totalHeight;
      sideBarExpand.x = 0;
      sideBarExpand.y = 0;
      this._window.height = totalHeight;
      itemlistButtons.height = totalHeight;
      windowBackground.height = totalHeight;
      if (buttonCollapse != null) {
        buttonCollapse.height = totalHeight;
      }
      if (buttonExpand != null) {
        buttonExpand.height = totalHeight;
      }
      if (arrowCollapse != null) {
        arrowCollapse.y = totalHeight * 0.5 - arrowCollapse.height * 0.5;
      }
      if (arrowExpand != null) {
        arrowExpand.y = totalHeight * 0.5 - arrowExpand.height * 0.5;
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
  update(deltaMs) {
    if (this._isAnimating) {
      this._animationElapsedMs += deltaMs;
      let progress = Math.min(1, this._animationElapsedMs / RoomToolsToolbarCtrl.ANIMATION_DURATION_MS);
      let eased = 1 - Math.pow(1 - progress, 3);
      this.applyExpandedBranchOffset(
        this._animationStartOffset + (this._animationTargetOffset - this._animationStartOffset) * eased,
      );
      this.updatePosition();
      if (progress >= 1) {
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
      let sideBarExpand = this._window.findChildByName("side_bar_expand");
      return sideBarExpand != null ? sideBarExpand.width + RoomToolsCtrlBase.TOOLBAR_X : 0;
    }
    let right = 0;
    let windowBackground = this._window.findChildByName("window_bg");
    let sideBarExpand = this._window.findChildByName("side_bar_expand");
    let sideBarCollapse = this._window.findChildByName("side_bar_collapse");
    if (windowBackground != null && windowBackground.visible) {
      right = Math.max(right, Math.round(windowBackground.x + windowBackground.width));
    }
    if (sideBarExpand != null && sideBarExpand.visible) {
      right = Math.max(right, Math.round(sideBarExpand.x + sideBarExpand.width));
    }
    if (sideBarCollapse != null && sideBarCollapse.visible) {
      right = Math.max(right, Math.round(sideBarCollapse.x + sideBarCollapse.width));
    }
    return right + RoomToolsCtrlBase.TOOLBAR_X;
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
    let canZoomIn = this._widget.canZoomRoom(1);
    let canZoomOut = this._widget.canZoomRoom(-1);
    let currentRoomZoomText = this._widget.getCurrentRoomZoomText();
    if (
      this._zoomControlsUpdated &&
      currentRoomZoomText === this._lastZoomText &&
      canZoomIn === this._lastCanZoomIn &&
      canZoomOut === this._lastCanZoomOut
    )
      return;
    this.updateZoomText(currentRoomZoomText);
    let zoomInButton = this._window.findChildByName("zoom_in_btn");
    if (zoomInButton != null) {
      if (canZoomIn) {
        zoomInButton.enable();
      } else {
        zoomInButton.disable();
      }
    }
    let zoomOutButton = this._window.findChildByName("zoom_out_btn");
    if (zoomOutButton != null) {
      if (canZoomOut) {
        zoomOutButton.enable();
      } else {
        zoomOutButton.disable();
      }
    }
    this._zoomControlsUpdated = true;
    this._lastZoomText = currentRoomZoomText;
    this._lastCanZoomIn = canZoomIn;
    this._lastCanZoomOut = canZoomOut;
  }
  updateZoomText(zoomText) {
    let zoomTextElement = this._window?.findChildByName("zoom_text");
    if (zoomTextElement == null) return;
    let ZOOM_TEXT_LOCALIZATION_KEY = RoomToolsToolbarCtrl.ZOOM_TEXT_LOCALIZATION_KEY;
    let localizations = this._widget?.localizations;
    let localizedText = localizations?.getLanguageLocalization(ZOOM_TEXT_LOCALIZATION_KEY, "");
    if (localizations != null && localizedText && localizedText !== ZOOM_TEXT_LOCALIZATION_KEY) {
      localizations.registerParameter(ZOOM_TEXT_LOCALIZATION_KEY, "zoom_level", zoomText);
    } else {
      zoomTextElement.localization = zoomText;
    }
  }
  applyExpandedBranchOffset(expandedBranchOffset) {
    if (this._window == null) return;
    let windowBackground = this._window.findChildByName("window_bg");
    if (windowBackground != null) {
      this._expandedBranchOffset = expandedBranchOffset;
      windowBackground.x = RoomToolsToolbarCtrl.TOOLBAR_EXPAND_TARGET_X + expandedBranchOffset;
    }
  }
  getCollapsedExpandedOffsetX() {
    if (this._window == null) return 0;
    let windowBackground = this._window.findChildByName("window_bg");
    let sideBarExpand = this._window.findChildByName("side_bar_expand");
    return windowBackground == null || sideBarExpand == null
      ? 0
      : sideBarExpand.width - windowBackground.width - RoomToolsToolbarCtrl.TOOLBAR_EXPAND_TARGET_X;
  }
  getUpdateComponent() {
    return this.handler?.containerRef?.roomEngine ?? null;
  }
  onWindowEvent = __name((event, target) => {
    if (
      event.type === WindowEvent.WINDOW_EVENT_PARENT_RESIZED &&
      this._window?.parent != null &&
      event.target === this._window.parent
    ) {
      this.updatePosition();
      return;
    }
    if (event.type === WindowMouseEvent.CLICK)
      switch ((this.clearCollapseTimer(), target.name)) {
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
    let shareWindow = this._widget?.windowManager?.getWindowByName("share_room_link");
    if (shareWindow != null) {
      shareWindow.dispose();
      return;
    }
    let content = this._assets?.getAssetByName("share_room_xml")?.content;
    if (content != null) {
      shareWindow = this._widget?.windowManager?.buildFromXML(content);
    }
    if (shareWindow != null) {
      this.handler?.containerRef?.habboTracking?.trackEventLog("RoomLink", "click", "client.room_link.clicked");
      shareWindow.name = "share_room_link";
      shareWindow.center();
      shareWindow.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, () => shareWindow?.dispose());
      shareWindow.findChildByName("embed_src_txt").caption = this.getEmbedData();
      shareWindow.findChildByName("embed_src_direct_txt").caption = this.getEmbedData(
        "embed_src_direct_txt",
        "${url.prefix}/room/%roomId%",
      );
      let thumbnailImage = shareWindow.findChildByName("thumbnail_image");
      if (thumbnailImage != null) {
        thumbnailImage.assetUri = this.getRoomThumbnailUrl() ?? "";
      }
    }
    try {
      System.setClipboard(embedData);
    } catch {}
  }
  getEmbedData(key = "navigator.embed.src", fallback = "") {
    let roomType = "";
    let roomId = "";
    let enteredGuestRoomData = this._widget?.handler.navigator?.enteredGuestRoomData ?? null;
    if (enteredGuestRoomData != null) {
      roomType = "private";
      roomId = String(enteredGuestRoomData.flatId);
    }
    let config = this._widget?.handler.containerRef?.config ?? null;
    let property = config?.getProperty("user.hash") ?? "";
    if (this._widget?.localizations?.hasLocalization(key)) {
      this._widget.localizations.registerParameter(key, "roomType", roomType);
      this._widget.localizations.registerParameter(key, "embedCode", property);
      this._widget.localizations.registerParameter(key, "roomId", roomId);
    } else if (fallback !== "") {
      fallback = fallback.replace("${url.prefix}", config?.getProperty("url.prefix") ?? "");
      fallback = fallback.replace("%roomId%", roomId);
      return fallback;
    }
    return this._widget?.localizations?.getLocalization(key, fallback) ?? fallback;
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
    let windowBackground = this._window.findChildByName("window_bg");
    if (
      windowBackground == null ||
      !windowBackground.visible ||
      windowBackground.width <= 0 ||
      windowBackground.height <= 0
    ) {
      this.removeRoomMouseBlockRect();
      return;
    }
    let flashRectangle = new FlashRectangle();
    windowBackground.getGlobalRectangle(flashRectangle);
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
