var RoomAdsCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "RoomAdsCatalogWidget");
  }
  _purchaseInfoMessageEvent = null;
  _rooms = null;
  _isVipPurchaseInfo = false;
  _categoriesList = null;
  init() {
    if (!super.init() || this._catalog?.connection == null || this._catalog.roomEngine == null) return false;
    if (this._purchaseInfoMessageEvent == null) {
      this._purchaseInfoMessageEvent = new RoomAdPurchaseInfoEvent(this.onPurchaseInfoEvent);
      this._catalog.connection.addMessageEvent(this._purchaseInfoMessageEvent);
    }
    this._catalog.getRoomAdsPurchaseInfo();
    this.window
      ?.findChildByName("name_input_text")
      ?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onNameWindowEvent);
    this.window
      ?.findChildByName("desc_input_text")
      ?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onDescWindowEvent);
    this.window
      ?.findChildByName("room_drop_menu")
      ?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRoomDropMenuEvent);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.PURCHASE, this.onPurchaseConfirmationEvent);
    let roomAdPurchaseData = this._catalog.roomAdPurchaseData;
    let integer = this._catalog.getInteger("room_ad.duration.minutes", 120);
    let extensionMinutes = this.getExtensionMinutes(roomAdPurchaseData, integer);
    this._catalog.localization?.registerParameter("roomad.catalog_text", "duration", String(extensionMinutes));
    this._catalog.roomEngine.events.addEventListener?.(RoomEngineEvent.ROOM_INITIALIZED, this.onRoomInitialized);
    this.populateEventCategories();
    return true;
  }
  dispose() {
    this.window
      ?.findChildByName("name_input_text")
      ?.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onNameWindowEvent);
    this.window
      ?.findChildByName("desc_input_text")
      ?.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onDescWindowEvent);
    this.window
      ?.findChildByName("room_drop_menu")
      ?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onRoomDropMenuEvent);
    this._categoriesList?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onEventCategoryMenuEvent);
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.PURCHASE, this.onPurchaseConfirmationEvent);
    if (this._catalog != null) {
      if (this._purchaseInfoMessageEvent != null) {
        this._catalog.connection?.removeMessageEvent(this._purchaseInfoMessageEvent);
      }
      this._catalog.roomEngine?.events.removeEventListener?.(RoomEngineEvent.ROOM_INITIALIZED, this.onRoomInitialized);
    }
    this._purchaseInfoMessageEvent = null;
    this._rooms = null;
    this._categoriesList = null;
    this._catalog = null;
    super.dispose();
  }
  getExtensionMinutes(roomAdPurchaseData, durationMinutes) {
    if (!(this._catalog?.getBoolean("roomad.limited_extension") ?? false) || roomAdPurchaseData?.expirationTime == null)
      return durationMinutes;
    let now = Date.now();
    let time = roomAdPurchaseData.expirationTime.getTime();
    return (now - time) / (1e3 * 60) + durationMinutes;
  }
  populateEventCategories() {
    if (this.window == null) return;
    this._categoriesList?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onEventCategoryMenuEvent);
    this._categoriesList = this.window.findChildByName("categories_list");
    let categoryNames = [];
    for (let category of this._catalog?.navigator?.visibleEventCategories ?? [])
      if (category.visible) {
        categoryNames.push(`\${navigator.searchcode.title.eventcategory__${category.categoryId}}`);
      }
    this._categoriesList?.populate(categoryNames);
    if ((this._categoriesList?.numMenuItems ?? 0) > 0) {
      this._categoriesList.selection = 0;
    }
    this._categoriesList?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onEventCategoryMenuEvent);
  }
  onRoomInitialized = __name((event) => {
    if (!RoomId.isRoomPreviewerId(event.roomId)) {
      this.setDefaultRoom(event.roomId, false);
    }
  }, "onRoomInitialized");
  setDefaultRoom(activeRoomId, populateMenu = false) {
    let roomDropMenu = this.window?.findChildByName("room_drop_menu");
    if (roomDropMenu == null) return;
    if (this._rooms == null) {
      if (roomDropMenu.numMenuItems > 0) {
        roomDropMenu.selection = 0;
      }
      return;
    }
    let selectedIndex = 0;
    let roomNames = [];
    for (let i = 0; i < this._rooms.length; i++) {
      let room = this._rooms[i];
      if (populateMenu) {
        roomNames.push(room.roomName.length > 25 ? `${room.roomName.substring(0, 25)}...` : room.roomName);
      }
      if (room.roomId === activeRoomId) {
        selectedIndex = i;
      }
    }
    if (populateMenu) {
      if (roomNames.length === 0) {
        roomNames.push(
          this._catalog?.localization?.getLocalization("roomad.no.available.room", "roomad.no.available.room") ??
            "roomad.no.available.room",
        );
      }
      roomDropMenu.populate(roomNames);
    }
    let selectedRoom = this._rooms[selectedIndex] ?? null;
    if (selectedRoom == null) {
      roomDropMenu.selection = 0;
      return;
    }
    roomDropMenu.selection = selectedIndex;
    let purchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (purchaseData == null) {
      purchaseData = new RoomAdPurchaseData();
      if (this._catalog) {
        this._catalog.roomAdPurchaseData = purchaseData;
      }
    }
    purchaseData.flatId = selectedRoom.roomId;
  }
  setExtendData() {
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (roomAdPurchaseData == null || !roomAdPurchaseData.extended) return;
    let nameInputText = this.window?.findChildByName("name_input_text");
    let descriptionInputText = this.window?.findChildByName("desc_input_text");
    if (nameInputText != null) {
      nameInputText.caption = roomAdPurchaseData.name ?? "";
    }
    if (descriptionInputText != null) {
      descriptionInputText.caption = roomAdPurchaseData.description;
    }
    let roomEntryData = new RoomEntryData(roomAdPurchaseData.flatId, roomAdPurchaseData.roomName ?? "", false);
    this._rooms?.push(roomEntryData);
    if (this._categoriesList == null) {
      this._categoriesList = this.window?.findChildByName("categories_list");
    }
    if (this._categoriesList != null && roomAdPurchaseData.categoryId > 0) {
      this._categoriesList.selection = roomAdPurchaseData.categoryId - 1;
    }
  }
  onPurchaseInfoEvent = __name((event) => {
    if (this.window == null || this.window.disposed) return;
    let parser = event.getParser();
    this._rooms = parser.rooms;
    this._isVipPurchaseInfo = parser.isVip;
    this.setExtendData();
    this.populateEventCategories();
    this.setDefaultRoom(this._catalog?.roomEngine?.activeRoomId ?? 0, true);
    let offer = this.selectedOffer();
    if (offer == null) return;
    this.events?.dispatchEvent?.(new SelectProductEvent(offer));
    let purchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (purchaseData == null) {
      purchaseData = new RoomAdPurchaseData();
      if (this._catalog) {
        this._catalog.roomAdPurchaseData = purchaseData;
      }
    }
    purchaseData.offerId = offer.offerId;
    let priceContainer = this.window.findChildByName("price_container");
    if (priceContainer != null) {
      this._catalog?.utils.showPriceInContainer(priceContainer, offer);
    }
  }, "onPurchaseInfoEvent");
  onPurchaseConfirmationEvent = __name((event) => {
    this._catalog?.getRoomAdsPurchaseInfo();
    let nameInputText = this.window?.findChildByName("name_input_text");
    let descriptionInputText = this.window?.findChildByName("desc_input_text");
    if (nameInputText != null) {
      nameInputText.caption = "";
    }
    if (descriptionInputText != null) {
      descriptionInputText.caption = "";
    }
    this._catalog?.roomAdPurchaseData?.clear();
  }, "onPurchaseConfirmationEvent");
  onNameWindowEvent = __name((event) => {
    let target = event.target;
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (target != null && roomAdPurchaseData != null) {
      roomAdPurchaseData.name = target.text;
    }
  }, "onNameWindowEvent");
  onDescWindowEvent = __name((event) => {
    let target = event.target;
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (target != null && roomAdPurchaseData != null) {
      roomAdPurchaseData.description = target.text;
    }
  }, "onDescWindowEvent");
  onRoomDropMenuEvent = __name((event) => {
    if (event.type !== WindowEvent.WINDOW_EVENT_SELECTED || (this._rooms?.length ?? 0) === 0) return;
    let target = event.target;
    if (target == null) return;
    let room = this._rooms?.[target.selection] ?? null;
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (room == null || roomAdPurchaseData == null) return;
    roomAdPurchaseData.flatId = room.roomId;
    let durationMinutes = this._catalog?.getInteger("room_ad.duration.minutes", 120) ?? 120;
    if (room.roomId === roomAdPurchaseData.extendedFlatId) {
      durationMinutes = this.getExtensionMinutes(roomAdPurchaseData, durationMinutes);
    }
    this._catalog?.localization?.registerParameter("roomad.catalog_text", "duration", String(durationMinutes));
    let ctlgText1 = this.window?.findChildByName("ctlg_text_1");
    if (ctlgText1 != null) {
      ctlgText1.caption =
        this._catalog?.localization?.getLocalization("roomad.catalog_text") ?? "${roomad.catalog_text}";
    }
  }, "onRoomDropMenuEvent");
  onEventCategoryMenuEvent = __name((event) => {
    let visibleIndex = 0;
    let categoryId = -1;
    let selection = this._categoriesList?.selection ?? 0;
    for (let category of this._catalog?.navigator?.visibleEventCategories ?? [])
      if (category.visible) {
        if (selection === visibleIndex) {
          categoryId = category.categoryId;
          break;
        }
        visibleIndex++;
      }
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (roomAdPurchaseData != null) {
      roomAdPurchaseData.categoryId = categoryId;
    }
  }, "onEventCategoryMenuEvent");
  selectedOffer() {
    let offers = this.page?.offers ?? [];
    if (offers.length === 1) return offers[0] ?? null;
    for (let candidate of offers) {
      let offer = candidate;
      if (
        (offer.clubLevel === HabboClubLevelEnum.VIP && this._isVipPurchaseInfo) ||
        (offer.clubLevel !== HabboClubLevelEnum.VIP && !this._isVipPurchaseInfo)
      )
        return offer;
    }
    return null;
  }
};
