var RoomAdsCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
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
  getExtensionMinutes(roomAdPurchaseData, r) {
    if (!(this._catalog?.getBoolean("roomad.limited_extension") ?? false) || roomAdPurchaseData?.expirationTime == null)
      return r;
    let s = Date.now();
    let time = roomAdPurchaseData.expirationTime.getTime();
    return (s - time) / (1e3 * 60) + r;
  }
  populateEventCategories() {
    if (this.window == null) return;
    this._categoriesList?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onEventCategoryMenuEvent);
    this._categoriesList = this.window.findChildByName("categories_list");
    let t = [];
    for (let r of this._catalog?.navigator?.visibleEventCategories ?? [])
      if (r.visible) {
        t.push(`\${navigator.searchcode.title.eventcategory__${r.categoryId}}`);
      }
    this._categoriesList?.populate(t);
    if ((this._categoriesList?.numMenuItems ?? 0) > 0) {
      this._categoriesList.selection = 0;
    }
    this._categoriesList?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onEventCategoryMenuEvent);
  }
  onRoomInitialized = __name((t) => {
    if (!RoomId.isRoomPreviewerId(t.roomId)) {
      this.setDefaultRoom(t.roomId, false);
    }
  }, "onRoomInitialized");
  setDefaultRoom(t, r = false) {
    let childByName = this.window?.findChildByName("room_drop_menu");
    if (childByName == null) return;
    if (this._rooms == null) {
      if (childByName.numMenuItems > 0) {
        childByName.selection = 0;
      }
      return;
    }
    let s = 0;
    let o = [];
    for (let i = 0; i < this._rooms.length; i++) {
      let l = this._rooms[i];
      if (r) {
        o.push(l.roomName.length > 25 ? `${l.roomName.substring(0, 25)}...` : l.roomName);
      }
      if (l.roomId === t) {
        s = i;
      }
    }
    if (r) {
      if (o.length === 0) {
        o.push(
          this._catalog?.localization?.getLocalization("roomad.no.available.room", "roomad.no.available.room") ??
            "roomad.no.available.room",
        );
      }
      childByName.populate(o);
    }
    let d = this._rooms[s] ?? null;
    if (d == null) {
      childByName.selection = 0;
      return;
    }
    childByName.selection = s;
    let c = this._catalog?.roomAdPurchaseData ?? null;
    if (c == null) {
      c = new RoomAdPurchaseData();
      if (this._catalog) {
        this._catalog.roomAdPurchaseData = c;
      }
    }
    c.flatId = d.roomId;
  }
  setExtendData() {
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (roomAdPurchaseData == null || !roomAdPurchaseData.extended) return;
    let childByName = this.window?.findChildByName("name_input_text");
    let childByName2 = this.window?.findChildByName("desc_input_text");
    if (childByName != null) {
      childByName.caption = roomAdPurchaseData.name ?? "";
    }
    if (childByName2 != null) {
      childByName2.caption = roomAdPurchaseData.description;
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
  onPurchaseInfoEvent = __name((t) => {
    if (this.window == null || this.window.disposed) return;
    let parser = t.getParser();
    this._rooms = parser.rooms;
    this._isVipPurchaseInfo = parser.isVip;
    this.setExtendData();
    this.populateEventCategories();
    this.setDefaultRoom(this._catalog?.roomEngine?.activeRoomId ?? 0, true);
    let s = this.selectedOffer();
    if (s == null) return;
    this.events?.dispatchEvent?.(new SelectProductEvent(s));
    let o = this._catalog?.roomAdPurchaseData ?? null;
    if (o == null) {
      o = new RoomAdPurchaseData();
      if (this._catalog) {
        this._catalog.roomAdPurchaseData = o;
      }
    }
    o.offerId = s.offerId;
    let childByName = this.window.findChildByName("price_container");
    if (childByName != null) {
      this._catalog?.utils.showPriceInContainer(childByName, s);
    }
  }, "onPurchaseInfoEvent");
  onPurchaseConfirmationEvent = __name((t) => {
    this._catalog?.getRoomAdsPurchaseInfo();
    let childByName = this.window?.findChildByName("name_input_text");
    let childByName2 = this.window?.findChildByName("desc_input_text");
    if (childByName != null) {
      childByName.caption = "";
    }
    if (childByName2 != null) {
      childByName2.caption = "";
    }
    this._catalog?.roomAdPurchaseData?.clear();
  }, "onPurchaseConfirmationEvent");
  onNameWindowEvent = __name((t) => {
    let target = t.target;
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (target != null && roomAdPurchaseData != null) {
      roomAdPurchaseData.name = target.text;
    }
  }, "onNameWindowEvent");
  onDescWindowEvent = __name((t) => {
    let target = t.target;
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (target != null && roomAdPurchaseData != null) {
      roomAdPurchaseData.description = target.text;
    }
  }, "onDescWindowEvent");
  onRoomDropMenuEvent = __name((t) => {
    if (t.type !== WindowEvent.WINDOW_EVENT_SELECTED || (this._rooms?.length ?? 0) === 0) return;
    let target = t.target;
    if (target == null) return;
    let a = this._rooms?.[target.selection] ?? null;
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (a == null || roomAdPurchaseData == null) return;
    roomAdPurchaseData.flatId = a.roomId;
    let o = this._catalog?.getInteger("room_ad.duration.minutes", 120) ?? 120;
    if (a.roomId === roomAdPurchaseData.extendedFlatId) {
      o = this.getExtensionMinutes(roomAdPurchaseData, o);
    }
    this._catalog?.localization?.registerParameter("roomad.catalog_text", "duration", String(o));
    let childByName = this.window?.findChildByName("ctlg_text_1");
    if (childByName != null) {
      childByName.caption =
        this._catalog?.localization?.getLocalization("roomad.catalog_text") ?? "${roomad.catalog_text}";
    }
  }, "onRoomDropMenuEvent");
  onEventCategoryMenuEvent = __name((t) => {
    let r = 0;
    let a = -1;
    let selection = this._categoriesList?.selection ?? 0;
    for (let d of this._catalog?.navigator?.visibleEventCategories ?? [])
      if (d.visible) {
        if (selection === r) {
          a = d.categoryId;
          break;
        }
        r++;
      }
    let roomAdPurchaseData = this._catalog?.roomAdPurchaseData ?? null;
    if (roomAdPurchaseData != null) {
      roomAdPurchaseData.categoryId = a;
    }
  }, "onEventCategoryMenuEvent");
  selectedOffer() {
    let offers = this.page?.offers ?? [];
    if (offers.length === 1) return offers[0] ?? null;
    for (let r of offers) {
      let a = r;
      if (
        (a.clubLevel === HabboClubLevelEnum.VIP && this._isVipPurchaseInfo) ||
        (a.clubLevel !== HabboClubLevelEnum.VIP && !this._isVipPurchaseInfo)
      )
        return a;
    }
    return null;
  }
};
