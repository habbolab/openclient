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
  onObjectUpdateBound = __name((roomWidgetStickieDataUpdateEvent) => {
    this.onObjectUpdate(roomWidgetStickieDataUpdateEvent);
  }, "onObjectUpdateBound");
  onMouseEventBound = __name((windowMouseEvent) => {
    this.onMouseEvent(windowMouseEvent);
  }, "onMouseEventBound");
  get window() {
    return this._window;
  }
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection);
  }
  dispose() {
    if (!this.disposed) {
      this.hideInterface();
      this._stickieBitmap?.dispose();
      this._stickieBitmap = null;
      super.dispose();
    }
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(
        RoomWidgetStickieDataUpdateEvent.UPDATE_STICKIE_DATA,
        this.onObjectUpdateBound,
      );
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    eventDispatcher?.removeEventListener?.(
      RoomWidgetStickieDataUpdateEvent.UPDATE_STICKIE_DATA,
      this.onObjectUpdateBound,
    );
  }
  onObjectUpdate(roomWidgetStickieDataUpdateEvent) {
    this.hideInterface(false);
    this._objectId = roomWidgetStickieDataUpdateEvent.objectId;
    this._objectType = roomWidgetStickieDataUpdateEvent.objectType;
    this._text = roomWidgetStickieDataUpdateEvent.text;
    this._colorHex = roomWidgetStickieDataUpdateEvent.colorHex;
    this._controller = roomWidgetStickieDataUpdateEvent.controller;
    this.showInterface();
  }
  showInterface() {
    if (this._objectId === -1) return;
    let assetByName = this.assets?.getAssetByName("stickie");
    if (assetByName?.content == null) return;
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
      this._window?.buildFromXML(assetByName.content);
    }
    let childByName = this._window?.findChildByName("text");
    if (childByName != null) {
      childByName.text = this._text;
      childByName.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onTextWindowEvent);
    }
    let element = this._window?.findChildByTag("bg");
    if (element != null) {
      let stickieAsset = null;
      let assetName = this._objectType.replace("post_it", "stickie");
      let assetByName = this.assets?.getAssetByName(assetName) ?? null;
      if (assetByName instanceof BitmapDataAsset) {
        stickieAsset = assetByName;
      } else {
        stickieAsset = this.assets?.getAssetByName("stickie_blanco");
        element.color = Number.parseInt(`0xFF${this._colorHex}`, 16);
      }
      let bitmap = stickieAsset?.content;
      if (this._stickieBitmap != null) {
        bitmap = this._stickieBitmap;
      }
      if (bitmap != null) {
        element.bitmap?.dispose();
        element.bitmap = new BitmapData(element.width, element.height, true, 0);
        element.bitmap.copyPixels(bitmap, bitmap.rect, new FlashPoint(0, 0));
      }
    }
    element = this._window?.findChildByTag("close_button");
    if (element != null) {
      let content = this.assets?.getAssetByName("stickie_close")?.content;
      if (content != null) {
        element.bitmap?.dispose();
        element.bitmap = new BitmapData(element.width, element.height, true, 0);
        element.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
      }
      element.addEventListener(WindowMouseEvent.CLICK, this.onMouseEventBound);
    }
    element = this._window?.findChildByTag("delete_button");
    if (element != null && this._controller) {
      let content = this.assets?.getAssetByName("stickie_remove")?.content;
      if (content != null) {
        element.bitmap?.dispose();
        element.bitmap = new BitmapData(element.width, element.height, true, 0);
        element.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
      }
      element.addEventListener(WindowMouseEvent.CLICK, this.onMouseEventBound);
    }
    this.setColorButtons(this._controller && this._objectType === "post_it");
  }
  hideInterface(sendUpdate = true) {
    if (sendUpdate) {
      this.sendUpdate();
    }
    this._window?.dispose();
    this._window = null;
    this._objectId = -1;
    this._text = "";
    this._controller = false;
  }
  storeTextFromField() {
    let childByName = this._window?.findChildByName("text");
    return childByName == null || this._text === childByName.text ? false : ((this._text = childByName.text), true);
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
  sendSetColor(color) {
    if (this._objectId === -1) return;
    this.storeTextFromField();
    let colorHex = color.toString(16).toUpperCase();
    if (colorHex.length > 6) {
      colorHex = colorHex.slice(colorHex.length - 6);
    }
    if (colorHex !== this._colorHex) {
      this._colorHex = colorHex;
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
  onMouseEvent(windowMouseEvent) {
    let target = windowMouseEvent.target;
    let name = target?.name ?? "";
    if (StickieFurniWidget.COLOR_BUTTON_NAMES.indexOf(name) !== -1) {
      this.sendSetColor(target?.color ?? 0);
      return;
    }
    switch (name) {
      case "close":
        this.hideInterface();
        break;
      case "delete":
        this.sendDelete();
        this.hideInterface(false);
        break;
    }
  }
  setColorButtons(visible) {
    for (let buttonName of StickieFurniWidget.COLOR_BUTTON_NAMES) {
      let childByName = this._window?.findChildByName(buttonName);
      if (childByName != null) {
        childByName.visible = visible;
        if (visible) {
          childByName.addEventListener(WindowMouseEvent.CLICK, this.onMouseEventBound);
        }
      }
    }
  }
  onTextWindowEvent = __name((windowEvent) => {
    let childByName = this._window?.findChildByName("text");
    if (childByName != null) {
      childByName.maxChars = StickieFurniWidget.FIELD_MAX_CHARS;
      !(childByName.numLines < StickieFurniWidget.FIELD_MAX_LINES) &&
        ((childByName.text = childByName.text.slice(0, childByName.text.length - 1)),
        (childByName.maxChars = childByName.length));
    }
  }, "onTextWindowEvent");
};
