var ChatHistoryScrollBar = class {
  constructor(scrollView, freeFlowChat) {
    this._scrollView = scrollView;
    let content = freeFlowChat.assets?.getAssetByName("scrollbar_thumb")?.content;
    let backgroundContent = freeFlowChat.assets?.getAssetByName("scrollbar_back")?.content;
    this._thumbSprite = create9SliceSprite(
      new FlashRectangle(2, 2, 1, 1),
      content ?? new BitmapData(5, 5, true, 4294967295),
      content == null,
    );
    this._thumbSprite.x = 2;
    this._thumbSprite.y = 2;
    this._background = create9SliceSprite(
      new FlashRectangle(2, 2, 5, 5),
      backgroundContent ?? new BitmapData(9, 9, true, 4283782485),
      backgroundContent == null,
    );
    this._displayObject = new FlashSprite();
    this._displayObject.addChild(this._background);
    this._displayObject.addChild(this._thumbSprite);
    this._thumbSprite.addEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
    this._thumbSprite.addEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedFromStage);
    this._thumbSprite.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.mouseDownEventHandler);
  }
  static {
    __name(this, "ChatHistoryScrollBar");
  }
  static RIGHT_MARGIN = 0;
  _displayObject;
  _background;
  _thumbSprite;
  _dragStartStageY = 0;
  _dragStartViewTopY = 0;
  _chatStage = null;
  handleAddedToStage = __name((event) => {
    this._chatStage = this._thumbSprite.stage;
  }, "handleAddedToStage");
  onRemovedFromStage = __name((event) => {
    this.cancelScroll();
    this._chatStage = null;
  }, "onRemovedFromStage");
  mouseDownEventHandler = __name((event) => {
    let mouseEvent = event;
    this._dragStartStageY = mouseEvent.stageY;
    this._dragStartViewTopY = this._scrollView.topY;
    this._scrollView.beginUserScrollInteraction();
    this._chatStage?.addEventListener(FlashMouseEvent.MOUSE_UP, this.scrollBarDragEventHandler);
    this._chatStage?.addEventListener(FlashMouseEvent.MOUSE_MOVE, this.scrollBarDragEventHandler);
    event.stopImmediatePropagation();
  }, "mouseDownEventHandler");
  scrollBarDragEventHandler = __name((event) => {
    let mouseEvent = event;
    switch (mouseEvent.type) {
      case FlashMouseEvent.MOUSE_MOVE: {
        let scrollRatio = this._scrollView.bufferHeight / this._background.height;
        let scrollDelta = (mouseEvent.stageY - this._dragStartStageY) * scrollRatio;
        this._scrollView.topY = this._dragStartViewTopY + scrollDelta;
        break;
      }
      case FlashMouseEvent.MOUSE_UP:
        this.endScroll();
        break;
      default:
        break;
    }
    event.stopImmediatePropagation();
  }, "scrollBarDragEventHandler");
  dispose() {
    this.cancelScroll();
    this._thumbSprite.removeEventListener(FlashEvent.ADDED_TO_STAGE, this.handleAddedToStage);
    this._thumbSprite.removeEventListener(FlashEvent.REMOVED_FROM_STAGE, this.onRemovedFromStage);
    this._thumbSprite.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.mouseDownEventHandler);
    this._chatStage = null;
    this._thumbSprite.dispose();
    this._background.dispose();
  }
  set height(height) {
    this._background.height = height;
    this.updateThumbTrack();
  }
  get displayObject() {
    return this._displayObject;
  }
  updateThumbTrack() {
    if (this._scrollView.bufferHeight <= 0) {
      this._thumbSprite.height = Math.max(5, this._background.height - 4);
      this._thumbSprite.y = 2;
      return;
    }
    let scrollOffset = this._scrollView.topY + (this._scrollView.viewPort.height - this._background.height);
    this._thumbSprite.height = Math.min(
      this._background.height - 4,
      Math.max(
        5,
        Math.trunc((this._background.height - 4) * (this._background.height / this._scrollView.bufferHeight)),
      ),
    );
    this._thumbSprite.y = Math.min(
      this._background.height - 2 - this._thumbSprite.height,
      Math.max(
        2,
        Math.trunc(
          (this._background.height - 4) * (Math.max(1, scrollOffset) / this._scrollView.bufferHeight) -
            this._thumbSprite.height / 2,
        ),
      ),
    );
  }
  endScroll() {
    this.cancelScroll();
    this._scrollView.startSpringbackIfNeeded();
  }
  cancelScroll() {
    this._chatStage?.removeEventListener(FlashMouseEvent.MOUSE_UP, this.scrollBarDragEventHandler);
    this._chatStage?.removeEventListener(FlashMouseEvent.MOUSE_MOVE, this.scrollBarDragEventHandler);
  }
};
