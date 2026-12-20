var UiHelpBubblesWidget = class extends RoomWidgetBase {
  constructor(
    roomWidgetHandler,
    windowManagerComponent,
    assetLibraryCollection,
    localizationManager,
    friendBar,
    toolBar,
    roomDesktop,
    component,
  ) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._friendBar = friendBar;
    this._toolBar = toolBar;
    this._component = component;
    if (roomDesktop != null) {
      this._roomTools = roomDesktop.getWidget(RoomWidgetEnum.ROOM_TOOLS);
      this._chatInput = roomDesktop.getWidget(RoomWidgetEnum.CHAT_INPUT_WIDGET);
    }
    windowManagerComponent.context.addLinkEventTracker(this);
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
    let name = t.name;
    let uiHelpBubble = new UiHelpBubble(this, t, r);
    if (this._bubbles.hasKey(name)) {
      this.removeHelpBubble(name);
    }
    let o = this.checkElementPosition(uiHelpBubble);
    this._nextBubbleIndex++;
    if (o != null) {
      uiHelpBubble.setPosition(new FlashPoint(o.x, o.y));
      uiHelpBubble.getWindow()?.desktop.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
      uiHelpBubble.setModal(this.checkElementPosition(uiHelpBubble, true));
      this.addHelpBubble(name, uiHelpBubble);
    } else {
      uiHelpBubble.dispose();
      this.addNextBubble();
    }
  }
  removeHelpBubble(t) {
    let value = this._bubbles.getValue(t) ?? null;
    if (value != null) {
      this._bubbles.remove(t);
      value.dispose();
      this.addNextBubble();
    }
  }
  sendScriptProceedMessage() {
    let roomWidgetScriptProceedMessage = new RoomWidgetScriptProceedMessage(RoomWidgetScriptProceedMessage.ANSWER);
    this.messageListener?.processWidgetMessage(roomWidgetScriptProceedMessage);
  }
  linkReceived(t) {
    let r = t.split("/");
    let length = r.length;
    if (!(length < 3))
      if (r[1] === "add") {
        let s = 0;
        let o = null;
        for (let i = 2; i < length; i++)
          if ((s++, s === 1)) {
            o = new HelpBubbleItem();
            let c = r[i];
            let f = UiHelpBubbleIconEnum[c];
            o.name = f ?? c;
            o.modal = true;
          } else if (s === 2 && o != null) {
            o.text = this.localizations?.getLocalization(r[i], r[i]) ?? r[i];
            s = 0;
            this._bubbleDataList.push(o);
          }
        this.addNextBubble();
      } else if (r[1] === "remove") {
        this.removeHelpBubble(r[2] ?? "");
      }
  }
  checkElementPosition(uiHelpBubble, r = false) {
    let window = uiHelpBubble.getWindow();
    if (window == null) return null;
    let name = uiHelpBubble.getName();
    if (name === "") return null;
    let height = window.height;
    let width = window.width;
    let c = Direction.DOWN;
    let f = -1;
    let l = null;
    if (this._toolBar != null) {
      let icon = this._toolBar.getIcon(name);
      if (icon != null) {
        l = new FlashRectangle();
        icon.getGlobalRectangle(l);
        uiHelpBubble.setCallback(icon);
      }
    }
    if (this._friendBar != null && l == null) {
      let iconLocation = this._friendBar.getIconLocation(name);
      if (iconLocation != null) {
        l = new FlashRectangle();
        iconLocation.getGlobalRectangle(l);
        uiHelpBubble.setCallback(iconLocation);
      }
    }
    if (this._roomTools != null && l == null) {
      let iconLocation = this._roomTools.getIconLocation(name);
      if (iconLocation != null) {
        l = new FlashRectangle();
        iconLocation.getGlobalRectangle(l);
        uiHelpBubble.setCallback(iconLocation);
      }
    }
    if (l == null && this._chatInput != null && name === UiHelpBubbleIconEnum.CHAT_INPUT) {
      let chatInputElements = this._chatInput.getChatInputElements();
      let _ = null;
      let u = null;
      if (chatInputElements.length > 1) {
        _ = chatInputElements[0];
        u = chatInputElements[1];
      }
      l = _?.rectangle ?? null;
      if (l != null) {
        if (!r) {
          l.y -= height - 40;
          l.x += l.width / 2 - 10;
          if (u != null) {
            uiHelpBubble.onLastBubble(u);
          }
          uiHelpBubble.setArrowPos(c, f);
        }
        return l;
      }
    }
    if (l != null) {
      if (r) return l;
      let flashRectangle = new FlashRectangle(l.x, l.y, l.width, l.height);
      let _ = 15;
      let width2 = window.desktop.width;
      if (l.y - (height + _) < 50) {
        _ = 0;
      }
      c = Direction.DOWN;
      f = 0;
      l.x += l.width / 2;
      l.y -= height + _;
      let p = l.right - flashRectangle.right;
      if (p >= width / 2) {
        p = width / 2 - 25;
      }
      if (l.y < height) {
        l.y += l.height + height + 10;
        c = Direction.UP;
        if (p <= 30) {
          p = p / 3;
        }
        f = p;
        uiHelpBubble.setArrowPos(c, f);
      }
      if (l.x < width / 2) {
        l.x = 10;
        f -= width / 2 - 30;
        uiHelpBubble.setArrowPos(c, f);
        return l;
      }
      if (l.x + width / 2 > width2) {
        l.x = width2 - width / 2;
        f = width / 4;
        uiHelpBubble.setArrowPos(c, f);
        return l;
      }
      uiHelpBubble.setArrowPos(c, f);
    }
    return l;
  }
  addHelpBubble(t, uiHelpBubble) {
    this._bubbles.add(t, uiHelpBubble);
  }
  onDesktopResized = __name((t) => {
    for (let r of this._bubbles.getKeys()) {
      let value = this._bubbles.getValue(r);
      if (value == null) continue;
      let s = this.checkElementPosition(value);
      if (s != null) {
        value.setPosition(new FlashPoint(s.x, s.y));
        value.setModal(this.checkElementPosition(value, true));
      }
    }
  }, "onDesktopResized");
};
