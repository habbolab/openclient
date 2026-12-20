var ChatHistoryScrollView = class ChatHistoryScrollView {
  constructor(component, historyBuffer) {
    this._component = component;
    this._historyBuffer = historyBuffer;
    this._rootDisplayObject = new FlashSprite();
    this._rootDisplayObject.x = 0;
    this._rootDisplayObject.y = 0;
    this._inputSurface = new FlashSprite();
    this._rootDisplayObject.addChild(this._inputSurface);
    this._rootDisplayObject.addEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this._scrollBar = new ChatHistoryScrollBar(this, this._component);
    this._ignore = new Bitmap();
    this._ignore.bitmapData = this._component.assets?.getAssetByName("close_x")?.content;
    this._chatHistoryScrollViewSmoothScroller = new SmoothScroller(
      this.getScrollTopY,
      this.setSmoothScrollTopY,
      this.getWheelScrollAxisSize,
      this._wheelScrollStep,
      60,
      false,
      this.onWheelScrollCompleted,
      Number.NaN,
      false,
    );
  }
  static {
    __name(this, "ChatHistoryScrollView");
  }
  static SPRINGBACK_DURATION_MS = 180;
  static AUTO_SCROLL_TO_LATEST_DURATION_MS = 140;
  static SPRINGBACK_MIN_VISIBLE_TOP = 200;
  static SPRINGBACK_MIN_VISIBLE_BOTTOM = 200;
  static MOST_RECENT_HISTORY_BOTTOM_PADDING_THRESHOLD = 100;
  _rootDisplayObject;
  _chatStage = null;
  _bufferDisplays = [];
  _topY = 0;
  _viewPort = new FlashRectangle();
  _visibleWidth = 0;
  _dragStartStageY = 0;
  _dragStartTopY = 0;
  _clipMask = null;
  _inputSurface = null;
  _isActive = false;
  _scrollBar;
  _ignore;
  _ignoreTargetSprite = null;
  _wheelScrollStep = 200;
  _chatHistoryScrollViewSmoothScroller;
  _isDraggingHistory = false;
  _springbackActive = false;
  _springbackStartTopY = 0;
  _springbackTargetTopY = 0;
  _springbackElapsedMs = 0;
  _autoScrollToLatestActive = false;
  _autoScrollStartTopY = 0;
  _autoScrollTargetTopY = 0;
  _autoScrollElapsedMs = 0;
  _mostRecentHistoryMode = false;
  _mostRecentBottomPadding = ChatHistoryLayoutEnum.ENTRY_DEFAULT_BOTTOM_PADDING;
  dispose() {
    this.deactivateScrolling();
    this.deactivateView();
    this.stopScrollWheel();
    this._clipMask = null;
    this._ignore = null;
    this._ignoreTargetSprite = null;
    this._chatHistoryScrollViewSmoothScroller?.dispose();
    this._chatHistoryScrollViewSmoothScroller = null;
    this._rootDisplayObject?.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.onAddedToStage);
    this._rootDisplayObject = null;
    this._inputSurface = null;
    this._scrollBar?.dispose();
    this._scrollBar = null;
  }
  get disposed() {
    return this._rootDisplayObject == null;
  }
  get rootDisplayObject() {
    return this._rootDisplayObject;
  }
  activateView() {
    if (!(this._historyBuffer == null || this._rootDisplayObject == null)) {
      this.deactivateView();
      this._bufferDisplays = new Array(this._historyBuffer.entries.length);
      for (let i = 0, offsetY = -this._topY; i < this._historyBuffer.entries.length; i++) {
        let bitmapSpriteWithUserId = new BitmapSpriteWithUserId();
        let entry = this._historyBuffer.entries[i];
        bitmapSpriteWithUserId.roomId = entry.roomId;
        bitmapSpriteWithUserId.userIndex = entry.userIndex;
        bitmapSpriteWithUserId.webId = entry.webId;
        bitmapSpriteWithUserId.bitmapData = entry.bitmap;
        bitmapSpriteWithUserId.canIgnore = entry.canIgnore;
        bitmapSpriteWithUserId.userName = entry.userName;
        offsetY -= entry.overlap.y;
        bitmapSpriteWithUserId.y = offsetY;
        bitmapSpriteWithUserId.x = ChatHistoryLayoutEnum.LEFT_MARGIN;
        offsetY += bitmapSpriteWithUserId.bitmapData.height;
        offsetY -= ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP;
        this._bufferDisplays[i] = bitmapSpriteWithUserId;
        this._rootDisplayObject.addChild(bitmapSpriteWithUserId);
      }
      if (this._scrollBar != null) {
        this._rootDisplayObject.addChild(this._scrollBar.displayObject);
        this._scrollBar.updateThumbTrack();
      }
      this._isActive = true;
    }
  }
  deactivateView() {
    if (!(this.disposed || this._rootDisplayObject == null)) {
      for (let sprite of this._bufferDisplays) {
        if (sprite.parent === this._rootDisplayObject) {
          this._rootDisplayObject.removeChild(sprite);
        }
        sprite.bitmapData = null;
      }
      if (this._ignoreTargetSprite != null && this._ignore?.parent === this._rootDisplayObject) {
        this._rootDisplayObject.removeChild(this._ignore);
        this._ignoreTargetSprite = null;
      }
      this._bufferDisplays = [];
      if (this._scrollBar?.displayObject.parent === this._rootDisplayObject) {
        this._rootDisplayObject.removeChild(this._scrollBar.displayObject);
      }
      this._isActive = false;
    }
  }
  activateScrolling() {
    this.deactivateScrolling();
    if (this._rootDisplayObject != null) {
      this._rootDisplayObject.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.mouseDragEventHandler);
      this._rootDisplayObject.addEventListener(FlashMouseEvent.MOUSE_WHEEL, this.mouseWheelEventHandler);
      this._chatStage = this._rootDisplayObject.stage;
      this._chatStage?.addEventListener(FlashEvent.RESIZE, this.onDisplayStageResized);
    }
  }
  deactivateScrolling() {
    this._rootDisplayObject?.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.mouseDragEventHandler);
    this._rootDisplayObject?.removeEventListener(FlashMouseEvent.MOUSE_WHEEL, this.mouseWheelEventHandler);
    this._chatStage?.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.mouseDragEventHandler);
    this._chatStage?.removeEventListener(FlashMouseEvent.MOUSE_UP, this.mouseDragEventHandler);
    this._chatStage?.removeEventListener(FlashEvent.RESIZE, this.onDisplayStageResized);
    this._isDraggingHistory = false;
    this.stopScrollWheel();
  }
  get topY() {
    return this._topY;
  }
  get bufferHeight() {
    return this._historyBuffer.totalHeight;
  }
  set topY(topY) {
    this.setTopY(topY, false);
  }
  setTopY(topY, fromSmoothScroller) {
    let topDelta = topY - this._topY;
    this._topY = Math.trunc(topY);
    for (
      let index = 0, offsetY = -this._topY;
      index < this._historyBuffer.entries.length && !(this._bufferDisplays.length <= index);
      index++
    ) {
      let entry = this._historyBuffer.entries[index];
      offsetY -= entry.overlap.y;
      this._bufferDisplays[index].y = offsetY;
      offsetY += entry.bitmap.height - ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP;
    }
    if (this._ignoreTargetSprite != null && this._ignore != null) {
      this._ignore.y = this._ignoreTargetSprite.y + (this._ignoreTargetSprite.height - this._ignore.height) / 2;
    }
    this._scrollBar?.updateThumbTrack();
    if (!fromSmoothScroller && this._chatHistoryScrollViewSmoothScroller?.isScrolling) {
      this._chatHistoryScrollViewSmoothScroller.adjustStartPosition(topDelta);
    }
  }
  addHistoryEntry(chatHistoryEntryBitmapBubble) {
    if (this._rootDisplayObject == null) return;
    let mostRecentHistoryMode = this._mostRecentHistoryMode;
    let bitmapSpriteWithUserId = new BitmapSpriteWithUserId();
    bitmapSpriteWithUserId.bitmapData = chatHistoryEntryBitmapBubble.bitmap;
    bitmapSpriteWithUserId.y =
      -this._topY +
      this._historyBuffer.totalHeight -
      chatHistoryEntryBitmapBubble.bitmap.height +
      ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP;
    bitmapSpriteWithUserId.x = ChatHistoryLayoutEnum.LEFT_MARGIN;
    bitmapSpriteWithUserId.userIndex = chatHistoryEntryBitmapBubble.userIndex;
    bitmapSpriteWithUserId.webId = chatHistoryEntryBitmapBubble.webId;
    bitmapSpriteWithUserId.roomId = chatHistoryEntryBitmapBubble.roomId;
    bitmapSpriteWithUserId.canIgnore = chatHistoryEntryBitmapBubble.canIgnore;
    bitmapSpriteWithUserId.userName = chatHistoryEntryBitmapBubble.userName;
    this._bufferDisplays.push(bitmapSpriteWithUserId);
    this._rootDisplayObject.addChild(bitmapSpriteWithUserId);
    if (mostRecentHistoryMode) {
      this.startAutoScrollToLatest();
    }
    this._scrollBar?.updateThumbTrack();
  }
  scrollUpAndSpliceTopItem(removedHeight) {
    if (!(this._rootDisplayObject == null || this._bufferDisplays.length < 1)) {
      this._rootDisplayObject.removeChild(this._bufferDisplays[0]);
      this._bufferDisplays[0].bitmapData = null;
      this._bufferDisplays.splice(0, 1);
      for (let sprite of this._bufferDisplays) sprite.y -= removedHeight;
      this._scrollBar?.updateThumbTrack();
    }
  }
  get viewPort() {
    return this._viewPort;
  }
  set viewPort(viewPort) {
    if (this._rootDisplayObject != null) {
      this._viewPort = viewPort;
      this._rootDisplayObject.width = viewPort.width;
      this._rootDisplayObject.height = viewPort.height;
      this._rootDisplayObject.scaleX = 1;
      this._rootDisplayObject.scaleY = 1;
      if (this._clipMask == null) {
        this._clipMask = new FlashSprite();
        this._rootDisplayObject.addChild(this._clipMask);
      }
      this.updateClipMask();
      this.updateInputSurface();
      this.updateScrollBarPosition();
      this.viewBottom = viewPort.height;
      if (this._mostRecentHistoryMode) {
        this._mostRecentBottomPadding = this.getCurrentBottomPadding();
      }
    }
  }
  set viewBottom(viewBottom) {
    if (this._rootDisplayObject != null) {
      this._rootDisplayObject.y = viewBottom - this._viewPort.height;
    }
    if (this._scrollBar != null) {
      this._scrollBar.height = viewBottom;
      this._scrollBar.displayObject.y = this._viewPort.height - viewBottom;
    }
  }
  set viewWidth(visibleWidth) {
    this._visibleWidth = visibleWidth;
    this.updateClipMask();
    this.updateInputSurface();
    this.updateScrollBarPosition();
  }
  scrollToBottom() {
    this.topY =
      this._historyBuffer.totalHeight - this.viewPort.height + ChatHistoryLayoutEnum.ENTRY_DEFAULT_BOTTOM_PADDING;
    this._mostRecentHistoryMode = true;
    this._mostRecentBottomPadding = ChatHistoryLayoutEnum.ENTRY_DEFAULT_BOTTOM_PADDING;
    this.cancelAutoScrollToLatest();
  }
  get isActive() {
    return this._isActive;
  }
  get isMostRecentHistoryMode() {
    return this._mostRecentHistoryMode || this.isViewingMostRecentChatsWithBuffer();
  }
  beginUserScrollInteraction(stopWheelScroll = true) {
    this._mostRecentHistoryMode = false;
    this.cancelSpringback();
    this.cancelAutoScrollToLatest();
    if (stopWheelScroll) {
      this.endScrollWheel(false);
    }
  }
  stopScrollWheel() {
    this.endScrollWheel(false);
    this.cancelSpringback();
    this.cancelAutoScrollToLatest();
  }
  update(deltaMs) {
    if (this._autoScrollToLatestActive) {
      this._autoScrollElapsedMs += deltaMs;
      let progress = Math.min(1, this._autoScrollElapsedMs / ChatHistoryScrollView.AUTO_SCROLL_TO_LATEST_DURATION_MS);
      let easedProgress = 1 - Math.pow(1 - progress, 3);
      let nextTopY =
        this._autoScrollStartTopY + (this._autoScrollTargetTopY - this._autoScrollStartTopY) * easedProgress;
      this.topY = Math.round(nextTopY);
      if (progress >= 1) {
        this.topY = this._autoScrollTargetTopY;
        this.cancelAutoScrollToLatest();
      }
    }
    if (!this._springbackActive) return;
    this._springbackElapsedMs += deltaMs;
    let progress = Math.min(1, this._springbackElapsedMs / ChatHistoryScrollView.SPRINGBACK_DURATION_MS);
    let easedProgress = 1 - Math.pow(1 - progress, 3);
    let nextTopY = this._springbackStartTopY + (this._springbackTargetTopY - this._springbackStartTopY) * easedProgress;
    this.topY = Math.round(nextTopY);
    if (progress >= 1) {
      this.topY = this._springbackTargetTopY;
      this.cancelSpringback();
    }
  }
  startSpringbackIfNeeded() {
    this.syncMostRecentHistoryMode();
    this.cancelAutoScrollToLatest();
    if (this._viewPort == null) {
      this.cancelSpringback();
      return;
    }
    let springbackTargetTopY = this.getSpringbackTargetTopY();
    if (Number.isNaN(springbackTargetTopY) || Math.round(springbackTargetTopY) === this._topY) {
      this.cancelSpringback();
      return;
    }
    this._springbackActive = true;
    this._springbackStartTopY = this._topY;
    this._springbackTargetTopY = Math.round(springbackTargetTopY);
    this._springbackElapsedMs = 0;
  }
  updateClipMask() {
    if (this._clipMask == null || this._viewPort == null || this._rootDisplayObject == null) return;
    let maskWidth = Math.max(0, Math.min(this._viewPort.width, this._visibleWidth));
    this._clipMask.graphics.clear();
    !(maskWidth <= 0) &&
      (this._clipMask.graphics.beginFill(16777215),
      this._clipMask.graphics.drawRect(0, 0, maskWidth, this._viewPort.height),
      this._clipMask.graphics.endFill(),
      (this._rootDisplayObject.mask = this._clipMask));
  }
  updateInputSurface() {
    if (this._inputSurface != null) {
      this._inputSurface.graphics.clear();
      !(this._viewPort == null || this._visibleWidth <= 0) &&
        (this._inputSurface.graphics.beginFill(0, 0),
        this._inputSurface.graphics.drawRect(0, 0, this._visibleWidth, this._viewPort.height),
        this._inputSurface.graphics.endFill());
    }
  }
  updateScrollBarPosition() {
    if (this._scrollBar == null || this._viewPort == null) return;
    let availableWidth = this._visibleWidth > 0 ? this._visibleWidth : this._viewPort.width;
    this._scrollBar.displayObject.x = Math.max(
      0,
      availableWidth - this._scrollBar.displayObject.width - ChatHistoryScrollBar.RIGHT_MARGIN,
    );
  }
  findSpriteAtY(y) {
    for (let sprite of this._bufferDisplays) if (y >= sprite.y && y <= sprite.y + sprite.height) return sprite;
    return null;
  }
  mouseDragEventHandler = __name((event) => {
    if (this._rootDisplayObject?.stage == null || this._scrollBar == null || this._chatStage == null) return;
    let mouseEvent = event;
    switch (mouseEvent.type) {
      case FlashMouseEvent.MOUSE_DOWN:
        if (
          mouseEvent.stageY < this._rootDisplayObject.y + this._viewPort.height &&
          mouseEvent.stageX < this._scrollBar.displayObject.x
        ) {
          this.beginUserScrollInteraction();
          this._scrollBar.cancelScroll();
          this._dragStartStageY = mouseEvent.stageY;
          this._dragStartTopY = this.topY;
          this._isDraggingHistory = true;
          this._chatStage.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.mouseDragEventHandler);
          this._chatStage.addEventListener(FlashMouseEvent.MOUSE_UP, this.mouseDragEventHandler);
        }
        break;
      case FlashMouseEvent.MOUSE_MOVE: {
        let dragDeltaY = mouseEvent.stageY - this._dragStartStageY;
        this.topY = this._dragStartTopY - dragDeltaY;
        event.stopImmediatePropagation();
        break;
      }
      case FlashMouseEvent.MOUSE_UP: {
        this._chatStage.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.mouseDragEventHandler);
        this._chatStage.removeEventListener(FlashMouseEvent.MOUSE_UP, this.mouseDragEventHandler);
        this._isDraggingHistory = false;
        let dragDeltaY = mouseEvent.stageY - this._dragStartStageY;
        if (dragDeltaY < 1 && dragDeltaY > -1) {
          if (this.hitIgnore(mouseEvent.stageX, mouseEvent.stageY)) {
            this.startSpringbackIfNeeded();
            break;
          }
          let spriteAtY = this.findSpriteAtY(mouseEvent.stageY);
          if (spriteAtY != null) {
            this.onEntrySpriteClicked(spriteAtY);
            this.moveIgnore(spriteAtY);
          }
        }
        this.startSpringbackIfNeeded();
        break;
      }
      default:
        break;
    }
  }, "mouseDragEventHandler");
  mouseWheelEventHandler = __name((event) => {
    this.beginUserScrollInteraction(false);
    this.scrollWithWheel(event.delta);
    event.stopImmediatePropagation();
  }, "mouseWheelEventHandler");
  endScrollWheel(startSpringback = true) {
    if (this.isScrollingWithWheel) {
      this._chatHistoryScrollViewSmoothScroller?.stop();
      if (startSpringback && !this._isDraggingHistory) {
        this.startSpringbackIfNeeded();
      }
    }
  }
  get isScrollingWithWheel() {
    return this._chatHistoryScrollViewSmoothScroller?.isScrolling ?? false;
  }
  scrollWithWheel(delta) {
    this.cancelSpringback();
    this._chatHistoryScrollViewSmoothScroller?.scrollWithWheel(delta);
  }
  onAddedToStage = __name((event) => {
    let stage = this._rootDisplayObject?.stage ?? null;
    if (stage != null) {
      this.viewPort = new FlashRectangle(
        0,
        0,
        stage.stageWidth,
        stage.stageHeight - ChatHistoryLayoutEnum.TRAY_TOOLBAR_BOTTOM_MARGIN,
      );
    }
  }, "onAddedToStage");
  onDisplayStageResized = __name((event) => {
    if (this._chatStage != null) {
      this.viewPort = new FlashRectangle(
        0,
        0,
        this._chatStage.stageWidth,
        this._chatStage.stageHeight - ChatHistoryLayoutEnum.TRAY_TOOLBAR_BOTTOM_MARGIN,
      );
    }
  }, "onDisplayStageResized");
  getScrollTopY = __name(() => this._topY, "getScrollTopY");
  setSmoothScrollTopY = __name((scrollTopY) => {
    this.setTopY(Math.round(scrollTopY), true);
  }, "setSmoothScrollTopY");
  getWheelScrollAxisSize = __name(() => 1, "getWheelScrollAxisSize");
  onWheelScrollCompleted = __name(() => {
    if (!this._isDraggingHistory) {
      this.startSpringbackIfNeeded();
    }
  }, "onWheelScrollCompleted");
  onEntrySpriteClicked(bitmapSpriteWithUserId) {
    this._component.selectAvatar(bitmapSpriteWithUserId.roomId, bitmapSpriteWithUserId.userIndex);
  }
  moveIgnore(ignoreTargetSprite) {
    if (!(ignoreTargetSprite === this._ignoreTargetSprite || this._rootDisplayObject == null || this._ignore == null)) {
      if (
        !ignoreTargetSprite.canIgnore ||
        ignoreTargetSprite.webId < 0 ||
        this._component.sessionDataManager?.isIgnored(ignoreTargetSprite.webId)
      ) {
        if (this._ignoreTargetSprite != null && this._ignore.parent === this._rootDisplayObject) {
          this._rootDisplayObject.removeChild(this._ignore);
          this._ignoreTargetSprite = null;
        }
        return;
      }
      this._ignore.x = ignoreTargetSprite.x + ignoreTargetSprite.width + 5;
      this._ignore.y = ignoreTargetSprite.y + (ignoreTargetSprite.height - this._ignore.height) / 2;
      this._rootDisplayObject.addChild(this._ignore);
      this._ignoreTargetSprite = ignoreTargetSprite;
    }
  }
  hitIgnore(stageX, stageY) {
    if (
      this._ignoreTargetSprite == null ||
      this._ignore == null ||
      stageX < this._ignore.x ||
      stageX > this._ignore.x + this._ignore.width ||
      stageY < this._ignore.y ||
      stageY > this._ignore.y + this._ignore.height
    )
      return false;
    this._component.localizations?.registerParameter(
      "chat.ignore_user.confirm.info",
      "username",
      this._ignoreTargetSprite.userName,
    );
    let localization = this._component.localizations?.getLocalization("chat.ignore_user.confirm.title") ?? "";
    let info = this._component.localizations?.getLocalization("chat.ignore_user.confirm.info") ?? "";
    this._component.windowManager?.confirmWithModal(localization, info, 0, this.ignoreConfirmDialogEventProcessor);
    return true;
  }
  ignoreConfirmDialogEventProcessor = __name((dialog, event) => {
    dialog.dispose();
    if (event.type === WindowEvent.WINDOW_EVENT_OK) {
      this._component.sessionDataManager?.ignoreUser(this._ignoreTargetSprite?.webId ?? 0);
    }
    if (this._ignoreTargetSprite != null && this._ignore?.parent === this._rootDisplayObject) {
      this._rootDisplayObject?.removeChild(this._ignore);
      this._ignoreTargetSprite = null;
    }
  }, "ignoreConfirmDialogEventProcessor");
  cancelSpringback() {
    this._springbackActive = false;
    this._springbackElapsedMs = 0;
    this._springbackStartTopY = this._topY;
    this._springbackTargetTopY = this._topY;
  }
  cancelAutoScrollToLatest() {
    this._autoScrollToLatestActive = false;
    this._autoScrollElapsedMs = 0;
    this._autoScrollStartTopY = this._topY;
    this._autoScrollTargetTopY = this._topY;
  }
  startAutoScrollToLatest() {
    if (this._viewPort == null) return;
    this.cancelSpringback();
    let targetTopY = this.bufferHeight - this._viewPort.height + this._mostRecentBottomPadding;
    if (targetTopY === this._topY) {
      this.cancelAutoScrollToLatest();
      return;
    }
    this._autoScrollToLatestActive = true;
    this._autoScrollStartTopY = this._topY;
    this._autoScrollTargetTopY = targetTopY;
    this._autoScrollElapsedMs = 0;
  }
  syncMostRecentHistoryMode() {
    if (this.isViewingMostRecentChatsWithBuffer()) {
      this._mostRecentHistoryMode = true;
      this._mostRecentBottomPadding = this.getCurrentBottomPadding();
    } else {
      this._mostRecentHistoryMode = false;
    }
  }
  getCurrentBottomPadding() {
    return this._viewPort == null ? 0 : this._topY - this.bufferHeight + this._viewPort.height;
  }
  isViewingMostRecentChatsWithBuffer() {
    return (
      this._viewPort != null &&
      this.getCurrentBottomPadding() >= ChatHistoryScrollView.MOST_RECENT_HISTORY_BOTTOM_PADDING_THRESHOLD
    );
  }
  getSpringbackTargetTopY() {
    if (this._viewPort == null || this.bufferHeight <= 0) return Number.NaN;
    let minVisibleTop = Math.min(ChatHistoryScrollView.SPRINGBACK_MIN_VISIBLE_TOP, this.bufferHeight);
    let minVisibleBottom = Math.min(ChatHistoryScrollView.SPRINGBACK_MIN_VISIBLE_BOTTOM, this.bufferHeight);
    if (minVisibleTop <= 0 && minVisibleBottom <= 0) return Number.NaN;
    if (minVisibleTop > 0) {
      let targetTopY = minVisibleTop - this._viewPort.height;
      if (this._topY < targetTopY) return targetTopY;
    }
    if (minVisibleBottom > 0) {
      let targetTopY = this.bufferHeight - minVisibleBottom;
      if (this._topY > targetTopY) return targetTopY;
    }
    return Number.NaN;
  }
};
