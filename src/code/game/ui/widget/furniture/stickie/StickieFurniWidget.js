var StickieFurniWidget = class StickieFurniWidget extends RoomWidgetBase {
  static {
    __name(this, "StickieFurniWidget");
  }
  static FIELD_MAX_LINES = 14;
  static FIELD_MAX_CHARS = 500;
  static COLOR_BUTTON_NAMES = ["blue", "purple", "green", "yellow", "white", "red", "orange", "cyan"];
  static WINDOW_DEFAULT_X = 100;
  static WINDOW_DEFAULT_Y = 100;
  _window = null;
  _objectId = -1;
  _objectType = "";
  _text = "";
  _colorHex = "";
  _controller = false;
  _stickieBitmap = null;
  _windowName = "stickieui_container";
  onObjectUpdateBound = __name((e) => {
    this.onObjectUpdate(e);
  }, "onObjectUpdateBound");
  onMouseEventBound = __name((e) => {
    this.onMouseEvent(e);
  }, "onMouseEventBound");
  get window() {
    return this._window;
  }
  constructor(e, t, r = null) {
    super(e, t, r);
  }
  dispose() {
    if (!this.disposed) {
      this.hideInterface();
      this._stickieBitmap?.dispose();
      this._stickieBitmap = null;
      super.dispose();
    }
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetStickieDataUpdateEvent.UPDATE_STICKIE_DATA, this.onObjectUpdateBound);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    e?.removeEventListener?.(RoomWidgetStickieDataUpdateEvent.UPDATE_STICKIE_DATA, this.onObjectUpdateBound);
  }
  onObjectUpdate(e) {
    this.hideInterface(false);
    this._objectId = e.objectId;
    this._objectType = e.objectType;
    this._text = e.text;
    this._colorHex = e.colorHex;
    this._controller = e.controller;
    this.showInterface();
  }
  showInterface() {
    if (this._objectId === -1) return;
    let e = this.assets?.getAssetByName("stickie");
    if (e?.content == null) return;
    if (this._window == null) {
      this._window = this.windowManager?.createWindow(
        this._windowName,
        "",
        HabboWindowType.CONTAINER,
        HabboWindowStyle.DEFAULT,
        HabboWindowParam.EXPAND_TO_ACCOMMODATE_CHILDREN | HabboWindowParam.INPUT_EVENT_PROCESSOR,
        new FlashRectangle(StickieFurniWidget.WINDOW_DEFAULT_X, StickieFurniWidget.WINDOW_DEFAULT_Y, 2, 2),
        null,
        0,
      );
      this._window?.buildFromXML(e.content);
    }
    let t = this._window?.findChildByName("text");
    if (t != null) {
      t.text = this._text;
      t.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onTextWindowEvent);
    }
    let r = this._window?.findChildByTag("bg");
    if (r != null) {
      let a = null;
      let s = this._objectType.replace("post_it", "stickie");
      let o = this.assets?.getAssetByName(s) ?? null;
      if (o instanceof BitmapDataAsset) {
        a = o;
      } else {
        a = this.assets?.getAssetByName("stickie_blanco");
        r.color = Number.parseInt(`0xFF${this._colorHex}`, 16);
      }
      let d = a?.content;
      if (this._stickieBitmap != null) {
        d = this._stickieBitmap;
      }
      if (d != null) {
        r.bitmap?.dispose();
        r.bitmap = new BitmapData(r.width, r.height, true, 0);
        r.bitmap.copyPixels(d, d.rect, new FlashPoint(0, 0));
      }
    }
    r = this._window?.findChildByTag("close_button");
    if (r != null) {
      let s = this.assets?.getAssetByName("stickie_close")?.content;
      if (s != null) {
        r.bitmap?.dispose();
        r.bitmap = new BitmapData(r.width, r.height, true, 0);
        r.bitmap.copyPixels(s, s.rect, new FlashPoint(0, 0));
      }
      r.addEventListener(WindowMouseEvent.CLICK, this.onMouseEventBound);
    }
    r = this._window?.findChildByTag("delete_button");
    if (r != null && this._controller) {
      let s = this.assets?.getAssetByName("stickie_remove")?.content;
      if (s != null) {
        r.bitmap?.dispose();
        r.bitmap = new BitmapData(r.width, r.height, true, 0);
        r.bitmap.copyPixels(s, s.rect, new FlashPoint(0, 0));
      }
      r.addEventListener(WindowMouseEvent.CLICK, this.onMouseEventBound);
    }
    this.setColorButtons(this._controller && this._objectType === "post_it");
  }
  hideInterface(e = true) {
    if (e) {
      this.sendUpdate();
    }
    this._window?.dispose();
    this._window = null;
    this._objectId = -1;
    this._text = "";
    this._controller = false;
  }
  storeTextFromField() {
    let e = this._window?.findChildByName("text");
    return e == null || this._text === e.text ? false : ((this._text = e.text), true);
  }
  sendUpdate() {
    if (!(this._objectId === -1 || !this.storeTextFromField())) {
      this.messageListener?.processWidgetMessage(
        new RoomWidgetStickieSendUpdateMessage(
          RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_UPDATE,
          this._objectId,
          this._text,
          this._colorHex,
        ),
      );
    }
  }
  sendSetColor(e) {
    if (this._objectId === -1) return;
    this.storeTextFromField();
    let t = e.toString(16).toUpperCase();
    if (t.length > 6) {
      t = t.slice(t.length - 6);
    }
    if (t !== this._colorHex) {
      this._colorHex = t;
      this.messageListener?.processWidgetMessage(
        new RoomWidgetStickieSendUpdateMessage(
          RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_UPDATE,
          this._objectId,
          this._text,
          this._colorHex,
        ),
      );
      this.showInterface();
    }
  }
  sendDelete() {
    if (!(this._objectId === -1 || !this._controller)) {
      this.messageListener?.processWidgetMessage(
        new RoomWidgetStickieSendUpdateMessage(RoomWidgetStickieSendUpdateMessage.STICKIE_SEND_DELETE, this._objectId),
      );
    }
  }
  onMouseEvent(e) {
    let t = e.target;
    let r = t?.name ?? "";
    if (StickieFurniWidget.COLOR_BUTTON_NAMES.indexOf(r) !== -1) {
      this.sendSetColor(t?.color ?? 0);
      return;
    }
    switch (r) {
      case "close":
        this.hideInterface();
        break;
      case "delete":
        this.sendDelete();
        this.hideInterface(false);
        break;
    }
  }
  setColorButtons(e) {
    for (let t of StickieFurniWidget.COLOR_BUTTON_NAMES) {
      let r = this._window?.findChildByName(t);
      if (r != null) {
        r.visible = e;
        if (e) {
          r.addEventListener(WindowMouseEvent.CLICK, this.onMouseEventBound);
        }
      }
    }
  }
  onTextWindowEvent = __name((e) => {
    let t = this._window?.findChildByName("text");
    if (t != null) {
      t.maxChars = StickieFurniWidget.FIELD_MAX_CHARS;
      !(t.numLines < StickieFurniWidget.FIELD_MAX_LINES) &&
        ((t.text = t.text.slice(0, t.text.length - 1)), (t.maxChars = t.length));
    }
  }, "onTextWindowEvent");
};
