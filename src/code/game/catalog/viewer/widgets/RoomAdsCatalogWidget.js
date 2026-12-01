var RoomAdsCatalogWidget = class extends CatalogWidget {
  constructor(t, r) {
    super(t);
    this._catalog = r;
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
    let t = this._catalog.roomAdPurchaseData;
    let r = this._catalog.getInteger("room_ad.duration.minutes", 120);
    let a = this.getExtensionMinutes(t, r);
    this._catalog.localization?.registerParameter("roomad.catalog_text", "duration", String(a));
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
  getExtensionMinutes(t, r) {
    if (!(this._catalog?.getBoolean("roomad.limited_extension") ?? false) || t?.expirationTime == null) return r;
    let s = Date.now();
    let o = t.expirationTime.getTime();
    return (s - o) / (1e3 * 60) + r;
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
    let a = this.window?.findChildByName("room_drop_menu");
    if (a == null) return;
    if (this._rooms == null) {
      if (a.numMenuItems > 0) {
        a.selection = 0;
      }
      return;
    }
    let s = 0;
    let o = [];
    for (let f = 0; f < this._rooms.length; f++) {
      let l = this._rooms[f];
      if (r) {
        o.push(l.roomName.length > 25 ? `${l.roomName.substring(0, 25)}...` : l.roomName);
      }
      if (l.roomId === t) {
        s = f;
      }
    }
    if (r) {
      if (o.length === 0) {
        o.push(
          this._catalog?.localization?.getLocalization("roomad.no.available.room", "roomad.no.available.room") ??
            "roomad.no.available.room",
        );
      }
      a.populate(o);
    }
    let d = this._rooms[s] ?? null;
    if (d == null) {
      a.selection = 0;
      return;
    }
    a.selection = s;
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
    let t = this._catalog?.roomAdPurchaseData ?? null;
    if (t == null || !t.extended) return;
    let r = this.window?.findChildByName("name_input_text");
    let a = this.window?.findChildByName("desc_input_text");
    if (r != null) {
      r.caption = t.name ?? "";
    }
    if (a != null) {
      a.caption = t.description;
    }
    let s = new RoomEntryData(t.flatId, t.roomName ?? "", false);
    this._rooms?.push(s);
    if (this._categoriesList == null) {
      this._categoriesList = this.window?.findChildByName("categories_list");
    }
    if (this._categoriesList != null && t.categoryId > 0) {
      this._categoriesList.selection = t.categoryId - 1;
    }
  }
  onPurchaseInfoEvent = __name((t) => {
    if (this.window == null || this.window.disposed) return;
    let a = t.getParser();
    this._rooms = a.rooms;
    this._isVipPurchaseInfo = a.isVip;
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
    let d = this.window.findChildByName("price_container");
    if (d != null) {
      this._catalog?.utils.showPriceInContainer(d, s);
    }
  }, "onPurchaseInfoEvent");
  onPurchaseConfirmationEvent = __name((t) => {
    this._catalog?.getRoomAdsPurchaseInfo();
    let r = this.window?.findChildByName("name_input_text");
    let a = this.window?.findChildByName("desc_input_text");
    if (r != null) {
      r.caption = "";
    }
    if (a != null) {
      a.caption = "";
    }
    this._catalog?.roomAdPurchaseData?.clear();
  }, "onPurchaseConfirmationEvent");
  onNameWindowEvent = __name((t) => {
    let r = t.target;
    let a = this._catalog?.roomAdPurchaseData ?? null;
    if (r != null && a != null) {
      a.name = r.text;
    }
  }, "onNameWindowEvent");
  onDescWindowEvent = __name((t) => {
    let r = t.target;
    let a = this._catalog?.roomAdPurchaseData ?? null;
    if (r != null && a != null) {
      a.description = r.text;
    }
  }, "onDescWindowEvent");
  onRoomDropMenuEvent = __name((t) => {
    if (t.type !== WindowEvent.WINDOW_EVENT_SELECTED || (this._rooms?.length ?? 0) === 0) return;
    let r = t.target;
    if (r == null) return;
    let a = this._rooms?.[r.selection] ?? null;
    let s = this._catalog?.roomAdPurchaseData ?? null;
    if (a == null || s == null) return;
    s.flatId = a.roomId;
    let o = this._catalog?.getInteger("room_ad.duration.minutes", 120) ?? 120;
    if (a.roomId === s.extendedFlatId) {
      o = this.getExtensionMinutes(s, o);
    }
    this._catalog?.localization?.registerParameter("roomad.catalog_text", "duration", String(o));
    let d = this.window?.findChildByName("ctlg_text_1");
    if (d != null) {
      d.caption = this._catalog?.localization?.getLocalization("roomad.catalog_text") ?? "${roomad.catalog_text}";
    }
  }, "onRoomDropMenuEvent");
  onEventCategoryMenuEvent = __name((t) => {
    let r = 0;
    let a = -1;
    let s = this._categoriesList?.selection ?? 0;
    for (let d of this._catalog?.navigator?.visibleEventCategories ?? [])
      if (d.visible) {
        if (s === r) {
          a = d.categoryId;
          break;
        }
        r++;
      }
    let o = this._catalog?.roomAdPurchaseData ?? null;
    if (o != null) {
      o.categoryId = a;
    }
  }, "onEventCategoryMenuEvent");
  selectedOffer() {
    let t = this.page?.offers ?? [];
    if (t.length === 1) return t[0] ?? null;
    for (let r of t) {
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
