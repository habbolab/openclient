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
      for (let i = 0, t = -this._topY; i < this._historyBuffer.entries.length; i++) {
        let bitmapSpriteWithUserId = new BitmapSpriteWithUserId();
        let a = this._historyBuffer.entries[i];
        bitmapSpriteWithUserId.roomId = a.roomId;
        bitmapSpriteWithUserId.userIndex = a.userIndex;
        bitmapSpriteWithUserId.webId = a.webId;
        bitmapSpriteWithUserId.bitmapData = a.bitmap;
        bitmapSpriteWithUserId.canIgnore = a.canIgnore;
        bitmapSpriteWithUserId.userName = a.userName;
        t -= a.overlap.y;
        bitmapSpriteWithUserId.y = t;
        bitmapSpriteWithUserId.x = ChatHistoryLayoutEnum.LEFT_MARGIN;
        t += bitmapSpriteWithUserId.bitmapData.height;
        t -= ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP;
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
      for (let e of this._bufferDisplays) {
        if (e.parent === this._rootDisplayObject) {
          this._rootDisplayObject.removeChild(e);
        }
        e.bitmapData = null;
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
  set topY(e) {
    this.setTopY(e, false);
  }
  setTopY(e, t) {
    let r = e - this._topY;
    this._topY = Math.trunc(e);
    for (
      let a = 0, s = -this._topY;
      a < this._historyBuffer.entries.length && !(this._bufferDisplays.length <= a);
      a++
    ) {
      let o = this._historyBuffer.entries[a];
      s -= o.overlap.y;
      this._bufferDisplays[a].y = s;
      s += o.bitmap.height - ChatHistoryLayoutEnum.ENTRY_VERTICAL_OVERLAP;
    }
    if (this._ignoreTargetSprite != null && this._ignore != null) {
      this._ignore.y = this._ignoreTargetSprite.y + (this._ignoreTargetSprite.height - this._ignore.height) / 2;
    }
    this._scrollBar?.updateThumbTrack();
    if (!t && this._chatHistoryScrollViewSmoothScroller?.isScrolling) {
      this._chatHistoryScrollViewSmoothScroller.adjustStartPosition(r);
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
  scrollUpAndSpliceTopItem(e) {
    if (!(this._rootDisplayObject == null || this._bufferDisplays.length < 1)) {
      this._rootDisplayObject.removeChild(this._bufferDisplays[0]);
      this._bufferDisplays[0].bitmapData = null;
      this._bufferDisplays.splice(0, 1);
      for (let t of this._bufferDisplays) t.y -= e;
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
  set viewBottom(e) {
    if (this._rootDisplayObject != null) {
      this._rootDisplayObject.y = e - this._viewPort.height;
    }
    if (this._scrollBar != null) {
      this._scrollBar.height = e;
      this._scrollBar.displayObject.y = this._viewPort.height - e;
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
  beginUserScrollInteraction(e = true) {
    this._mostRecentHistoryMode = false;
    this.cancelSpringback();
    this.cancelAutoScrollToLatest();
    if (e) {
      this.endScrollWheel(false);
    }
  }
  stopScrollWheel() {
    this.endScrollWheel(false);
    this.cancelSpringback();
    this.cancelAutoScrollToLatest();
  }
  update(e) {
    if (this._autoScrollToLatestActive) {
      this._autoScrollElapsedMs += e;
      let s = Math.min(1, this._autoScrollElapsedMs / ChatHistoryScrollView.AUTO_SCROLL_TO_LATEST_DURATION_MS);
      let o = 1 - Math.pow(1 - s, 3);
      let d = this._autoScrollStartTopY + (this._autoScrollTargetTopY - this._autoScrollStartTopY) * o;
      this.topY = Math.round(d);
      if (s >= 1) {
        this.topY = this._autoScrollTargetTopY;
        this.cancelAutoScrollToLatest();
      }
    }
    if (!this._springbackActive) return;
    this._springbackElapsedMs += e;
    let t = Math.min(1, this._springbackElapsedMs / ChatHistoryScrollView.SPRINGBACK_DURATION_MS);
    let r = 1 - Math.pow(1 - t, 3);
    let a = this._springbackStartTopY + (this._springbackTargetTopY - this._springbackStartTopY) * r;
    this.topY = Math.round(a);
    if (t >= 1) {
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
    let e = Math.max(0, Math.min(this._viewPort.width, this._visibleWidth));
    this._clipMask.graphics.clear();
    !(e <= 0) &&
      (this._clipMask.graphics.beginFill(16777215),
      this._clipMask.graphics.drawRect(0, 0, e, this._viewPort.height),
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
    let e = this._visibleWidth > 0 ? this._visibleWidth : this._viewPort.width;
    this._scrollBar.displayObject.x = Math.max(
      0,
      e - this._scrollBar.displayObject.width - ChatHistoryScrollBar.RIGHT_MARGIN,
    );
  }
  findSpriteAtY(e) {
    for (let t of this._bufferDisplays) if (e >= t.y && e <= t.y + t.height) return t;
    return null;
  }
  mouseDragEventHandler = __name((e) => {
    if (this._rootDisplayObject?.stage == null || this._scrollBar == null || this._chatStage == null) return;
    let t = e;
    switch (t.type) {
      case FlashMouseEvent.MOUSE_DOWN:
        if (
          t.stageY < this._rootDisplayObject.y + this._viewPort.height &&
          t.stageX < this._scrollBar.displayObject.x
        ) {
          this.beginUserScrollInteraction();
          this._scrollBar.cancelScroll();
          this._dragStartStageY = t.stageY;
          this._dragStartTopY = this.topY;
          this._isDraggingHistory = true;
          this._chatStage.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.mouseDragEventHandler);
          this._chatStage.addEventListener(FlashMouseEvent.MOUSE_UP, this.mouseDragEventHandler);
        }
        break;
      case FlashMouseEvent.MOUSE_MOVE: {
        let r = t.stageY - this._dragStartStageY;
        this.topY = this._dragStartTopY - r;
        e.stopImmediatePropagation();
        break;
      }
      case FlashMouseEvent.MOUSE_UP: {
        this._chatStage.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.mouseDragEventHandler);
        this._chatStage.removeEventListener(FlashMouseEvent.MOUSE_UP, this.mouseDragEventHandler);
        this._isDraggingHistory = false;
        let r = t.stageY - this._dragStartStageY;
        if (r < 1 && r > -1) {
          if (this.hitIgnore(t.stageX, t.stageY)) {
            this.startSpringbackIfNeeded();
            break;
          }
          let spriteAtY = this.findSpriteAtY(t.stageY);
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
  mouseWheelEventHandler = __name((e) => {
    this.beginUserScrollInteraction(false);
    this.scrollWithWheel(e.delta);
    e.stopImmediatePropagation();
  }, "mouseWheelEventHandler");
  endScrollWheel(e = true) {
    if (this.isScrollingWithWheel) {
      this._chatHistoryScrollViewSmoothScroller?.stop();
      if (e && !this._isDraggingHistory) {
        this.startSpringbackIfNeeded();
      }
    }
  }
  get isScrollingWithWheel() {
    return this._chatHistoryScrollViewSmoothScroller?.isScrolling ?? false;
  }
  scrollWithWheel(e) {
    this.cancelSpringback();
    this._chatHistoryScrollViewSmoothScroller?.scrollWithWheel(e);
  }
  onAddedToStage = __name((e) => {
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
  onDisplayStageResized = __name((e) => {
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
  setSmoothScrollTopY = __name((e) => {
    this.setTopY(Math.round(e), true);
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
  hitIgnore(e, t) {
    if (
      this._ignoreTargetSprite == null ||
      this._ignore == null ||
      e < this._ignore.x ||
      e > this._ignore.x + this._ignore.width ||
      t < this._ignore.y ||
      t > this._ignore.y + this._ignore.height
    )
      return false;
    this._component.localizations?.registerParameter(
      "chat.ignore_user.confirm.info",
      "username",
      this._ignoreTargetSprite.userName,
    );
    let localization = this._component.localizations?.getLocalization("chat.ignore_user.confirm.title") ?? "";
    let localization2 = this._component.localizations?.getLocalization("chat.ignore_user.confirm.info") ?? "";
    this._component.windowManager?.confirmWithModal(
      localization,
      localization2,
      0,
      this.ignoreConfirmDialogEventProcessor,
    );
    return true;
  }
  ignoreConfirmDialogEventProcessor = __name((e, t) => {
    e.dispose();
    if (t.type === WindowEvent.WINDOW_EVENT_OK) {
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
    let e = this.bufferHeight - this._viewPort.height + this._mostRecentBottomPadding;
    if (e === this._topY) {
      this.cancelAutoScrollToLatest();
      return;
    }
    this._autoScrollToLatestActive = true;
    this._autoScrollStartTopY = this._topY;
    this._autoScrollTargetTopY = e;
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
    let e = Math.min(ChatHistoryScrollView.SPRINGBACK_MIN_VISIBLE_TOP, this.bufferHeight);
    let t = Math.min(ChatHistoryScrollView.SPRINGBACK_MIN_VISIBLE_BOTTOM, this.bufferHeight);
    if (e <= 0 && t <= 0) return Number.NaN;
    if (e > 0) {
      let r = e - this._viewPort.height;
      if (this._topY < r) return r;
    }
    if (t > 0) {
      let r = this.bufferHeight - t;
      if (this._topY > r) return r;
    }
    return Number.NaN;
  }
};
