var EcotronBoxFurniWidget = class EcotronBoxFurniWidget extends RoomWidgetBase {
  static {
    __name(this, "EcotronBoxFurniWidget");
  }
  static WINDOW_DEFAULT_X = 100;
  static WINDOW_DEFAULT_Y = 100;
  _window = null;
  _objectId = -1;
  _text = "";
  _controller = false;
  _openRequested = false;
  _furniTypeName = "ecotron_box";
  _interfaceMapByFurniTypeName = new HabboMap();
  constructor(e, t, r = null) {
    super(e, t, r);
    this._interfaceMapByFurniTypeName.add("", "ecotronbox_card");
    this._interfaceMapByFurniTypeName.add("ecotron_box", "ecotronbox_card");
    this._interfaceMapByFurniTypeName.add("matic_box", "ecotronbox_card_furnimatic");
  }
  dispose() {
    this.hideInterface();
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onPresentUpdate);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onPresentUpdate);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
    }
  }
  onObjectUpdate = __name((e) => {
    switch ((this.hideInterface(), e.type)) {
      case RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO:
        this._openRequested = false;
        this._objectId = e.objectId;
        this._text = e.text;
        this._controller = e.controller;
        this._furniTypeName = e.furniTypeName;
        this.showInterface();
        break;
      case RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS:
        if (!this._openRequested) return;
        this._objectId = e.objectId;
        this.showInterface();
        this.showIcon(e.iconBitmapData);
        this.showDescription(e.text);
        this.setOpenButton(false);
        break;
    }
  }, "onObjectUpdate");
  onRoomObjectRemoved = __name((e) => {
    if (e.id === this._objectId) {
      this.hideInterface();
    }
  }, "onRoomObjectRemoved");
  onPresentUpdate = __name((e) => {
    if (e.type === RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO) {
      this.hideInterface();
    }
  }, "onPresentUpdate");
  showIcon(e) {
    let t = e ?? new BitmapData(1, 1, true, 4294967295);
    if (this._window == null) return;
    let r = this._window.findChildByName("ecotronbox_card_preview");
    if (r == null) return;
    let a = (r.width - t.width) / 2;
    let s = (r.height - t.height) / 2;
    if (r.bitmap == null) {
      r.bitmap = new BitmapData(r.width, r.height, true, 16777215);
    }
    r.bitmap.fillRect(r.bitmap.rect, 16777215);
    r.bitmap.copyPixels(t, t.rect, new FlashPoint(a, s), null, null, false);
  }
  showDescription(e) {
    let t = this._window?.findChildByName("ecotronbox_card_msg");
    if (t != null) {
      t.caption = e;
    }
  }
  showInterface() {
    if (this._objectId < 0) return;
    let e = this._interfaceMapByFurniTypeName.getValue(this._furniTypeName) ?? "ecotronbox_card";
    let t = this.assets?.getAssetByName(e);
    if (t?.content == null) return;
    this._window?.dispose();
    this._window = this.windowManager?.createWindow(
      "ecotronboxcardui_container",
      "",
      HabboWindowType.CONTAINER,
      HabboWindowStyle.DEFAULT,
      HabboWindowParam.EXPAND_TO_ACCOMMODATE_CHILDREN | HabboWindowParam.INPUT_EVENT_PROCESSOR,
      new FlashRectangle(EcotronBoxFurniWidget.WINDOW_DEFAULT_X, EcotronBoxFurniWidget.WINDOW_DEFAULT_Y, 2, 2),
      null,
      0,
    );
    this._window?.buildFromXML(t.content);
    let r = this._window?.findChildByName("ecotronbox_card_date");
    if (r != null) {
      r.caption = this._text;
    }
    this._window
      ?.findChildByName("ecotronbox_card_btn_close")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this.setOpenButton(true);
  }
  setOpenButton(e) {
    let t = this._window?.findChildByName("ecotronbox_card_btn_open");
    if (t != null) {
      if (this._controller && e) {
        t.visible = true;
        t.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
      } else {
        t.visible = false;
      }
    }
  }
  hideInterface() {
    this._window?.dispose();
    this._window = null;
    if (!this._openRequested) {
      this._objectId = -1;
    }
    this._text = "";
    this._controller = false;
  }
  sendOpen() {
    if (!(this._openRequested || this._objectId === -1 || !this._controller)) {
      this._openRequested = true;
      this.messageListener?.processWidgetMessage(
        new RoomWidgetEcotronBoxOpenMessage(RoomWidgetEcotronBoxOpenMessage.OPEN_ECOTRONBOX, this._objectId),
      );
    }
  }
  onMouseEvent = __name((e) => {
    switch (e.target?.name ?? "") {
      case "ecotronbox_card_btn_open":
        this.sendOpen();
        break;
      case "ecotronbox_card_btn_close":
      default:
        this._openRequested = false;
        this.hideInterface();
        break;
    }
  }, "onMouseEvent");
};
