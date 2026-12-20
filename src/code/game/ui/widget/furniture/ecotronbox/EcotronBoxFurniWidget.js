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
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection);
    this._interfaceMapByFurniTypeName.add("", "ecotronbox_card");
    this._interfaceMapByFurniTypeName.add("ecotron_box", "ecotronbox_card");
    this._interfaceMapByFurniTypeName.add("matic_box", "ecotronbox_card_furnimatic");
  }
  dispose() {
    this.hideInterface();
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      eventDispatcher.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onPresentUpdate);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(
        RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO,
        this.onObjectUpdate,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onPresentUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
    }
  }
  onObjectUpdate = __name((event) => {
    switch ((this.hideInterface(), event.type)) {
      case RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO:
        this._openRequested = false;
        this._objectId = event.objectId;
        this._text = event.text;
        this._controller = event.controller;
        this._furniTypeName = event.furniTypeName;
        this.showInterface();
        break;
      case RoomWidgetEcotronBoxDataUpdateEvent.CONTENTS:
        if (!this._openRequested) return;
        this._objectId = event.objectId;
        this.showInterface();
        this.showIcon(event.iconBitmapData);
        this.showDescription(event.text);
        this.setOpenButton(false);
        break;
    }
  }, "onObjectUpdate");
  onRoomObjectRemoved = __name((event) => {
    if (event.id === this._objectId) {
      this.hideInterface();
    }
  }, "onRoomObjectRemoved");
  onPresentUpdate = __name((event) => {
    if (event.type === RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO) {
      this.hideInterface();
    }
  }, "onPresentUpdate");
  showIcon(bitmapData) {
    let icon = bitmapData ?? new BitmapData(1, 1, true, 4294967295);
    if (this._window == null) return;
    let ecotronboxCardPreview = this._window.findChildByName("ecotronbox_card_preview");
    if (ecotronboxCardPreview == null) return;
    let offsetX = (ecotronboxCardPreview.width - icon.width) / 2;
    let offsetY = (ecotronboxCardPreview.height - icon.height) / 2;
    if (ecotronboxCardPreview.bitmap == null) {
      ecotronboxCardPreview.bitmap = new BitmapData(
        ecotronboxCardPreview.width,
        ecotronboxCardPreview.height,
        true,
        16777215,
      );
    }
    ecotronboxCardPreview.bitmap.fillRect(ecotronboxCardPreview.bitmap.rect, 16777215);
    ecotronboxCardPreview.bitmap.copyPixels(icon, icon.rect, new FlashPoint(offsetX, offsetY), null, null, false);
  }
  showDescription(text) {
    let ecotronboxCardMessage = this._window?.findChildByName("ecotronbox_card_msg");
    if (ecotronboxCardMessage != null) {
      ecotronboxCardMessage.caption = text;
    }
  }
  showInterface() {
    if (this._objectId < 0) return;
    let value = this._interfaceMapByFurniTypeName.getValue(this._furniTypeName) ?? "ecotronbox_card";
    let interfaceAsset = this.assets?.getAssetByName(value);
    if (interfaceAsset?.content == null) return;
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
    this._window?.buildFromXML(interfaceAsset.content);
    let ecotronboxCardDate = this._window?.findChildByName("ecotronbox_card_date");
    if (ecotronboxCardDate != null) {
      ecotronboxCardDate.caption = this._text;
    }
    this._window
      ?.findChildByName("ecotronbox_card_btn_close")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this.setOpenButton(true);
  }
  setOpenButton(canOpen) {
    let ecotronboxCardButtonOpen = this._window?.findChildByName("ecotronbox_card_btn_open");
    if (ecotronboxCardButtonOpen != null) {
      if (this._controller && canOpen) {
        ecotronboxCardButtonOpen.visible = true;
        ecotronboxCardButtonOpen.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
      } else {
        ecotronboxCardButtonOpen.visible = false;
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
  onMouseEvent = __name((event) => {
    switch (event.target?.name ?? "") {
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
