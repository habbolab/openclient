var UiHelpBubble = class {
  constructor(e, t, r) {
    this._widget = e;
    this._id = t.name;
    this._bubbleText = t.text;
    this._hasNextBubble = r;
    this._isModal = t.modal;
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
  setModal(e) {
    if (this._bitmap_3 == null || this._modal == null || e == null) return;
    let t = new BitmapData(this._modal.width, this._modal.height, true, 4292870144);
    let r = new BitmapData(e.width, e.height, true, 16777215);
    t.copyPixels(r, r.rect, new FlashPoint(e.x, e.y));
    this._bitmap_3.bitmap = t;
    this._bitmap_3.invalidate();
  }
  setPosition(e) {
    if (this._window != null) {
      this._window.y = e.y;
      this._window.x = e.x - this._window.width / 2;
    }
  }
  setArrowPos(e, t) {
    if (this._bubble != null) {
      this._bubble.direction = e;
      this._bubble.pointerOffset = t - 8;
    }
  }
  setCallback(e) {
    if (this._iconListener != null) return;
    this._callbackWindow = e;
    let t = this._hasNextBubble ? this.onNext : this.onProceed;
    this._iconListener = t;
    this._callbackWindow.addEventListener(WindowMouseEvent.CLICK, t);
  }
  onLastBubble(e) {
    if (this._iconListener != null) return;
    this._lastBubbleWindow = e;
    let t = this._hasNextBubble ? this.onNext : this.onProceed;
    this._iconListener = t;
    this._lastBubbleWindow.addEventListener(WindowMouseEvent.CLICK, t);
  }
  getWindow() {
    return this._window;
  }
  getName() {
    return this._id;
  }
  addMouseClickListener(e, t) {
    if (e != null) {
      e.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      e.addEventListener(WindowMouseEvent.CLICK, t);
    }
  }
  createWindow() {
    if (this._widget?.assets == null || this._widget.windowManager == null) return;
    if (this._isModal) {
      let r = this._widget.assets.getAssetByName("ui_help_modal")?.content;
      if (r != null) {
        this._modal = this._widget.windowManager.buildFromXML(r, 3);
      }
    }
    if (this._modal != null) {
      this._modal.width = this._modal.desktop.width;
      this._modal.height = this._modal.desktop.height;
      this._bitmap_3 = this._modal.findChildByName("bitmap");
      this.addMouseClickListener(this._bitmap_3, this.onActivateBubble);
    }
    let e = this._widget.assets.getAssetByName("ui_help_bubble")?.content;
    if (e == null || ((this._window = this._widget.windowManager.buildFromXML(e, 3)), this._window == null)) return;
    this._helpBubbleBtnOk = this._window.findChildByName("help_bubble_btn_ok");
    this._bubble = this._window.findChildByName("bubble");
    let t = this._window.findChildByName("help_bubble_text");
    if (t != null) {
      t.text = this._bubbleText;
      let r = t.textHeight;
      this._window.height = r + 90;
      if (this._helpBubbleBtnOk != null) {
        this._helpBubbleBtnOk.y = r + 30;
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
  onActivateBubble = __name((e) => {
    this._modal?.deactivate();
    this._window?.activate();
  }, "onActivateBubble");
  onNext = __name((e) => {
    if (this._modal != null) {
      this._modal.visible = false;
    }
    this._widget?.removeHelpBubble(this._id);
  }, "onNext");
  onProceed = __name((e) => {
    this._widget?.sendScriptProceedMessage();
    if (this._modal != null) {
      this._modal.visible = false;
    }
    this._widget?.removeHelpBubble(this._id);
  }, "onProceed");
};
