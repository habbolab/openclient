var UiHelpBubblesWidget = class extends RoomWidgetBase {
  constructor(t, r, a, s, o, d, c, f) {
    super(t, r, a, s);
    this._friendBar = o;
    this._toolBar = d;
    this._component = f;
    if (c != null) {
      this._roomTools = c.getWidget(RoomWidgetEnum.ROOM_TOOLS);
      this._chatInput = c.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    }
    r.context.addLinkEventTracker(this);
  }
  static {
    __name(this, "UiHelpBubblesWidget");
  }
  _bubbles = new HabboMap();
  _roomTools = null;
  _chatInput = null;
  _bubbleDataList = [];
  _nextBubbleIndex = 0;
  dispose() {
    if (!this.disposed) {
      for (let t of this._bubbles.getKeys()) this._bubbles.getValue(t)?.dispose();
      if (this.windowManager) {
        this.windowManager.context.removeLinkEventTracker(this);
      }
      this._bubbles.dispose();
      this._bubbleDataList = [];
      this._roomTools = null;
      this._chatInput = null;
      this._friendBar = null;
      this._toolBar = null;
      this._component = null;
      super.dispose();
    }
  }
  get linkPattern() {
    return "helpBubble/";
  }
  get toolBar() {
    return this._toolBar;
  }
  get friendBar() {
    return this._friendBar;
  }
  get roomTools() {
    return this._roomTools;
  }
  get chatInput() {
    return this._chatInput;
  }
  addNextBubble() {
    if (this._bubbleDataList.length === 0 || this._bubbleDataList.length < this._nextBubbleIndex + 1) return;
    let t = this._bubbleDataList[this._nextBubbleIndex];
    let r = this._bubbleDataList.length > this._nextBubbleIndex + 1;
    let a = t.name;
    let s = new UiHelpBubble(this, t, r);
    if (this._bubbles.hasKey(a)) {
      this.removeHelpBubble(a);
    }
    let o = this.checkElementPosition(s);
    this._nextBubbleIndex++;
    if (o != null) {
      s.setPosition(new FlashPoint(o.x, o.y));
      s.getWindow()?.desktop.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      s.setModal(this.checkElementPosition(s, true));
      this.addHelpBubble(a, s);
    } else {
      s.dispose();
      this.addNextBubble();
    }
  }
  removeHelpBubble(t) {
    let r = this._bubbles.getValue(t) ?? null;
    if (r != null) {
      this._bubbles.remove(t);
      r.dispose();
      this.addNextBubble();
    }
  }
  sendScriptProceedMessage() {
    let t = new RoomWidgetScriptProceedMessage(RoomWidgetScriptProceedMessage.ANSWER);
    this.messageListener?.processWidgetMessage(t);
  }
  linkReceived(t) {
    let r = t.split("/");
    let a = r.length;
    if (!(a < 3))
      if (r[1] === "add") {
        let s = 0;
        let o = null;
        for (let d = 2; d < a; d++)
          if ((s++, s === 1)) {
            o = new HelpBubbleItem();
            let c = r[d];
            let f = UiHelpBubbleIconEnum[c];
            o.name = f ?? c;
            o.modal = true;
          } else if (s === 2 && o != null) {
            o.text = this.localizations?.getLocalization(r[d], r[d]) ?? r[d];
            s = 0;
            this._bubbleDataList.push(o);
          }
        this.addNextBubble();
      } else if (r[1] === "remove") {
        this.removeHelpBubble(r[2] ?? "");
      }
  }
  checkElementPosition(t, r = false) {
    let a = t.getWindow();
    if (a == null) return null;
    let s = t.getName();
    if (s === "") return null;
    let o = a.height;
    let d = a.width;
    let c = Direction.DOWN;
    let f = -1;
    let l = null;
    if (this._toolBar != null) {
      let b = this._toolBar.getIcon(s);
      if (b != null) {
        l = new FlashRectangle();
        b.getGlobalRectangle(l);
        t.setCallback(b);
      }
    }
    if (this._friendBar != null && l == null) {
      let b = this._friendBar.getIconLocation(s);
      if (b != null) {
        l = new FlashRectangle();
        b.getGlobalRectangle(l);
        t.setCallback(b);
      }
    }
    if (this._roomTools != null && l == null) {
      let b = this._roomTools.getIconLocation(s);
      if (b != null) {
        l = new FlashRectangle();
        b.getGlobalRectangle(l);
        t.setCallback(b);
      }
    }
    if (l == null && this._chatInput != null && s === UiHelpBubbleIconEnum.CHAT_INPUT) {
      let b = this._chatInput.getChatInputElements();
      let _ = null;
      let u = null;
      if (b.length > 1) {
        _ = b[0];
        u = b[1];
      }
      l = _?.rectangle ?? null;
      if (l != null) {
        if (!r) {
          l.y -= o - 40;
          l.x += l.width / 2 - 10;
          if (u != null) {
            t.onLastBubble(u);
          }
          t.setArrowPos(c, f);
        }
        return l;
      }
    }
    if (l != null) {
      if (r) return l;
      let b = new FlashRectangle(l.x, l.y, l.width, l.height);
      let _ = 15;
      let u = a.desktop.width;
      if (l.y - (o + _) < 50) {
        _ = 0;
      }
      c = Direction.DOWN;
      f = 0;
      l.x += l.width / 2;
      l.y -= o + _;
      let p = l.right - b.right;
      if (p >= d / 2) {
        p = d / 2 - 25;
      }
      if (l.y < o) {
        l.y += l.height + o + 10;
        c = Direction.UP;
        if (p <= 30) {
          p = p / 3;
        }
        f = p;
        t.setArrowPos(c, f);
      }
      if (l.x < d / 2) {
        l.x = 10;
        f -= d / 2 - 30;
        t.setArrowPos(c, f);
        return l;
      }
      if (l.x + d / 2 > u) {
        l.x = u - d / 2;
        f = d / 4;
        t.setArrowPos(c, f);
        return l;
      }
      t.setArrowPos(c, f);
    }
    return l;
  }
  addHelpBubble(t, r) {
    this._bubbles.add(t, r);
  }
  onDesktopResized = __name((t) => {
    for (let r of this._bubbles.getKeys()) {
      let a = this._bubbles.getValue(r);
      if (a == null) continue;
      let s = this.checkElementPosition(a);
      if (s != null) {
        a.setPosition(new FlashPoint(s.x, s.y));
        a.setModal(this.checkElementPosition(a, true));
      }
    }
  }, "onDesktopResized");
};
