var ChatHistoryTray = class ChatHistoryTray {
  constructor(component, scrollView) {
    this._component = component;
    this._scrollView = scrollView;
    this._rootDisplayObject = new FlashSprite();
    this._trayBarBitmap = new Bitmap();
    this._trayBarBitmap.bitmapData =
      this._component.assets?.getAssetByName("tray_bar")?.content ?? new BitmapData(8, 8, true, 4278190080);
    this._trayBarBitmap.width = this._trayBarBitmap.bitmapData.width;
    this._trayBarBitmap.height = 0;
    this._trayBarBitmap.scaleX = 1;
    this._trayBarBitmap.x = -this._trayBarBitmap.bitmapData.width;
    this._trayHandleBitmap = new Bitmap();
    this._trayHandleBitmap.bitmapData =
      this._component.assets?.getAssetByName("tray_handle_open")?.content ?? new BitmapData(8, 8, true, 4294967295);
    this._trayHandleBitmap.scaleX = 1;
    this._trayHandleBitmap.scaleY = 1;
    this._trayHandleBitmap.x = -ChatHistoryLayoutEnum.TRAY_HANDLE_INLET_LEFT;
    this._trayHandleBitmap.y = 350;
    this._trayHandleBitmap.visible = false;
    this._tabHandleHitArea = this._component.windowManager.createWindow(
      ChatHistoryTray.ROOM_MOUSE_BLOCK_HANDLE_ID,
      "",
      WindowType.WINDOW_TYPE_REGION,
      0,
      WindowParam.WINDOW_PARAM_NULL,
      new FlashRectangle(),
      null,
      0,
      0,
    );
    this._tabHandleHitArea.mouseThreshold = 0;
    this._tabHandleHitArea.visible = false;
    this._tabHandleHitArea.addEventListener(WindowMouseEvent.CLICK, this.tabHandleClickedEventHandler);
    this._tab = new FlashSprite();
    this._tab.scaleX = 1;
    this._tab.scaleY = 1;
    this._tab.visible = true;
    this._tab.addChild(this._trayBarBitmap);
    this._tab.addChild(this._trayHandleBitmap);
    this._rootDisplayObject.addChild(this._tab);
    this._bg = new Bitmap();
    this._bg.bitmapData = new BitmapData(1, 1, true, 2720277278);
    this._bg.width = 0;
    this._bg.height = 0;
    this._rootDisplayObject.addChild(this._bg);
    this._rootDisplayObject.addEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
    this._rootDisplayObject.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedFromStage);
    this._openedWidth = ChatBubbleWidth.NORMAL + ChatHistoryLayoutEnum.TIMESTAMP_FIXED_WIDTH + 1;
    this.applyTrayWidth(0);
  }
  static {
    __name(this, "ChatHistoryTray");
  }
  static ANIMATION_DURATION_MS = 140;
  static ROOM_MOUSE_BLOCK_HANDLE_ID = "freeflow_chat_history_handle";
  _rootDisplayObject;
  _tab;
  _trayBarBitmap;
  _trayHandleBitmap;
  _tabHandleHitArea;
  _bg;
  _openedWidth;
  _currentWidth = 0;
  _isOpen = false;
  _isAnimating = false;
  _isRegisteredForUpdates = false;
  _hasOpenedInRoom = false;
  _closedInMostRecentHistoryMode = false;
  _animationStartWidth = 0;
  _animationTargetWidth = 0;
  _animationElapsedMs = 0;
  handleAddedToStage = __name((event) => {
    let stage = this._rootDisplayObject?.stage;
    if (stage == null) return;
    let roomNewChat = this._component.windowManager.getDesktop(0).findChildByTag("room_new_chat");
    roomNewChat?.parent.addChild(this._tabHandleHitArea);
    this.resize(stage.stageWidth, stage.stageHeight);
  }, "handleAddedToStage");
  onRemovedFromStage = __name((event) => {
    if (!this._tabHandleHitArea.disposed) {
      this._tabHandleHitArea.visible = false;
    }
    this._component.disableRoomMouseEventsLeftOfX(0);
    this.removeRoomMouseBlockRect();
  }, "onRemovedFromStage");
  tabHandleClickedEventHandler = __name((event) => {
    if (this._tabHandleHitArea.visible) {
      this.toggleHistoryVisibility();
    }
  }, "tabHandleClickedEventHandler");
  dispose() {
    this._component.disableRoomMouseEventsLeftOfX(0);
    this.removeRoomMouseBlockRect();
    if (this._rootDisplayObject != null) {
      this._rootDisplayObject.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
      this._scrollView.deactivateScrolling();
      this._rootDisplayObject.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedFromStage);
      if (!this._tabHandleHitArea.disposed) {
        this._tabHandleHitArea.removeEventListener(WindowMouseEvent.CLICK, this.tabHandleClickedEventHandler);
        this._tabHandleHitArea.dispose();
      }
    }
    if (this._isRegisteredForUpdates) {
      this._component.removeUpdateReceiver(this);
    }
    this._isAnimating = false;
    this._isRegisteredForUpdates = false;
    this._rootDisplayObject = null;
  }
  get disposed() {
    return this._rootDisplayObject == null;
  }
  get rootDisplayObject() {
    return this._rootDisplayObject;
  }
  resize(width, height) {
    this._tab.height = height - ChatHistoryLayoutEnum.TRAY_TOOLBAR_BOTTOM_MARGIN;
    this._trayBarBitmap.height = height - ChatHistoryLayoutEnum.TRAY_TOOLBAR_BOTTOM_MARGIN;
    this._bg.height = height - ChatHistoryLayoutEnum.TRAY_TOOLBAR_BOTTOM_MARGIN;
    this._tab.scaleY = 1;
    this._trayHandleBitmap.scaleY = 1;
    this._trayHandleBitmap.y = height - ChatHistoryLayoutEnum.TRAY_HANDLE_OFFSET_FROM_BOTTOM;
    this.applyTrayWidth(Math.round(this._currentWidth));
  }
  toggleHistoryVisibility() {
    if (this._rootDisplayObject?.visible) {
      if (this._isOpen) {
        this.startClosing();
      } else {
        this.startOpening();
      }
    }
  }
  set enabled(enabled) {
    if (this._rootDisplayObject != null) {
      this._rootDisplayObject.visible = enabled;
      if (!enabled && (this._isOpen || this._isAnimating)) {
        this.startClosing();
      }
    }
  }
  set visible(visible) {
    if (this._isOpen !== visible) {
      this.toggleHistoryVisibility();
    }
  }
  update(deltaMs) {
    if (this._isOpen || this._isAnimating) {
      this._scrollView.update(deltaMs);
    }
    if (this._isAnimating) {
      this._animationElapsedMs += deltaMs;
      let progress = Math.min(1, this._animationElapsedMs / ChatHistoryTray.ANIMATION_DURATION_MS);
      let easedProgress = 1 - Math.pow(1 - progress, 3);
      let animatedWidth =
        this._animationStartWidth + (this._animationTargetWidth - this._animationStartWidth) * easedProgress;
      this.applyTrayWidth(Math.round(animatedWidth));
      if (progress >= 1) {
        this._isAnimating = false;
        this.applyTrayWidth(this._animationTargetWidth);
        if (this._animationTargetWidth === 0) {
          this.finishClosing();
        }
      }
    }
    this.refreshUpdateRegistration();
  }
  startOpening() {
    this._isOpen = true;
    if (this._scrollView.rootDisplayObject.parent !== this._rootDisplayObject) {
      this._rootDisplayObject?.addChild(this._scrollView.rootDisplayObject);
    }
    if (!this._scrollView.isActive) {
      if (!this._hasOpenedInRoom || this._closedInMostRecentHistoryMode) {
        this._scrollView.scrollToBottom();
      }
      this._scrollView.activateView();
      this._hasOpenedInRoom = true;
    }
    this._scrollView.activateScrolling();
    this._trayHandleBitmap.bitmapData =
      this._component.assets?.getAssetByName("tray_handle_close")?.content ?? this._trayHandleBitmap.bitmapData;
    if (this.shouldAnimate()) {
      this.beginWidthAnimation(this._openedWidth);
    } else {
      this._isAnimating = false;
      this.applyTrayWidth(this._openedWidth);
      this.refreshUpdateRegistration();
    }
  }
  startClosing() {
    this._isOpen = false;
    this._closedInMostRecentHistoryMode = this._scrollView.isMostRecentHistoryMode;
    this._scrollView.deactivateScrolling();
    if (this.shouldAnimate()) {
      this.beginWidthAnimation(0);
    } else {
      this._isAnimating = false;
      this.applyTrayWidth(0);
      this.finishClosing();
      this.refreshUpdateRegistration();
    }
  }
  finishClosing() {
    if (this._scrollView.rootDisplayObject.parent === this._rootDisplayObject) {
      this._rootDisplayObject?.removeChild(this._scrollView.rootDisplayObject);
    }
    this._scrollView.deactivateView();
    this._trayHandleBitmap.bitmapData =
      this._component.assets?.getAssetByName("tray_handle_open")?.content ?? this._trayHandleBitmap.bitmapData;
    this._trayHandleBitmap.visible = false;
    this.refreshTabHandleHitArea();
  }
  beginWidthAnimation(animationTargetWidth) {
    this._animationStartWidth = this._currentWidth;
    this._animationTargetWidth = animationTargetWidth;
    this._animationElapsedMs = 0;
    if (this._animationStartWidth === this._animationTargetWidth) {
      this._isAnimating = false;
      this.applyTrayWidth(animationTargetWidth);
      if (animationTargetWidth === 0) {
        this.finishClosing();
      }
      this.refreshUpdateRegistration();
      return;
    }
    this._isAnimating = true;
    this.refreshUpdateRegistration();
  }
  applyTrayWidth(width) {
    let clampedWidth = Math.max(0, Math.min(this._openedWidth, width));
    this._currentWidth = clampedWidth;
    this._bg.width = clampedWidth;
    this._trayBarBitmap.x = clampedWidth > 0 ? clampedWidth : -(this._trayBarBitmap.bitmapData?.width ?? 0);
    this._trayHandleBitmap.x =
      clampedWidth > 0
        ? clampedWidth - ChatHistoryLayoutEnum.TRAY_HANDLE_INLET_LEFT + (this._trayBarBitmap.bitmapData?.width ?? 0)
        : -ChatHistoryLayoutEnum.TRAY_HANDLE_INLET_LEFT;
    this._trayHandleBitmap.visible = clampedWidth > 0;
    this._scrollView.viewWidth = clampedWidth;
    this.refreshTabHandleHitArea();
    this._component.disableRoomMouseEventsLeftOfX(
      clampedWidth > 0 ? clampedWidth + (this._trayBarBitmap.bitmapData?.width ?? 0) : 0,
    );
    this.updateRoomMouseBlockRect();
  }
  refreshUpdateRegistration() {
    let isOpen = this._isOpen || this._isAnimating;
    if (isOpen !== this._isRegisteredForUpdates) {
      if (isOpen) {
        this._component.registerUpdateReceiver(this, 1);
      } else {
        this._component.removeUpdateReceiver(this);
      }
      this._isRegisteredForUpdates = isOpen;
    }
  }
  shouldAnimate() {
    return this._rootDisplayObject?.visible === true && this._rootDisplayObject.stage != null;
  }
  refreshTabHandleHitArea() {
    if (!(this._tabHandleHitArea.disposed || this._trayHandleBitmap.bitmapData == null)) {
      this._tabHandleHitArea.visible =
        this._trayHandleBitmap.visible &&
        this._rootDisplayObject?.visible === true &&
        this._rootDisplayObject.stage != null;
      if (this._tabHandleHitArea.visible) {
        this._tabHandleHitArea.setGlobalRectangle(this._trayHandleBitmap.getBounds(this._rootDisplayObject.stage));
      }
    }
  }
  updateRoomMouseBlockRect() {
    if (
      this._component.roomEngine == null ||
      this._tabHandleHitArea.disposed ||
      !this._tabHandleHitArea.visible ||
      this._rootDisplayObject?.stage == null
    ) {
      this.removeRoomMouseBlockRect();
      return;
    }
    let flashRectangle = new FlashRectangle();
    this._tabHandleHitArea.getGlobalRectangle(flashRectangle);
    if (flashRectangle.isEmpty()) {
      this.removeRoomMouseBlockRect();
      return;
    }
    this._component.roomEngine.setMouseEventsDisabledRect(ChatHistoryTray.ROOM_MOUSE_BLOCK_HANDLE_ID, flashRectangle);
  }
  removeRoomMouseBlockRect() {
    this._component.roomEngine?.removeMouseEventsDisabledRect(ChatHistoryTray.ROOM_MOUSE_BLOCK_HANDLE_ID);
  }
};
