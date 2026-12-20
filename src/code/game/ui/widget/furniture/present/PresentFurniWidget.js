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
  constructor(
    roomWidgetHandler,
    windowManagerComponent,
    assetLibraryCollection,
    localizationManager,
    presentConfiguration,
    catalog,
    inventory,
    roomEngine,
  ) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this._presentConfiguration = presentConfiguration;
    this._catalog = catalog;
    this._inventory = inventory;
    this._roomEngine = roomEngine;
  }
  dispose() {
    this.hideInterface();
    this._presentConfiguration = null;
    this._catalog = null;
    this._inventory = null;
    this._roomEngine = null;
    super.dispose();
  }
  registerUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR, this.onObjectUpdate);
      eventDispatcher.addEventListener?.(
        RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE,
        this.onObjectUpdate,
      );
      eventDispatcher.addEventListener?.(
        RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER,
        this.onObjectUpdate,
      );
      eventDispatcher.addEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      eventDispatcher.addEventListener?.(RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO, this.onEcotronUpdate);
      super.registerUpdateEvents(eventDispatcher);
    }
  }
  unregisterUpdateEvents(eventDispatcher) {
    if (eventDispatcher != null) {
      eventDispatcher.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO, this.onObjectUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS, this.onObjectUpdate);
      eventDispatcher.removeEventListener?.(
        RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE,
        this.onObjectUpdate,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB, this.onObjectUpdate);
      eventDispatcher.removeEventListener?.(RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR, this.onObjectUpdate);
      eventDispatcher.removeEventListener?.(
        RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE,
        this.onObjectUpdate,
      );
      eventDispatcher.removeEventListener?.(
        RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER,
        this.onObjectUpdate,
      );
      eventDispatcher.removeEventListener?.(RoomWidgetRoomObjectUpdateEvent.FURNI_REMOVED, this.onRoomObjectRemoved);
      eventDispatcher.removeEventListener?.(
        RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO,
        this.onEcotronUpdate,
      );
    }
  }
  onObjectUpdate = __name((event) => {
    switch (event.type) {
      case RoomWidgetPresentDataUpdateEvent.UPDATE_PACKAGEINFO:
        this.hideInterface();
        this._openRequested = false;
        this._objectId = event.objectId;
        this._text = event.text;
        this._controller = event.controller;
        this._senderName = event.purchaserName;
        this._senderFigure = event.purchaserFigure;
        this._trustedSender = event.trustedSender;
        this.showInterface();
        this.showIcon(event.iconBitmapData);
        break;
      case RoomWidgetPresentDataUpdateEvent.CONTENTS_FLOOR:
      case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_LANDSCAPE:
      case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_WALLPAPER:
      case RoomWidgetPresentDataUpdateEvent.CONTENTS_CLUB:
      case RoomWidgetPresentDataUpdateEvent.CONTENTS:
        if (!this._openRequested) return;
        switch (
          ((this._objectId = event.objectId),
          (this._classId = event.classId),
          (this._itemType = event.itemType),
          (this._productCode = event.productCode),
          (this._text = event.text),
          (this._controller = event.controller),
          (this._placedItemId = event.placedItemId),
          (this._placedItemType = event.placedItemType),
          (this._placedInRoom = event.placedInRoom),
          this.showGiftOpenedInterface(),
          event.type)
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
            this.showIcon(event.iconBitmapData);
            break;
        }
        break;
      case RoomWidgetPresentDataUpdateEvent.UPDATE_CONTENTS_IMAGE:
        if (!this._openRequested) return;
        this.showIcon(event.iconBitmapData);
        break;
    }
  }, "onObjectUpdate");
  onRoomObjectRemoved = __name((event) => {
    if (event.id === this._objectId) {
      this.hideInterface();
    }
    if (event.id === this._placedItemId && this._placedInRoom) {
      this._placedInRoom = false;
      this.updateRoomAndInventoryButtons();
    }
  }, "onRoomObjectRemoved");
  onEcotronUpdate = __name((event) => {
    if (event.type === RoomWidgetEcotronBoxDataUpdateEvent.UPDATE_PACKAGEINFO) {
      this.hideInterface();
    }
  }, "onEcotronUpdate");
  showCustomIcon(assetName) {
    let content = this.assets?.getAssetByName(assetName)?.content;
    this.showIcon(content ?? null);
  }
  showIcon(bitmapData) {
    let icon = bitmapData ?? new BitmapData(1, 1, true, 0);
    if (this._window == null || this._window.disposed) return;
    let giftImage = this._window.findChildByName("gift_image");
    if (giftImage == null) return;
    giftImage.bitmap?.dispose();
    giftImage.bitmap = new BitmapData(giftImage.width, giftImage.height, true, 0);
    let flashPoint = new FlashPoint((giftImage.width - icon.width) / 2, (giftImage.height - icon.height) / 2);
    giftImage.bitmap.copyPixels(icon, icon.rect, flashPoint);
  }
  showGiftOpenedInterface() {
    if (this._objectId < 0) return;
    this._window?.dispose();
    let packagecardNewOpened = this.assets?.getAssetByName("packagecard_new_opened");
    this._window = this.windowManager?.buildFromXML(packagecardNewOpened?.content);
    this._window?.center();
    if (this._window == null) return;
    if (!this.isUnknownSender()) {
      let titleKey = "widget.furni.present.window.title_from";
      this.localizations?.registerParameter(titleKey, "name", this._senderName ?? "");
      this._window.caption = this.localizations?.getLocalization(titleKey, this._senderName ?? "") ?? "";
    }
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._window.findChildByName("close_button")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let imageBackground = this._window.findChildByName("image_bg");
    let giftIconBackground = this.assets?.getAssetByName("gift_icon_background");
    if (imageBackground != null && giftIconBackground?.content != null) {
      imageBackground.bitmap?.dispose();
      imageBackground.bitmap = giftIconBackground.content.clone();
    }
    let giftMessage = this._window.findChildByName("gift_message");
    if (giftMessage != null)
      if (this._text != null) {
        let messageKey = "widget.furni.present.message_opened";
        if (this.isSpacesItem()) {
          messageKey = "widget.furni.present.spaces.message_opened";
        }
        this.localizations?.registerParameter(messageKey, "product", this._text);
        giftMessage.text = this.isClubItem()
          ? this._text
          : (this.localizations?.getLocalization(messageKey, this._text) ?? this._text);
      } else giftMessage.visible = false;
    let giveGiftButton = this._window.findChildByName("give_gift_button");
    if (giveGiftButton != null)
      if (this.isUnknownSender()) giveGiftButton.visible = false;
      else {
        let giveGiftKey = "widget.furni.present.give_gift";
        this.localizations?.registerParameter(giveGiftKey, "name", this._senderName ?? "");
        giveGiftButton.caption = this.localizations?.getLocalization(giveGiftKey, this._senderName ?? "") ?? "";
        giveGiftButton.addEventListener(WindowMouseEvent.CLICK, this.onGiveGiftOpened);
      }
    this.prepareAvatarImageContainer();
    this.updateGiftDialogAvatarImage(this._senderFigure ?? "");
    this.updateRoomAndInventoryButtons();
    this.selectGiftedObject();
  }
  isSpacesItem() {
    let isSpaces = false;
    if (this._itemType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
      let wallItemData = this.presentWidgetHandler.container?.sessionDataManager?.getWallItemData(this._classId);
      if (wallItemData != null) {
        isSpaces =
          wallItemData.className === PresentFurniWidget.TYPE_FLOOR ||
          wallItemData.className === PresentFurniWidget.TYPE_LANDSCAPE ||
          wallItemData.className === PresentFurniWidget.TYPE_WALLPAPER;
      }
    }
    return isSpaces;
  }
  isClubItem() {
    return (
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_CLUB || this._itemType === ProductTypeEnum.PRODUCT_TYPE_CURRENCY
    );
  }
  updateRoomAndInventoryButtons() {
    if (this._window == null || this._window.disposed) return;
    let isSpaces = this.isSpacesItem();
    let isBuildersClubItem = this._placedItemId <= 0 && isBuildersClubProductCode(this._productCode);
    let isPlaceable =
      this._placedItemId > 0 ||
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_STUFF ||
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_ITEM ||
      this._itemType === ProductTypeEnum.PRODUCT_TYPE_PET;
    let hidePlacementButtons = isSpaces || this.isClubItem() || isBuildersClubItem || !isPlaceable;
    let keepInRoomButton = this._window.findChildByName("keep_in_room_button");
    if (keepInRoomButton != null) {
      keepInRoomButton.addEventListener(WindowMouseEvent.CLICK, this.onKeepInRoom);
      keepInRoomButton.visible = this._placedInRoom && !hidePlacementButtons;
    }
    let placeInRoomButton = this._window.findChildByName("place_in_room_button");
    if (placeInRoomButton != null) {
      placeInRoomButton.addEventListener(WindowMouseEvent.CLICK, this.onPlaceInRoom);
      placeInRoomButton.visible = !this._placedInRoom && !hidePlacementButtons;
      if (isSpaces) {
        placeInRoomButton.disable();
      }
    }
    let putInInventoryButton = this._window.findChildByName("put_in_inventory_button");
    if (putInInventoryButton != null) {
      putInInventoryButton.addEventListener(WindowMouseEvent.CLICK, this.onPutInInventory);
      putInInventoryButton.enable();
      putInInventoryButton.visible = !hidePlacementButtons;
    }
    let closeButton = this._window.findChildByName("close_button");
    if (closeButton != null) {
      closeButton.visible = isBuildersClubItem;
    }
    let separator = this._window.findChildByName("separator");
    let giveContainer = this._window.findChildByName("give_container");
    if (separator != null) {
      separator.visible = this.isUnknownSender();
    }
    if (giveContainer != null) {
      giveContainer.visible = !this.isUnknownSender();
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
  onKeepInRoom = __name((event) => {
    this.resetAndHideInterface();
  }, "onKeepInRoom");
  onPlaceInRoom = __name((event) => {
    event.target?.disable();
    if (this._placedItemId > 0 && !this._placedInRoom) {
      let inventoryItem = null;
      switch (this._placedItemType) {
        case ProductTypeEnum.PRODUCT_TYPE_STUFF:
          inventoryItem = this._inventory?.getFloorItemById(-this._placedItemId) ?? null;
          if (this.requestSelectedFurniPlacement(inventoryItem)) {
            this._inventory?.removeUnseenFurniCounter(this._placedItemId);
          }
          break;
        case ProductTypeEnum.PRODUCT_TYPE_ITEM:
          inventoryItem = this._inventory?.getWallItemById(this._placedItemId) ?? null;
          if (this.requestSelectedFurniPlacement(inventoryItem)) {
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
  requestSelectedFurniPlacement(furnitureItem) {
    return furnitureItem == null ||
      furnitureItem.category === FurniCategory.FLOOR ||
      furnitureItem.category === FurniCategory.WALL_PAPER ||
      furnitureItem.category === FurniCategory.LANDSCAPE
      ? false
      : (this._inventory?.requestSelectedFurniToMover(furnitureItem) ?? false);
  }
  onPutInInventory = __name((event) => {
    event.target?.disable();
    if (this._placedItemId > 0 && this._placedInRoom)
      if (this._placedItemType === ProductTypeEnum.PRODUCT_TYPE_PET)
        this.presentWidgetHandler.container?.roomSession?.pickUpPet(this._placedItemId);
      else {
        let roomId = this.presentWidgetHandler.container?.roomSession?.roomId ?? 0;
        let roomObject = this._roomEngine?.getRoomObject(
          roomId,
          this._placedItemId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
        );
        if (roomObject != null) {
          this._roomEngine?.modifyRoomObject(
            roomObject.getId(),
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
    let packagecardNew = this.assets?.getAssetByName("packagecard_new");
    this._window = this.windowManager?.buildFromXML(packagecardNew?.content);
    this._window?.center();
    if (this._window == null) return;
    if (!this.isUnknownSender()) {
      let titleKey = "widget.furni.present.window.title_from";
      this.localizations?.registerParameter(titleKey, "name", this._senderName ?? "");
      this._window.caption = this.localizations?.getLocalization(titleKey, this._senderName ?? "") ?? "";
    }
    this._window.findChildByName("header_button_close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    let giftCard = this._window.findChildByName("gift_card");
    if (giftCard != null) {
      let property = this._presentConfiguration?.getProperty("catalog.gift_wrapping_new.gift_card") ?? "";
      if (property !== "") {
        giftCard.assetUri = "${image.library.url}Giftcards/" + property + ".png";
      }
    }
    this.prepareAvatarImageContainer();
    if (this.isUnknownSender()) {
      this.updateUnknownSenderAvatarImage();
    } else {
      this.updateGiftDialogAvatarImage(this._senderFigure ?? "");
    }
    if (this._trustedSender) {
      let giftCard = this._window.findChildByName("gift_card");
      if (giftCard != null) {
        giftCard.assetUri = "catalogue_giftcard_staff";
      }
    } else {
      let warningForegroundBorder = this._window.findChildByName("warning_foreground_border");
      if (warningForegroundBorder != null) {
        warningForegroundBorder.color = 11599948;
      }
      let warningIcon = this._window.findChildByName("warning_icon");
      if (warningIcon != null) {
        warningIcon.assetUri = "catalogue_icon_alert_s";
        warningIcon.width = 26;
        warningIcon.height = 26;
        warningIcon.x = 22;
        warningIcon.y = 12;
      }
      let warningText = this._window.findChildByName("warning_text");
      let untrustedKey = "gift.untrusted.banner.text";
      this.localizations?.registerParameter(untrustedKey, "name", "not trusted gift sender");
      if (warningText != null) {
        warningText.text = this.localizations?.getLocalization(untrustedKey, this._senderName ?? "") ?? "";
      }
    }
    let messageText = this._window.findChildByName("message_text");
    if (messageText != null) {
      messageText.text = this._text;
    }
    let messageFrom = this._window.findChildByName("message_from");
    if (messageFrom != null)
      if (this.isUnknownSender()) messageFrom.visible = false;
      else {
        let messageFromKey = "widget.furni.present.message_from";
        this.localizations?.registerParameter(messageFromKey, "name", this._senderName ?? "");
        messageFrom.text = this.localizations?.getLocalization(messageFromKey, this._senderName ?? "") ?? "";
        messageFrom.addEventListener(WindowMouseEvent.CLICK, this.onSenderNameClick);
      }
    let buttonList = this._window.findChildByName("button_list");
    if (buttonList != null) {
      let giveGiftButton = buttonList.getListItemByName("give_gift_button");
      if (giveGiftButton != null) {
        if (!this.isUnknownSender()) {
          let giveGiftKey = "widget.furni.present.give_gift";
          this.localizations?.registerParameter(giveGiftKey, "name", this._senderName ?? "");
          giveGiftButton.caption = this.localizations?.getLocalization(giveGiftKey, this._senderName ?? "") ?? "";
        }
        if (this._controller) {
          giveGiftButton.addEventListener(WindowMouseEvent.CLICK, this.onGiveGift);
        }
        if (!this._controller || this.isUnknownSender()) {
          giveGiftButton.visible = false;
        }
      }
      let openGiftButton = this._window.findChildByName("open_gift_button");
      if (openGiftButton != null) {
        if (this._controller) {
          openGiftButton.addEventListener(WindowMouseEvent.CLICK, this.onOpenGift);
        } else {
          openGiftButton.visible = false;
        }
      }
      buttonList.arrangeListItems();
    }
    let elementList = this._window.findChildByName("element_list");
    if (elementList != null) {
      elementList.x = elementList.spacing;
      this._window.resizeToFitContent();
      let parent = elementList.parent;
      if (parent != null) {
        parent.height = elementList.x + elementList.height;
      }
    }
  }
  isUnknownSender() {
    return this._senderName == null || this._senderName.length === 0;
  }
  onClose = __name((event) => {
    this._openRequested = false;
    this.hideInterface();
  }, "onClose");
  onGiveGift = __name((event) => {
    this.openGiftShop();
    this.presentWidgetHandler.container?.habboTracking?.trackEventLog(
      "Catalog",
      "click",
      "client.return_gift_from_open_giftcard.clicked",
    );
  }, "onGiveGift");
  onGiveGiftOpened = __name((event) => {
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
  onSenderImageClick = __name((event) => {
    this.getExtendedProfile();
  }, "onSenderImageClick");
  onSenderNameClick = __name((event) => {
    this.getExtendedProfile();
  }, "onSenderNameClick");
  onOpenGift = __name((event) => {
    this.sendOpen();
  }, "onOpenGift");
  getAvatarFaceBitmap(figure) {
    let avatarRenderManager_ = this.presentWidgetHandler.container?.avatarRenderManager_;
    if (avatarRenderManager_ == null || figure == null || figure.length === 0) return null;
    let avatarImage = avatarRenderManager_.createAvatarImage(figure, AvatarScaleType.LARGE, null, this);
    let croppedImage = avatarImage?.getCroppedImage(AvatarSetType.HEAD) ?? null;
    avatarImage?.dispose();
    return croppedImage;
  }
  avatarImageReady(figure) {
    if (!(this._window == null || this._window.disposed)) {
      if (figure === this._senderFigure) {
        this.updateGiftDialogAvatarImage(figure);
      }
    }
  }
  prepareAvatarImageContainer() {
    let avatarImageRegion = this._window?.findChildByName("avatar_image_region");
    if (avatarImageRegion != null) {
      if (this.isUnknownSender()) {
        avatarImageRegion.disable();
      } else {
        avatarImageRegion.addEventListener(WindowMouseEvent.CLICK, this.onSenderImageClick);
      }
    }
  }
  updateGiftDialogAvatarImage(figure) {
    let avatarFaceBitmap = this.getAvatarFaceBitmap(figure);
    if (avatarFaceBitmap != null) {
      this.updateAvatarImageContainer(avatarFaceBitmap);
    }
  }
  updateUnknownSenderAvatarImage() {
    let content = this.assets?.getAssetByName("gift_incognito")?.content;
    if (content != null) {
      this.updateAvatarImageContainer(content.clone());
    }
  }
  updateAvatarImageContainer(bitmapData) {
    if (bitmapData == null || this._window == null) return;
    let avatarImage = this._window.findChildByName("avatar_image");
    if (avatarImage == null) return;
    let staffImage = this._window.findChildByName("staff_image");
    let avatarImageContainer = this._window.findChildByName("avatar_image_container");
    if (this._trustedSender && this.isUnknownSender()) {
      avatarImage.disable();
      if (staffImage != null && avatarImageContainer != null) {
        staffImage.y = avatarImageContainer.height / 2 - avatarImage.height / 2;
      }
    } else {
      if (avatarImageContainer != null) {
        avatarImage.bitmap = bitmapData;
        avatarImage.width = bitmapData.width;
        avatarImage.height = bitmapData.height;
        avatarImage.x = avatarImageContainer.width / 2 - avatarImage.width / 2;
        avatarImage.y = avatarImageContainer.height / (this._trustedSender ? 1.5 : 2) - avatarImage.height / 2;
      }
    }
    if (!this._trustedSender && staffImage != null) {
      staffImage.parent?.removeChild(staffImage);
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
    let activeRoomId = this._roomEngine?.activeRoomId ?? 0;
    if (this._placedItemType === ProductTypeEnum.PRODUCT_TYPE_PET) {
      let roomObjectCount =
        this._roomEngine?.getRoomObjectCount(activeRoomId, RoomObjectCategoryEnum.OBJECT_CATEGORY_USER) ?? 0;
      for (let i = 0; i < roomObjectCount; i++) {
        let roomObjectWithIndex = this._roomEngine?.getRoomObjectWithIndex(
          activeRoomId,
          i,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        if (roomObjectWithIndex == null) continue;
        let userDataByIndex = this.presentWidgetHandler.container?.roomSession?.userDataManager?.getUserDataByIndex(
          roomObjectWithIndex.getId(),
        );
        if (userDataByIndex != null && userDataByIndex.webID === this._placedItemId) {
          this._roomEngine?.selectRoomObject(
            activeRoomId,
            userDataByIndex.roomObjectId,
            RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          );
          break;
        }
      }
    } else
      this._roomEngine?.selectRoomObject(
        activeRoomId,
        this._placedItemId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      );
  }
  get presentWidgetHandler() {
    return this._handler;
  }
};
