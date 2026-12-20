var UiHelpBubble = class {
  constructor(widget, helpBubbleItem, hasNextBubble) {
    this._widget = widget;
    this._id = helpBubbleItem.name;
    this._bubbleText = helpBubbleItem.text;
    this._hasNextBubble = hasNextBubble;
    this._isModal = helpBubbleItem.modal;
    this.createWindow();
  }
  static {
    __name(this, "UiHelpBubble");
  }
  _window = null;
  _id;
  _bubbleText;
  _hasNextBubble;
  _bubble = null;
  _helpBubbleBtnOk = null;
  _modal = null;
  _isModal;
  _bitmap_3 = null;
  _callbackWindow = null;
  _lastBubbleWindow = null;
  _iconListener = null;
  dispose() {
    if (this._callbackWindow != null && this._iconListener != null) {
      this._callbackWindow.removeEventListener(WindowMouseEvent.CLICK, this._iconListener);
    }
    if (this._lastBubbleWindow != null && this._iconListener != null) {
      this._lastBubbleWindow.removeEventListener(WindowMouseEvent.CLICK, this._iconListener);
    }
    this._modal?.dispose();
    this._modal = null;
    this._window?.dispose();
    this._window = null;
    this._widget = null;
  }
  show() {
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
    }
  }
  setModal(rectangle) {
    if (this._bitmap_3 == null || this._modal == null || rectangle == null) return;
    let bitmapData = new BitmapData(this._modal.width, this._modal.height, true, 4292870144);
    let holeBitmapData = new BitmapData(rectangle.width, rectangle.height, true, 16777215);
    bitmapData.copyPixels(holeBitmapData, holeBitmapData.rect, new FlashPoint(rectangle.x, rectangle.y));
    this._bitmap_3.bitmap = bitmapData;
    this._bitmap_3.invalidate();
  }
  setPosition(point) {
    if (this._window != null) {
      this._window.y = point.y;
      this._window.x = point.x - this._window.width / 2;
    }
  }
  setArrowPos(direction, pointerOffset) {
    if (this._bubble != null) {
      this._bubble.direction = direction;
      this._bubble.pointerOffset = pointerOffset - 8;
    }
  }
  setCallback(callbackWindow) {
    if (this._iconListener != null) return;
    this._callbackWindow = callbackWindow;
    let listener = this._hasNextBubble ? this.onNext : this.onProceed;
    this._iconListener = listener;
    this._callbackWindow.addEventListener(WindowMouseEvent.CLICK, listener);
  }
  onLastBubble(lastBubbleWindow) {
    if (this._iconListener != null) return;
    this._lastBubbleWindow = lastBubbleWindow;
    let listener = this._hasNextBubble ? this.onNext : this.onProceed;
    this._iconListener = listener;
    this._lastBubbleWindow.addEventListener(WindowMouseEvent.CLICK, listener);
  }
  getWindow() {
    return this._window;
  }
  getName() {
    return this._id;
  }
  addMouseClickListener(windowModel, callback) {
    if (windowModel != null) {
      windowModel.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      windowModel.addEventListener(WindowMouseEvent.CLICK, callback);
    }
  }
  createWindow() {
    if (this._widget?.assets == null || this._widget.windowManager == null) return;
    if (this._isModal) {
      let content = this._widget.assets.getAssetByName("ui_help_modal")?.content;
      if (content != null) {
        this._modal = this._widget.windowManager.buildFromXML(content, 3);
      }
    }
    if (this._modal != null) {
      this._modal.width = this._modal.desktop.width;
      this._modal.height = this._modal.desktop.height;
      this._bitmap_3 = this._modal.findChildByName("bitmap");
      this.addMouseClickListener(this._bitmap_3, this.onActivateBubble);
    }
    let content = this._widget.assets.getAssetByName("ui_help_bubble")?.content;
    if (content == null || ((this._window = this._widget.windowManager.buildFromXML(content, 3)), this._window == null))
      return;
    this._helpBubbleBtnOk = this._window.findChildByName("help_bubble_btn_ok");
    this._bubble = this._window.findChildByName("bubble");
    let helpBubbleText = this._window.findChildByName("help_bubble_text");
    if (helpBubbleText != null) {
      helpBubbleText.text = this._bubbleText;
      let textHeight = helpBubbleText.textHeight;
      this._window.height = textHeight + 90;
      if (this._helpBubbleBtnOk != null) {
        this._helpBubbleBtnOk.y = textHeight + 30;
      }
    }
    if (this._hasNextBubble) {
      this.addMouseClickListener(this._helpBubbleBtnOk, this.onNext);
    } else {
      if (this._helpBubbleBtnOk != null) {
        this._helpBubbleBtnOk.caption =
          this._widget.localizations?.getLocalization("alert.close.button", "alert.close.button") ??
          "alert.close.button";
      }
      this.addMouseClickListener(this._helpBubbleBtnOk, this.onProceed);
    }
    this._window.visible = true;
  }
  onActivateBubble = __name((event) => {
    this._modal?.deactivate();
    this._window?.activate();
  }, "onActivateBubble");
  onNext = __name((event) => {
    if (this._modal != null) {
      this._modal.visible = false;
    }
    this._widget?.removeHelpBubble(this._id);
  }, "onNext");
  onProceed = __name((event) => {
    this._widget?.sendScriptProceedMessage();
    if (this._modal != null) {
      this._modal.visible = false;
    }
    this._widget?.removeHelpBubble(this._id);
  }, "onProceed");
};
