var ClothingChangeFurnitureWidget = class ClothingChangeFurnitureWidget extends RoomWidgetBase {
  static {
    __name(this, "ClothingChangeFurnitureWidget");
  }
  static ELEM_BOY = "Boy";
  static ELEM_GIRL = "Girl";
  static MALE = "M";
  static FEMALE = "F";
  _genderSelectionWindow = null;
  _objectId = 0;
  _objectCategory = 0;
  _roomId = 0;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
  }
  dispose() {
    this.hideGenderSelectionInterface();
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetClothingChangeUpdateEvent.SHOW_GENDER_SELECTION, this.onUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetClothingChangeUpdateEvent.SHOW_CLOTHING_EDITOR, this.onUpdate);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetClothingChangeUpdateEvent.SHOW_GENDER_SELECTION, this.onUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetClothingChangeUpdateEvent.SHOW_CLOTHING_EDITOR, this.onUpdate);
    }
  }
  onUpdate = __name((event) => {
    switch (event.type) {
      case RoomWidgetClothingChangeUpdateEvent.SHOW_GENDER_SELECTION:
        this.showGenderSelectionInterface(event);
        break;
    }
  }, "onUpdate");
  showGenderSelectionInterface(roomWidgetClothingChangeUpdateEvent) {
    this.hideGenderSelectionInterface();
    this._objectId = roomWidgetClothingChangeUpdateEvent.objectId;
    this._objectCategory = roomWidgetClothingChangeUpdateEvent.objectCategory;
    this._roomId = roomWidgetClothingChangeUpdateEvent.roomId;
    let assetByName = this.assets?.getAssetByName("boygirl");
    if (assetByName?.content == null) return;
    this._genderSelectionWindow = this.windowManager?.createWindow(
      "clothing change gender selection",
      "",
      HabboWindowType.CONTAINER,
      HabboWindowStyle.NULL,
      HabboWindowParam.MOUSE_DRAGGING_TARGET |
        HabboWindowParam.PARENT_WINDOW |
        HabboWindowParam.EXPAND_TO_ACCOMMODATE_CHILDREN |
        HabboWindowParam.INPUT_EVENT_PROCESSOR,
      new FlashRectangle(100, 100, 200, 200),
      null,
      0,
    );
    this._genderSelectionWindow?.buildFromXML(assetByName.content);
    this._genderSelectionWindow?.addEventListener(WindowMouseEvent.CLICK, this.onGenderSelectionMouseEvent);
    this._genderSelectionWindow?.center();
    let element = this._genderSelectionWindow?.findChildByTag("close");
    if (element != null) {
      element.procedure = this.onGenderSelectionWindowClose;
    }
    element = this._genderSelectionWindow?.findChildByName(ClothingChangeFurnitureWidget.ELEM_BOY) ?? null;
    element?.addEventListener(WindowMouseEvent.CLICK, this.onGenderSelectionMouseEvent);
    element = this._genderSelectionWindow?.findChildByName(ClothingChangeFurnitureWidget.ELEM_GIRL) ?? null;
    element?.addEventListener(WindowMouseEvent.CLICK, this.onGenderSelectionMouseEvent);
  }
  hideGenderSelectionInterface() {
    this._genderSelectionWindow?.dispose();
    this._genderSelectionWindow = null;
  }
  onGenderSelectionWindowClose = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hideGenderSelectionInterface();
    }
  }, "onGenderSelectionWindowClose");
  onGenderSelectionMouseEvent = __name((event) => {
    switch (event.target?.name ?? "") {
      case ClothingChangeFurnitureWidget.ELEM_BOY:
        this.requestEditor(ClothingChangeFurnitureWidget.MALE);
        this.hideGenderSelectionInterface();
        break;
      case ClothingChangeFurnitureWidget.ELEM_GIRL:
        this.requestEditor(ClothingChangeFurnitureWidget.FEMALE);
        this.hideGenderSelectionInterface();
        break;
      case "close":
      case "close_btn":
        this.hideGenderSelectionInterface();
        break;
    }
  }, "onGenderSelectionMouseEvent");
  requestEditor(gender) {
    this.messageListener?.processWidgetMessage(
      new RoomWidgetClothingChangeMessage(
        RoomWidgetClothingChangeMessage.REQUEST_EDITOR,
        gender,
        this._objectId,
        this._objectCategory,
        this._roomId,
      ),
    );
  }
};
