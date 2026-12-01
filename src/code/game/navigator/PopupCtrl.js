var PopupCtrl = class {
  constructor(e, t, r, a) {
    this._navigator = e;
    this._popupOffsetRight = t;
    this._popupOffsetLeft = r;
    this._xmlFileName = a;
    this._displayTimer.addEventListener(TimerEvent.TIMER, this.onDisplayTimer);
    this._hideTimer.addEventListener(TimerEvent.TIMER, this.onHideTimer);
  }
  static {
    __name(this, "PopupCtrl");
  }
  _displayTimer = new Timer(500, 1);
  _hideTimer = new Timer(100, 1);
  _popup = null;
  get navigator() {
    return this._navigator;
  }
  get visible() {
    return this._popup?.visible ?? false;
  }
  dispose() {
    this._navigator = null;
    this._displayTimer.removeEventListener(TimerEvent.TIMER, this.onDisplayTimer);
    this._displayTimer.reset();
    this._hideTimer.removeEventListener(TimerEvent.TIMER, this.onHideTimer);
    this._hideTimer.reset();
  }
  showPopup(e) {
    if (this._popup == null) {
      this._popup = this._navigator?.getXmlWindow(this._xmlFileName);
      if (this._popup == null) return;
      this._popup.visible = false;
      this._popup.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      this._popup.procedure = this.onPopup;
    }
    NavigatorUtil.hideChildren(this._popup);
    this.refreshContent(this._popup);
    this._popup.height = NavigatorUtil.getLowestPoint(this._popup) + 5;
    let t = new FlashPoint();
    e.getGlobalPosition(t);
    this._popup.x = t.x + this._popupOffsetRight + e.width;
    this._popup.y = t.y - this._popup.height * 0.5 + e.height * 0.5;
    let r = new FlashPoint();
    this._popup.getGlobalPosition(r);
    if (r.x + this._popup.width > this._popup.desktop.width) {
      this._popup.x = -this._popup.width + t.x + this._popupOffsetLeft;
      this.refreshPopupArrows(this._popup, false);
    } else {
      this.refreshPopupArrows(this._popup, true);
    }
    if (!this._popup.visible) {
      this._displayTimer.reset();
      this._displayTimer.start();
    }
    this._hideTimer.reset();
    this._popup.activate();
  }
  closePopup() {
    this._hideTimer.reset();
    this._displayTimer.reset();
    this._hideTimer.start();
  }
  hideInstantly() {
    if (this._popup != null) {
      this._popup.visible = false;
    }
    this._displayTimer.reset();
    this._hideTimer.reset();
  }
  refreshContent(e) {}
  refreshPopupArrows(e, t) {
    this.refreshPopupArrow(e, true, t);
    this.refreshPopupArrow(e, false, !t);
  }
  refreshPopupArrow(e, t, r) {
    let a = `popup_arrow_${t ? "left" : "right"}`;
    let s = e.findChildByName(a);
    if (!r) {
      if (s != null) {
        s.visible = false;
      }
      return;
    }
    if (s == null) {
      s = this._navigator?.getButton(a, a, null) ?? null;
      if (s == null) return;
      s.setParamFlag(HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT, false);
      e.addChild(s);
    }
    s.visible = true;
    s.y = e.height * 0.5 - s.height * 0.5;
    s.x = t ? 1 - s.width : e.width - 1;
  }
  onDisplayTimer = __name((e) => {
    if (this._popup != null) {
      this._popup.visible = true;
      this._popup.activate();
    }
  }, "onDisplayTimer");
  onHideTimer = __name((e) => {
    if (this._popup != null) {
      this._popup.visible = false;
    }
  }, "onHideTimer");
  onPopup = __name((...e) => {
    let t = e[0];
    if (t instanceof WindowMouseEvent) {
      if (t.type === WindowMouseEvent.OVER) {
        this._hideTimer.reset();
      } else {
        if (t.type === WindowMouseEvent.OUT && this._popup != null) {
          if (!NavigatorUtil.containsMouse(this._popup)) {
            this.closePopup();
          }
        }
      }
    }
  }, "onPopup");
};
