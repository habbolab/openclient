var PresentFurniWidget = class PresentFurniWidget extends RoomWidgetBase {
  static {
    __name(this, "PresentFurniWidget");
  }
  static TYPE_FLOOR = "floor";
  static TYPE_WALLPAPER = "wallpaper";
  static TYPE_LANDSCAPE = "landscape";
  _presentConfiguration;
  _catalog;
  _inventory;
  _roomEngine;
  _window = null;
  _objectId = -1;
  _classId = 0;
  _itemType = "";
  _productCode = "";
  _text = "";
  _controller = false;
  _openRequested = false;
  _senderFigure = null;
  _senderName = null;
  _placedItemId = -1;
  _placedItemType = "";
  _placedInRoom = false;
  _trustedSender = false;
  constructor(e, t, r, a, s, o, d, c) {
    super(e, t, r, a);
    this._presentConfiguration = s;
    this._catalog = o;
    this._inventory = d;
    this._roomEngine = c;
  }
  dispose() {
    this.hideInterface();
    this._presentConfiguration = null;
    this._catalog = null;
    this._inventory = null;
    this._roomEngine = null;
    super.dispose();
  }
  registerUpdateEvents(e) {
    if (e != null) {
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER, this.onObjectUpdate);
      e.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      e.addEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO, this.onEcotronUpdate);
      super.registerUpdateEvents(e);
    }
  }
  unregisterUpdateEvents(e) {
    if (e != null) {
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER, this.onObjectUpdate);
      e.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      e.removeEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO, this.onEcotronUpdate);
    }
  }
  onObjectUpdate = __name((e) => {
    switch (e.type) {
      case RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO:
        this.hideInterface();
        this._openRequested = false;
        this._objectId = e.objectId;
        this._text = e.text;
        this._controller = e.controller;
        this._senderName = e.purchaserName;
        this._senderFigure = e.purchaserFigure;
        this._trustedSender = e.trustedSender;
        this.showInterface();
        this.showIcon(e.iconBitmapData);
        break;
      case RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR:
      case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE:
      case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER:
      case RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB:
      case RoomWidgetPresentDataUpdateEvent.CONTENTS:
        if (!this._openRequested) return;
        switch (
          ((this._objectId = e.objectId),
          (this._classId = e.classId),
          (this._itemType = e.itemType),
          (this._productCode = e.productCode),
          (this._text = e.text),
          (this._controller = e.controller),
          (this._placedItemId = e.placedItemId),
          (this._placedItemType = e.placedItemType),
          (this._placedInRoom = e.placedInRoom),
          this.showGiftOpenedInterface(),
          e.type)
        ) {
          case RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR:
            this.showCustomIcon("packagecard_icon_floor");
            break;
          case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE:
            this.showCustomIcon("packagecard_icon_landscape");
            break;
          case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER:
            this.showCustomIcon("packagecard_icon_wallpaper");
            break;
          case RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB:
            this.showCustomIcon("packagecard_icon_hc");
            break;
          default:
            this.showIcon(e.iconBitmapData);
            break;
        }
        break;
      case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE:
        if (!this._openRequested) return;
        this.showIcon(e.iconBitmapData);
        break;
    }
  }, "onObjectUpdate");
  onRoomObjectRemoved = __name((e) => {
    if (e.id === this._objectId) {
      this.hideInterface();
    }
    if (e.id === this._placedItemId && this._placedInRoom) {
      this._placedInRoom = false;
      this.updateRoomAndInventoryButtons();
    }
  }, "onRoomObjectRemoved");
  onEcotronUpdate = __name((e) => {
    if (e.type === RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO) {
      this.hideInterface();
    }
  }, "onEcotronUpdate");
  showCustomIcon(e) {
    let r = this.assets?.getAssetByName(e)?.content;
    this.showIcon(r ?? null);
  }
  showIcon(e) {
    let t = e ?? new BitmapData(1, 1, true, 0);
    if (this._window == null || this._window.disposed) return;
    let r = this._window.findChildByName("gift_image");
    if (r == null) return;
    r.bitmap?.dispose();
    r.bitmap = new BitmapData(r.width, r.height, true, 0);
    let a = new FlashPoint((r.width - t.width) / 2, (r.height - t.height) / 2);
    r.bitmap.copyPixels(t, t.rect, a);
  }
  showGiftOpenedInterface() {
    if (this._objectId < 0) return;
    this._window?.dispose();
    let e = this.assets?.getAssetByName("packagecard_new_opened");
    this._window = this.windowManager?.buildFromXML(e?.content);
    this._window?.center();
    if (this._window == null) return;
    if (!this.isUnknownSender()) {
      let o = "widget.furni.present.window.title_from";
      this.localizations?.registerParameter(o, "name", this._senderName ?? "");
      this._window.caption = this.localizations?.getLocalization(o, this._senderName ?? "") ?? "";
    }
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._window.findChildByName("close_button")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let t = this._window.findChildByName("image_bg");
    let r = this.assets?.getAssetByName("gift_icon_background");
    if (t != null && r?.content != null) {
      t.bitmap?.dispose();
      t.bitmap = r.content.clone();
    }
    let a = this._window.findChildByName("gift_message");
    if (a != null)
      if (this._text != null) {
        let o = "widget.furni.present.message_opened";
        if (this.isSpacesItem()) {
          o = "widget.furni.present.spaces.message_opened";
        }
        this.localizations?.registerParameter(o, "product", this._text);
        a.text = this.isClubItem() ? this._text : (this.localizations?.getLocalization(o, this._text) ?? this._text);
      } else a.visible = false;
    let s = this._window.findChildByName("give_gift_button");
    if (s != null)
      if (this.isUnknownSender()) s.visible = false;
      else {
        let o = "widget.furni.present.give_gift";
        this.localizations?.registerParameter(o, "name", this._senderName ?? "");
        s.caption = this.localizations?.getLocalization(o, this._senderName ?? "") ?? "";
        s.addEventListener(WindowMouseEvent.CLICK, this.onGiveGiftOpened);
      }
    this.prepareAvatarImageContainer();
    this.updateGiftDialogAvatarImage(this._senderFigure ?? "");
    this.updateRoomAndInventoryButtons();
    this.selectGiftedObject();
  }
  isSpacesItem() {
    let e = false;
    if (this._itemType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
      let t = this.presentWidgetHandler.container?.sessionDataManager?.getWallItemData(this._classId);
      if (t != null) {
        e =
          t.className === PresentFurniWidget.TYPE_FLOOR ||
          t.className === PresentFurniWidget.TYPE_LANDSCAPE ||
          t.className === PresentFurniWidget.TYPE_WALLPAPER;
      }
    }
    return e;
  }
  isClubItem() {
    return (
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_CLUB || this._itemType === ProductTypeEnum.PRODUCT_TYPE_CURRENCY
    );
  }
  updateRoomAndInventoryButtons() {
    if (this._window == null || this._window.disposed) return;
    let e = this.isSpacesItem();
    let t = this._placedItemId <= 0 && isBuildersClubProductCode(this._productCode);
    let r =
      this._placedItemId > 0 ||
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_STUFF ||
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_ITEM ||
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_PET;
    let a = e || this.isClubItem() || t || !r;
    let s = this._window.findChildByName("keep_in_room_button");
    if (s != null) {
      s.addEventListener(WindowMouseEvent.CLICK, this.onKeepInRoom);
      s.visible = this._placedInRoom && !a;
    }
    let o = this._window.findChildByName("place_in_room_button");
    if (o != null) {
      o.addEventListener(WindowMouseEvent.CLICK, this.onPlaceInRoom);
      o.visible = !this._placedInRoom && !a;
      if (e) {
        o.disable();
      }
    }
    let d = this._window.findChildByName("put_in_inventory_button");
    if (d != null) {
      d.addEventListener(WindowMouseEvent.CLICK, this.onPutInInventory);
      d.enable();
      d.visible = !a;
    }
    let c = this._window.findChildByName("close_button");
    if (c != null) {
      c.visible = t;
    }
    let f = this._window.findChildByName("separator");
    let l = this._window.findChildByName("give_container");
    if (f != null) {
      f.visible = this.isUnknownSender();
    }
    if (l != null) {
      l.visible = !this.isUnknownSender();
    }
    this._window.findChildByName("button_list")?.arrangeListItems();
    this._window.findChildByName("give_element_list")?.arrangeListItems();
    this._window.findChildByName("element_list")?.arrangeListItems();
    this._window.resizeToFitContent();
  }
  resetAndHideInterface() {
    this._openRequested = false;
    this._placedItemId = -1;
    this._placedInRoom = false;
    this.hideInterface();
  }
  onKeepInRoom = __name((e) => {
    this.resetAndHideInterface();
  }, "onKeepInRoom");
  onPlaceInRoom = __name((e) => {
    e.target?.disable();
    if (this._placedItemId > 0 && !this._placedInRoom) {
      let r = null;
      switch (this._placedItemType) {
        case ProductTypeEnum.PRODUCT_TYPE_STUFF:
          r = this._inventory?.getFloorItemById(-this._placedItemId) ?? null;
          if (this.requestSelectedFurniPlacement(r)) {
            this._inventory?.removeUnseenFurniCounter(this._placedItemId);
          }
          break;
        case ProductTypeEnum.PRODUCT_TYPE_ITEM:
          r = this._inventory?.getWallItemById(this._placedItemId) ?? null;
          if (this.requestSelectedFurniPlacement(r)) {
            this._inventory?.removeUnseenFurniCounter(this._placedItemId);
          }
          break;
        case ProductTypeEnum.PRODUCT_TYPE_PET:
          if (this._inventory?.placePetToRoom(this._placedItemId, false)) {
            this._inventory?.removeUnseenPetCounter(this._placedItemId);
          }
          break;
      }
    }
    this.resetAndHideInterface();
  }, "onPlaceInRoom");
  requestSelectedFurniPlacement(e) {
    return e == null ||
      e.category === FurniCategory.FLOOR ||
      e.category === FurniCategory.WALL_PAPER ||
      e.category === FurniCategory.LANDSCAPE
      ? false
      : (this._inventory?.requestSelectedFurniToMover(e) ?? false);
  }
  onPutInInventory = __name((e) => {
    e.target?.disable();
    if (this._placedItemId > 0 && this._placedInRoom)
      if (this._placedItemType === ProductTypeEnum.PRODUCT_TYPE_PET)
        this.presentWidgetHandler.container?.roomSession?.pickUpPet(this._placedItemId);
      else {
        let r = this.presentWidgetHandler.container?.roomSession?.roomId ?? 0;
        let a = this._roomEngine?.getRoomObject(
          r,
          this._placedItemId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
        if (a != null) {
          this._roomEngine?.modifyRoomObject(
            a.getId(),
            RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
            RoomObjectOperationEnum.OBJECT_PICKUP,
          );
        }
      }
    this.resetAndHideInterface();
  }, "onPutInInventory");
  showInterface() {
    if (this._objectId < 0) return;
    this._window?.dispose();
    let e = this.assets?.getAssetByName("packagecard_new");
    this._window = this.windowManager?.buildFromXML(e?.content);
    this._window?.center();
    if (this._window == null) return;
    if (!this.isUnknownSender()) {
      let d = "widget.furni.present.window.title_from";
      this.localizations?.registerParameter(d, "name", this._senderName ?? "");
      this._window.caption = this.localizations?.getLocalization(d, this._senderName ?? "") ?? "";
    }
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let t = this._window.findChildByName("gift_card");
    if (t != null) {
      let d = this._presentConfiguration?.getProperty("catalog.gift_wrapping_new.gift_card") ?? "";
      if (d !== "") {
        t.assetUri = "${image.library.url}Giftcards/" + d + ".png";
      }
    }
    this.prepareAvatarImageContainer();
    if (this.isUnknownSender()) {
      this.updateUnknownSenderAvatarImage();
    } else {
      this.updateGiftDialogAvatarImage(this._senderFigure ?? "");
    }
    if (this._trustedSender) {
      let d = this._window.findChildByName("gift_card");
      if (d != null) {
        d.assetUri = "catalogue_giftcard_staff";
      }
    } else {
      let d = this._window.findChildByName("warning_foreground_border");
      if (d != null) {
        d.color = 11599948;
      }
      let c = this._window.findChildByName("warning_icon");
      if (c != null) {
        c.assetUri = "catalogue_icon_alert_s";
        c.width = 26;
        c.height = 26;
        c.x = 22;
        c.y = 12;
      }
      let f = this._window.findChildByName("warning_text");
      let l = "gift.untrusted.banner.text";
      this.localizations?.registerParameter(l, "name", "not trusted gift sender");
      if (f != null) {
        f.text = this.localizations?.getLocalization(l, this._senderName ?? "") ?? "";
      }
    }
    let r = this._window.findChildByName("message_text");
    if (r != null) {
      r.text = this._text;
    }
    let a = this._window.findChildByName("message_from");
    if (a != null)
      if (this.isUnknownSender()) a.visible = false;
      else {
        let d = "widget.furni.present.message_from";
        this.localizations?.registerParameter(d, "name", this._senderName ?? "");
        a.text = this.localizations?.getLocalization(d, this._senderName ?? "") ?? "";
        a.addEventListener(WindowMouseEvent.CLICK, this.onSenderNameClick);
      }
    let s = this._window.findChildByName("button_list");
    if (s != null) {
      let d = s.getListItemByName("give_gift_button");
      if (d != null) {
        if (!this.isUnknownSender()) {
          let f = "widget.furni.present.give_gift";
          this.localizations?.registerParameter(f, "name", this._senderName ?? "");
          d.caption = this.localizations?.getLocalization(f, this._senderName ?? "") ?? "";
        }
        if (this._controller) {
          d.addEventListener(WindowMouseEvent.CLICK, this.onGiveGift);
        }
        if (!this._controller || this.isUnknownSender()) {
          d.visible = false;
        }
      }
      let c = this._window.findChildByName("open_gift_button");
      if (c != null) {
        if (this._controller) {
          c.addEventListener(WindowMouseEvent.CLICK, this.onOpenGift);
        } else {
          c.visible = false;
        }
      }
      s.arrangeListItems();
    }
    let o = this._window.findChildByName("element_list");
    if (o != null) {
      o.x = o.spacing;
      this._window.resizeToFitContent();
      let d = o.parent;
      if (d != null) {
        d.height = o.x + o.height;
      }
    }
  }
  isUnknownSender() {
    return this._senderName == null || this._senderName.length === 0;
  }
  onClose = __name((e) => {
    this._openRequested = false;
    this.hideInterface();
  }, "onClose");
  onGiveGift = __name((e) => {
    this.openGiftShop();
    this.presentWidgetHandler.container?.habboTracking?.trackEventLog(
      "Catalog",
      "click",
      "client.return_gift_from_open_giftcard.clicked",
    );
  }, "onGiveGift");
  onGiveGiftOpened = __name((e) => {
    this.openGiftShop();
    this.presentWidgetHandler.container?.habboTracking?.trackEventLog(
      "Catalog",
      "click",
      "client.return_gift_from_opened_present.clicked",
    );
  }, "onGiveGiftOpened");
  openGiftShop() {
    if (!this.isUnknownSender() && this._catalog != null) {
      this._catalog.giftReceiver = this._senderName;
    }
    this._catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_GIFT_SHOP);
  }
  getExtendedProfile() {
    if (!this.isUnknownSender()) {
      this._catalog?.connection?.send(new GetExtendedProfileByNameMessageComposer(this._senderName ?? ""));
    }
  }
  onSenderImageClick = __name((e) => {
    this.getExtendedProfile();
  }, "onSenderImageClick");
  onSenderNameClick = __name((e) => {
    this.getExtendedProfile();
  }, "onSenderNameClick");
  onOpenGift = __name((e) => {
    this.sendOpen();
  }, "onOpenGift");
  getAvatarFaceBitmap(e) {
    let t = this.presentWidgetHandler.container?.avatarRenderManager_;
    if (t == null || e == null || e.length === 0) return null;
    let r = t.createAvatarImage(e, AvatarScaleType.LARGE, null, this);
    let a = r?.getCroppedImage(AvatarSetType.HEAD) ?? null;
    r?.dispose();
    return a;
  }
  avatarImageReady(e) {
    if (!(this._window == null || this._window.disposed)) {
      if (e === this._senderFigure) {
        this.updateGiftDialogAvatarImage(e);
      }
    }
  }
  prepareAvatarImageContainer() {
    let e = this._window?.findChildByName("avatar_image_region");
    if (e != null) {
      if (this.isUnknownSender()) {
        e.disable();
      } else {
        e.addEventListener(WindowMouseEvent.CLICK, this.onSenderImageClick);
      }
    }
  }
  updateGiftDialogAvatarImage(e) {
    let t = this.getAvatarFaceBitmap(e);
    if (t != null) {
      this.updateAvatarImageContainer(t);
    }
  }
  updateUnknownSenderAvatarImage() {
    let t = this.assets?.getAssetByName("gift_incognito")?.content;
    if (t != null) {
      this.updateAvatarImageContainer(t.clone());
    }
  }
  updateAvatarImageContainer(e) {
    if (e == null || this._window == null) return;
    let t = this._window.findChildByName("avatar_image");
    if (t == null) return;
    let r = this._window.findChildByName("staff_image");
    let a = this._window.findChildByName("avatar_image_container");
    if (this._trustedSender && this.isUnknownSender()) {
      t.disable();
      if (r != null && a != null) {
        r.y = a.height / 2 - t.height / 2;
      }
    } else {
      if (a != null) {
        t.bitmap = e;
        t.width = e.width;
        t.height = e.height;
        t.x = a.width / 2 - t.width / 2;
        t.y = a.height / (this._trustedSender ? 1.5 : 2) - t.height / 2;
      }
    }
    if (!this._trustedSender && r != null) {
      r.parent?.removeChild(r);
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
      this.hideInterface();
      this.messageListener?.processWidgetMessage(
        new RoomWidgetPresentOpenMessage(RoomWidgetPresentOpenMessage.OPEN_PRESENT, this._objectId),
      );
    }
  }
  selectGiftedObject() {
    if (this._placedItemId <= 0 || !this._placedInRoom) return;
    let e = this._roomEngine?.activeRoomId ?? 0;
    if (this._placedItemType === ProductTypeEnum.PRODUCT_TYPE_PET) {
      let t = this._roomEngine?.getRoomObjectCount(e, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
      for (let r = 0; r < t; r++) {
        let a = this._roomEngine?.getRoomObjectWithIndex(e, r, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
        if (a == null) continue;
        let s = this.presentWidgetHandler.container?.roomSession?.userDataManager?.getUserDataByIndex(a.getId());
        if (s != null && s.webID === this._placedItemId) {
          this._roomEngine?.selectRoomObject(e, s.roomObjectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER);
          break;
        }
      }
    } else this._roomEngine?.selectRoomObject(e, this._placedItemId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE);
  }
  get presentWidgetHandler() {
    return this._handler;
  }
};
