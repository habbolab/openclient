var InfoStandFurniView = class InfoStandFurniView {
  static {
    __name(this, "InfoStandFurniView");
  }
  static OWNER_ID_BUILDER_CLUB = -12345678;
  static OWNER_ID_TEMP = -12345679;
  static PICKUP_MODE_NONE = 0;
  static PICKUP_MODE_EJECT = 1;
  static PICKUP_MODE_FULL = 2;
  _window = null;
  _customVariables = null;
  _customVariableTemplate = null;
  _border = null;
  _buttons = null;
  _catalogButton = null;
  _bcPlaceButton = null;
  _rentButton = null;
  _extendButton = null;
  _buyoutButton = null;
  _widget;
  _infostandElementList = null;
  _pickupMode = InfoStandFurniView.PICKUP_MODE_NONE;
  _ownerId = 0;
  _data = null;
  _r5e8c555484ae94 = null;
  constructor(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
  }
  dispose() {
    this._r64b021c4d07c05();
    this._catalogButton = null;
    this._bcPlaceButton = null;
    this._rentButton = null;
    this._extendButton = null;
    this._buyoutButton = null;
    this._buttons = null;
    this._customVariables = null;
    this._customVariableTemplate = null;
    this._infostandElementList = null;
    this._border = null;
    this._data = null;
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  set name(name) {
    let r7ced132d56b321 = this._r7ced132d56b321;
    if (r7ced132d56b321 == null) return;
    let localizations = this._widget?.localizations ?? null;
    let closingBraceIndex = name.startsWith("${") ? name.indexOf("}", 2) : -1;
    if (localizations != null && closingBraceIndex !== -1) {
      let localizationKey = name.slice(2, closingBraceIndex);
      if (this._r5e8c555484ae94?.key === localizationKey && this._r5e8c555484ae94.manager === localizations) return;
      this._r64b021c4d07c05();
      if (localizationKey.startsWith("poster_")) {
        let updateName = __name(() => {
          this.localization = localizations._r3d86b014dec240(
            localizationKey,
            localizations._r003f477508e8e2(localizationKey, localizationKey),
          );
        }, "updateName");
        localizations.events.addEventListener?.(HabboLocalizationEventType.LANGUAGE_CHANGED, updateName);
        this._r5e8c555484ae94 = {
          manager: localizations,
          key: localizationKey,
          unsubscribe: __name(
            () => localizations.events.removeEventListener?.(HabboLocalizationEventType.LANGUAGE_CHANGED, updateName),
            "unsubscribe",
          ),
        };
        updateName();
      } else {
        this._r5e8c555484ae94 = {
          manager: localizations,
          key: localizationKey,
          unsubscribe: __name(() => localizations.removeListener(localizationKey, this), "unsubscribe"),
        };
        localizations.registerListener(localizationKey, this);
      }
      return;
    }
    this._r64b021c4d07c05();
    r7ced132d56b321.text = name;
    this._re88e1024edb5c9(r7ced132d56b321);
  }
  set localization(localization) {
    let r7ced132d56b321 = this._r7ced132d56b321;
    if (!(localization == null || r7ced132d56b321 == null)) {
      if (r7ced132d56b321.text !== localization) {
        r7ced132d56b321.localization = localization;
      }
      this._re88e1024edb5c9(r7ced132d56b321);
    }
  }
  get _r7ced132d56b321() {
    return this._infostandElementList?.getListItemByName("name_text") ?? null;
  }
  _r64b021c4d07c05() {
    this._r5e8c555484ae94?.unsubscribe();
    this._r5e8c555484ae94 = null;
  }
  _re88e1024edb5c9(nameText) {
    let height = Math.ceil(nameText.textHeight + 5);
    if (!nameText.visible || nameText.height !== height) {
      nameText.visible = true;
      nameText.height = height;
      this.updateWindow();
    }
  }
  set isNft(isNft) {
    let listItemByName = this._infostandElementList?.getListItemByName("nft_indicator");
    if (listItemByName != null) {
      listItemByName.height = isNft ? 22 : 0;
      listItemByName.visible = isNft;
      if (isNft) {
        let childByName = this._border?.findChildByName("nft_icon");
        let content = this._widget?.assets?.getAssetByName("icon_nft")?.content;
        if (childByName != null && content != null) {
          childByName.bitmap = new BitmapData(childByName.width, childByName.height, true, 0);
          childByName.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
        }
      }
      this.updateWindow();
    }
  }
  set furniImage(bitmapData) {
    this.setImage(bitmapData, "image");
  }
  set description(description) {
    let listItemByName = this._infostandElementList?.getListItemByName("description_text");
    if (listItemByName != null) {
      listItemByName.text = description;
      listItemByName.height = listItemByName.textHeight + 5;
      this.updateWindow();
    }
  }
  set groupName(groupName) {
    let childByName = this._border?.findChildByName("group_name");
    if (childByName != null) {
      childByName.caption = groupName;
      childByName.visible = true;
    }
  }
  set groupBadgeId(badgeId) {
    let childByName = this._border?.findChildByName("group_badge_image");
    let widget = childByName?.widget;
    if (widget != null) {
      widget.badgeId = badgeId;
      widget.groupId = this._data?.groupId ?? 0;
      if (childByName != null) {
        childByName.visible = true;
      }
    }
  }
  update(roomWidgetFurniInfoUpdateEvent) {
    this._data ??= new InfoStandFurniData();
    this._data.setData(roomWidgetFurniInfoUpdateEvent);
    if (this._border != null) {
      if (FurniId.isBuilderClubId(roomWidgetFurniInfoUpdateEvent.id)) {
        this._border.color = 3349504;
        this.spacerColor = 4283710744;
      } else {
        if (FurniId.isTempId(roomWidgetFurniInfoUpdateEvent.id)) {
          this._border.color = 1321796;
          this.spacerColor = 4281289835;
        } else {
          this._border.color = 4013373;
          this.spacerColor = 4281545523;
        }
      }
    }
    let playTestMode = (this._widget?.handlerContainer?.roomSession ?? null)?.playTestMode ?? false;
    let activeRoomHasFreeFurniMovementsMode =
      this._widget?.handlerContainer?.roomEngine?.activeRoomHasFreeFurniMovementsMode ?? false;
    this.name = roomWidgetFurniInfoUpdateEvent.name;
    this.description = roomWidgetFurniInfoUpdateEvent.description;
    this.furniImage = roomWidgetFurniInfoUpdateEvent.image;
    this.expiration = roomWidgetFurniInfoUpdateEvent.expiration;
    this.isNft = roomWidgetFurniInfoUpdateEvent.isNft;
    if (FurniId.isBuilderClubId(roomWidgetFurniInfoUpdateEvent.id)) {
      this.setOwnerInfo(InfoStandFurniView.OWNER_ID_BUILDER_CLUB, roomWidgetFurniInfoUpdateEvent.ownerName);
    } else {
      if (FurniId.isTempId(roomWidgetFurniInfoUpdateEvent.id)) {
        this.setOwnerInfo(InfoStandFurniView.OWNER_ID_TEMP, roomWidgetFurniInfoUpdateEvent.ownerName);
      } else {
        this.setOwnerInfo(roomWidgetFurniInfoUpdateEvent.ownerId, roomWidgetFurniInfoUpdateEvent.ownerName);
      }
    }
    let canMove = false;
    let canRotate = false;
    let showAdDetails = false;
    let canUse = false;
    let handlerContainer = this._widget.handlerContainer;
    let roomObject = this.getRoomObject(roomWidgetFurniInfoUpdateEvent.id);
    let canRecolor =
      !roomWidgetFurniInfoUpdateEvent.isWallItem &&
      !playTestMode &&
      roomObject != null &&
      !isNaN(roomObject.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR)) &&
      (roomWidgetFurniInfoUpdateEvent.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
        roomWidgetFurniInfoUpdateEvent.isRoomOwner ||
        roomWidgetFurniInfoUpdateEvent.isAnyRoomController);
    let labelDataObject =
      roomObject == null ? null : roomObject.getModel().getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA);
    let labelData = labelDataObject instanceof FurnitureLabelData ? labelDataObject : null;
    let canEditLabel =
      !playTestMode &&
      labelData != null &&
      labelData.type === FurnitureLabelData.TYPE_LABEL &&
      handlerContainer.wiredMenu.hasWritePermission;
    if (
      activeRoomHasFreeFurniMovementsMode ||
      (!playTestMode &&
        (roomWidgetFurniInfoUpdateEvent.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
          roomWidgetFurniInfoUpdateEvent.isOwner ||
          roomWidgetFurniInfoUpdateEvent.isRoomOwner ||
          roomWidgetFurniInfoUpdateEvent.isAnyRoomController))
    ) {
      canMove = true;
      canRotate = !roomWidgetFurniInfoUpdateEvent.isWallItem;
    }
    if (roomWidgetFurniInfoUpdateEvent.isAnyRoomController) {
      showAdDetails = true;
    }
    let isRoomController =
      roomWidgetFurniInfoUpdateEvent.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    if (this._widget?.config?.getBoolean("infostand.use.button.enabled") ?? false) {
      if (roomWidgetFurniInfoUpdateEvent.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.EVERYBODY) {
        canUse = true;
      }
      if (
        !playTestMode &&
        ((roomWidgetFurniInfoUpdateEvent.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.CONTROLLER &&
          isRoomController) ||
          (roomWidgetFurniInfoUpdateEvent.extraParam ===
            RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX &&
            isRoomController) ||
          (roomWidgetFurniInfoUpdateEvent.extraParam ===
            RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_PRODUCT &&
            isRoomController))
      ) {
        canUse = true;
      }
      if (activeRoomHasFreeFurniMovementsMode) {
        canUse = true;
      }
    }
    this.updatePickupMode(roomWidgetFurniInfoUpdateEvent, playTestMode);
    let canRelink =
      !roomWidgetFurniInfoUpdateEvent.isWallItem &&
      !playTestMode &&
      roomWidgetFurniInfoUpdateEvent.isOwner &&
      TeleportRelinkView.getRelinkableName(handlerContainer, roomObject) != null;
    let listItemByName = this._buttons?.getListItemByName("relink");
    if (listItemByName != null && canRelink) {
      listItemByName.caption = this._widget?.localizations?.getLocalization("teleport.relink", "Relink") ?? "Relink";
    }
    this.showButton("relink", canRelink);
    this.showButton("move", canMove);
    this.showButton("rotate", canRotate);
    this.showButton("use", canUse);
    this.showButton("label_settings", canEditLabel);
    this.showButton("recolor", canRecolor);
    this.showButton(
      "wired_inspect",
      !playTestMode && this._widget?.handlerContainer?.userDefinedRoomEvents?.showInspectButton?.() === true,
    );
    this.showAdFurnitureDetails(showAdDetails);
    this.showGroupInfo(roomWidgetFurniInfoUpdateEvent.groupId > 0);
    let stuffData = roomWidgetFurniInfoUpdateEvent.stuffData;
    let catalog = this.catalog;
    this.updatePurchaseButtonVisibility(
      roomWidgetFurniInfoUpdateEvent.isOwner,
      roomWidgetFurniInfoUpdateEvent.expiration >= 0,
      roomWidgetFurniInfoUpdateEvent.purchaseOfferId >= 0,
      roomWidgetFurniInfoUpdateEvent.rentOfferId >= 0,
      roomWidgetFurniInfoUpdateEvent.purchaseCouldBeUsedForBuyout,
      roomWidgetFurniInfoUpdateEvent.rentCouldBeUsedForBuyout,
      roomWidgetFurniInfoUpdateEvent.bcOfferId >= 0 &&
        roomWidgetFurniInfoUpdateEvent.availableForBuildersClub &&
        (catalog?.canPlaceWithBC() ?? false),
    );
    this.showLimitedItem((stuffData?.uniqueSerialNumber ?? 0) > 0, stuffData);
    this.showRarityItem((stuffData?.rarityLevel ?? -1) >= 0, stuffData);
    let furnitureData = this.getFurnitureData(this._data);
    this.showChestData(
      furnitureData?.category === FurniCategory.FURNI_CHEST,
      furnitureData?.category === FurniCategory.COINS_CHEST,
      stuffData,
    );
    if (this._buttons != null) {
      this._buttons.visible =
        canMove ||
        canRotate ||
        this._pickupMode !== InfoStandFurniView.PICKUP_MODE_NONE ||
        canUse ||
        canEditLabel ||
        canRecolor;
    }
    this.updateCustomVarsWindow();
    this.updateWindow();
  }
  updateSongInfo(roomWidgetSongUpdateEvent) {}
  get catalog() {
    return this._widget?.handlerContainer?.catalog ?? null;
  }
  get habboTracking() {
    return this._widget?.handlerContainer?.habboTracking ?? null;
  }
  createWindow(windowName) {
    let assetByName = this._widget?.assets?.getAssetByName("furni_view");
    this._window = this._widget?.windowManager?.buildFromXML(assetByName?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._buttons = this._window.getListItemByName("button_list");
    this._customVariables = this._window.getListItemByName("custom_variables");
    if (
      this._customVariables != null &&
      !(this._widget?.handlerContainer?.sessionDataManager?.hasSecurity(SecurityLevelEnum.MODERATOR) ?? false) &&
      !SandboxEnvironments.isSandboxEnvironmentId(this._widget?.config?.getProperty(HabboProperty.ENVIRONMENT_ID) ?? "")
    ) {
      this._customVariables.dispose();
      this._customVariables = null;
    }
    if (this._customVariables != null) {
      this._customVariables.visible = false;
      this._customVariables.procedure = this.customVarsWindowProcedure;
      let childByName = this._customVariables.findChildByName("variable_list");
      this._customVariableTemplate = childByName?.removeListItemAt(0) ?? null;
    }
    if (this._border != null) {
      this._infostandElementList = this._border.findChildByName("infostand_element_list");
    }
    this._window.name = windowName;
    this._widget?.mainContainer.addChild(this._window);
    let childByTag = this._border?.findChildByTag("close");
    childByTag?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    if (this._buttons != null)
      for (let i = 0; i < this._buttons.numListItems; i++)
        this._buttons.getListItemAt(i)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    this._catalogButton = this._border?.findChildByTag("catalog") ?? null;
    this._catalogButton?.addEventListener(WindowMouseEvent.CLICK, this.onCatalogButtonClicked);
    this._bcPlaceButton = this._border?.findChildByName("bc_place_button") ?? null;
    this._bcPlaceButton?.addEventListener(WindowMouseEvent.CLICK, this.onBcPlaceMoreButtonClicked);
    this._rentButton = this._border?.findChildByName("rent_button") ?? null;
    this._rentButton?.addEventListener(WindowMouseEvent.CLICK, this.onRentButtonClicked);
    this._extendButton = this._border?.findChildByName("extend_button") ?? null;
    this._extendButton?.addEventListener(WindowMouseEvent.CLICK, this.onExtendButtonClicked);
    this._buyoutButton = this._border?.findChildByName("buyout_button") ?? null;
    this._buyoutButton?.addEventListener(WindowMouseEvent.CLICK, this.onBuyoutButtonClicked);
    let listItemByName = this._infostandElementList?.getListItemByName("owner_region");
    if (listItemByName != null) {
      listItemByName.addEventListener(WindowMouseEvent.CLICK, this.onOwnerRegion);
      listItemByName.addEventListener(WindowMouseEvent.OVER, this.onOwnerRegion);
      listItemByName.addEventListener(WindowMouseEvent.OUT, this.onOwnerRegion);
    }
    this._border
      ?.findChildByName("group_details_container")
      ?.addEventListener(WindowMouseEvent.CLICK, this.onGroupInfoClicked);
  }
  customVarsWindowProcedure = __name((event, window) => {
    let mouseEvent = event;
    let targetWindow = window;
    if (!(mouseEvent?.type !== WindowMouseEvent.CLICK || targetWindow == null || this._customVariables == null))
      switch (targetWindow.name) {
        case "set_values": {
          let habboMap = new HabboMap();
          let childByName = this._customVariables.findChildByName("variable_list");
          if (childByName == null) return;
          for (let i = 0; i < childByName.numListItems; i++) {
            let listItem = childByName.getListItemAt(i);
            let childByName2 = listItem?.findChildByName("value");
            if (listItem != null && childByName2 != null) {
              habboMap.add(listItem.name, childByName2.caption);
            }
          }
          this._widget?.setObjectData(habboMap);
          break;
        }
      }
  }, "customVarsWindowProcedure");
  onBuyoutButtonClicked = __name((event) => {
    if (this.catalog != null && this._data != null) {
      let furnitureData = this.getFurnitureData(this._data);
      if (furnitureData != null) {
        this.catalog.openRentConfirmationWindow(furnitureData, true, this._data.id);
      }
    }
  }, "onBuyoutButtonClicked");
  onExtendButtonClicked = __name((event) => {
    if (this.catalog != null && this._data != null) {
      let furnitureData = this.getFurnitureData(this._data);
      if (furnitureData != null) {
        this.catalog.openRentConfirmationWindow(furnitureData, false, this._data.id);
      }
    }
  }, "onExtendButtonClicked");
  getRoomObject(objectId) {
    let roomId = this._widget?.handlerContainer?.roomSession?.roomId ?? 0;
    let roomEngine = this._widget?.handlerContainer?.roomEngine ?? null;
    let roomObject =
      roomEngine?.getRoomObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ?? null;
    if (roomObject == null) {
      roomObject = roomEngine?.getRoomObject(roomId, objectId, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ?? null;
    }
    return roomObject;
  }
  getFurnitureData(infoStandFurniData) {
    if (infoStandFurniData == null) return null;
    let roomObject = this.getRoomObject(infoStandFurniData.id);
    if (roomObject == null) return null;
    let isWallItem = infoStandFurniData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
    return isWallItem
      ? (this._widget?.handlerContainer?.sessionDataManager?.getWallItemData(number) ?? null)
      : (this._widget?.handlerContainer?.sessionDataManager?.getFloorItemData(number) ?? null);
  }
  onRentButtonClicked = __name((event) => {
    let catalog = this.catalog;
    if (catalog != null && this._data != null) {
      catalog.openCatalogPageByOfferId(this._data.rentOfferId, CatalogType.NORMAL);
    }
  }, "onRentButtonClicked");
  onClose = __name((event) => {
    this._widget?.close();
  }, "onClose");
  setImage(bitmapData, imageName) {
    let childByName = this._border?.findChildByName(imageName);
    if (childByName == null) return;
    let bitmap = bitmapData;
    if (bitmap == null) {
      bitmap = new BitmapData(childByName.width, 40, true);
    }
    childByName.height = Math.min(bitmap.height, 200);
    childByName.bitmap = bitmap.clone();
    childByName.visible = true;
    this.updateWindow();
  }
  setOwnerInfo(ownerId, ownerName) {
    this._ownerId = ownerId;
    if (this._ownerId === 0) {
      this.showWindow("owner_region", false);
      this.showWindow("owner_spacer", false);
    } else {
      let listItemByName = this._infostandElementList?.getListItemByName("owner_region");
      let childByName = listItemByName?.findChildByName("owner_name");
      let childByName2 = listItemByName?.findChildByName("owner_link");
      let childByName3 = listItemByName?.findChildByName("bcw_icon");
      let tempIcon = listItemByName?.findChildByName("temp_icon");
      if (listItemByName != null && childByName != null && childByName2 != null) {
        if (this._ownerId === InfoStandFurniView.OWNER_ID_BUILDER_CLUB) {
          childByName.text = "${builder.catalog.title}";
          listItemByName.toolTipCaption = "";
          childByName2.visible = false;
          if (childByName3 != null) {
            childByName3.visible = true;
          }
          if (tempIcon != null) {
            tempIcon.visible = false;
          }
        } else {
          if (this._ownerId === InfoStandFurniView.OWNER_ID_TEMP) {
            childByName.text = "${temp.catalog.title}";
            listItemByName.toolTipCaption = "";
            childByName2.visible = false;
            if (tempIcon != null) {
              tempIcon.visible = true;
            }
            if (childByName3 != null) {
              childByName3.visible = false;
            }
          } else {
            childByName.text = ownerName;
            listItemByName.toolTipCaption =
              this._widget?.localizations?.getLocalization("infostand.profile.link.tooltip", "") ?? "";
            listItemByName.toolTipDelay = 100;
            childByName2.visible = true;
            if (childByName3 != null) {
              childByName3.visible = false;
            }
            if (tempIcon != null) {
              tempIcon.visible = false;
            }
          }
        }
      }
      this.showWindow("owner_region", true);
      this.showWindow("owner_spacer", true);
    }
    this.updateWindow();
  }
  set expiration(expiration) {
    let listItemByName = this._infostandElementList?.getListItemByName("expiration_text");
    if (listItemByName == null) return;
    let localization = this._widget?.handlerContainer?.localization ?? this._widget?.localizations ?? null;
    if (localization != null) {
      this._widget?.localizations?.registerParameter(
        "infostand.rent.expiration",
        "time",
        FriendlyTime.getFriendlyTime(localization, expiration),
      );
    }
    listItemByName.visible =
      expiration >= 0 && this._ownerId === (this._widget?.handlerContainer?.sessionDataManager?.userId ?? -1);
    this.updateWindow();
  }
  onButtonClicked = __name((event) => {
    let actionType = null;
    let extraParams = null;
    let target = event.target;
    let data = this._data;
    if (!(target == null || data == null)) {
      switch (target.name) {
        case "rotate":
          actionType = RoomWidgetFurniActionMessage.ROTATE;
          break;
        case "move":
          actionType = RoomWidgetFurniActionMessage.MOVE;
          break;
        case "pickup":
          actionType =
            this._pickupMode === InfoStandFurniView.PICKUP_MODE_FULL
              ? RoomWidgetFurniActionMessage.PICKUP
              : RoomWidgetFurniActionMessage.EJECT;
          this._widget?.close();
          break;
        case "save_branding_configuration":
          if (this._widget?.handlerContainer?.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) ?? false) {
            actionType = RoomWidgetFurniActionMessage.SAVE_STUFF_DATA;
            extraParams = this.getVisibleAdFurnitureExtraParams();
            break;
          }
          actionType = RoomWidgetFurniActionMessage.USE;
          break;
        case "use":
          actionType = RoomWidgetFurniActionMessage.USE;
          break;
        case "relink":
          this._widget?.openTeleportRelink(data.id);
          break;
        case "recolor":
          actionType = RoomWidgetFurniActionMessage.RECOLOR;
          break;
        case "label_settings":
          actionType = RoomWidgetFurniActionMessage.LABEL_SETTINGS;
          break;
        case "wired_inspect":
          actionType = RoomWidgetFurniActionMessage.WIRED_INSPECT;
          break;
        default:
          break;
      }
      if (actionType != null) {
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetFurniActionMessage(actionType, data.id, data.category, data.purchaseOfferId, extraParams),
        );
      }
    }
  }, "onButtonClicked");
  onGroupInfoClicked = __name((event) => {
    let data = this._data;
    if (data != null) {
      this._widget?.messageListener?.processWidgetMessage(new RoomWidgetGetBadgeDetailsMessage(false, data.groupId));
    }
  }, "onGroupInfoClicked");
  onCatalogButtonClicked = __name((event) => {
    let catalog = this.catalog;
    let data = this._data;
    if (catalog != null && data != null) {
      catalog.openCatalogPageByOfferId(data.purchaseOfferId, CatalogType.NORMAL);
      this.habboTracking?.trackGoogle("infostandCatalogButton", "offer", data.purchaseOfferId);
    }
  }, "onCatalogButtonClicked");
  onBcPlaceMoreButtonClicked = __name((event) => {
    this._widget?.requestItemToMover();
  }, "onBcPlaceMoreButtonClicked");
  onOwnerRegion = __name((event) => {
    let childByName = event.target?.findChildByName("owner_link");
    let catalog = this.catalog;
    let data = this._data;
    if (event.type === WindowMouseEvent.CLICK) {
      if (this._ownerId === InfoStandFurniView.OWNER_ID_BUILDER_CLUB) {
        if (data?.availableForBuildersClub && data.purchaseOfferId >= 0) {
          catalog?.openCatalogPageByOfferId(data.purchaseOfferId, CatalogType.BUILDER);
        } else {
          catalog?.toggleBuilderCatalog();
        }
      } else {
        if (this._ownerId !== InfoStandFurniView.OWNER_ID_TEMP) {
          this._widget?.messageListener?.processWidgetMessage(
            new RoomWidgetOpenProfileMessage(
              RoomWidgetOpenProfileMessage.OPEN_USER_PROFILE,
              this._ownerId,
              "infoStand_furniView",
            ),
          );
        }
      }
    }
    if (childByName != null) {
      if (event.type === WindowMouseEvent.OUT) {
        childByName.style = 21;
      }
      if (event.type === WindowMouseEvent.OVER) {
        childByName.style = 22;
      }
    }
  }, "onOwnerRegion");
  updateWindow() {
    if (!(
      this._infostandElementList == null ||
      this._border == null ||
      this._buttons == null ||
      this._window == null
    )) {
      this._infostandElementList.arrangeListItems();
      this._buttons.width = this._buttons.scrollableRegion.width;
      this._infostandElementList.height = this._infostandElementList.scrollableRegion.height;
      this._border.height = this._infostandElementList.height + 20;
      this._window.width = Math.max(this._border.width, this._buttons.width);
      this._window.height = this._window.scrollableRegion.height;
      if (this._border.width < this._buttons.width) {
        this._border.x = this._window.width - this._border.width;
        this._buttons.x = 0;
      } else {
        this._buttons.x = this._window.width - this._buttons.width;
        this._border.x = 0;
      }
      if (this._customVariables != null) {
        this._customVariables.x = this._border.x;
      }
      this._widget?.refreshContainer();
    }
  }
  set spacerColor(color) {
    for (let spacerName of ["images_spacer", "owner_spacer", "group_details_spacer", "furni_details_spacer"]) {
      let childByName = this._border?.findChildByName(spacerName);
      if (childByName != null) {
        childByName.color = color;
      }
    }
  }
  updateCustomVarsWindow() {
    if (this._customVariables == null || this._data == null) return;
    let roomObject = this.getRoomObject(this._data.id);
    if (roomObject == null) return;
    let stringArray = roomObject.getModel()?.getStringArray(RoomObjectVariableEnum.FURNITURE_CUSTOM_VARIABLES) ?? null;
    this._customVariables.visible =
      this._widget?.canConfigureSelectedFurniture === true && stringArray != null && stringArray.length > 0;
    if (!this._customVariables.visible) return;
    let childByName = this._customVariables.findChildByName("variable_list");
    if (childByName == null) return;
    childByName.destroyListItems();
    let stringToStringMap = roomObject.getModel()?.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA) ?? null;
    for (let variableName of stringArray ?? []) {
      let variableItem = this._customVariableTemplate?.clone();
      if (variableItem != null) {
        variableItem.name = variableName;
        variableItem.findChildByName("name").caption = variableName;
        variableItem.findChildByName("value").caption = stringToStringMap?.getValue(variableName) ?? "";
        childByName.addListItem(variableItem);
      }
    }
  }
  updatePickupMode(roomWidgetFurniInfoUpdateEvent, playTestMode) {
    this._pickupMode = InfoStandFurniView.PICKUP_MODE_NONE;
    if (!playTestMode) {
      if (roomWidgetFurniInfoUpdateEvent.isOwner || roomWidgetFurniInfoUpdateEvent.isAnyRoomController) {
        this._pickupMode = InfoStandFurniView.PICKUP_MODE_FULL;
      } else {
        if (
          roomWidgetFurniInfoUpdateEvent.isRoomOwner ||
          roomWidgetFurniInfoUpdateEvent.roomControllerLevel >= RoomControllerLevelEnum.GUILD_ADMIN
        ) {
          this._pickupMode = InfoStandFurniView.PICKUP_MODE_EJECT;
        }
      }
      if (roomWidgetFurniInfoUpdateEvent.isStickie) {
        this._pickupMode = InfoStandFurniView.PICKUP_MODE_NONE;
      }
    }
    this.showButton("pickup", this._pickupMode !== InfoStandFurniView.PICKUP_MODE_NONE);
    this.localizePickupButton(this._pickupMode);
  }
  localizePickupButton(pickupMode) {
    let listItemByName = this._buttons?.getListItemByName("pickup");
    if (listItemByName != null) {
      listItemByName.caption =
        pickupMode === InfoStandFurniView.PICKUP_MODE_EJECT
          ? "${infostand.button.eject}"
          : "${infostand.button.pickup}";
    }
  }
  createAdElement(elementName, elementValue) {
    if (this._infostandElementList == null) return;
    let assetByName = this._widget?.assets?.getAssetByName("furni_view_branding_element");
    if (assetByName == null) return;
    let element = this._widget?.windowManager?.buildFromXML(assetByName.content);
    if (element == null) return;
    let childByName = element.findChildByName("element_name");
    let childByName2 = element.findChildByName("element_value");
    if (childByName != null) {
      childByName.caption = elementName;
    }
    if (childByName2 != null) {
      childByName2.caption = elementValue;
      childByName2.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.adElementKeyEventProc);
    }
    if (childByName != null && childByName2 != null) {
      this._infostandElementList.addListItem(element);
    }
  }
  getAdFurnitureExtraParams() {
    let habboMap = new HabboMap();
    let extraParam = this._data?.extraParam ?? "";
    if (!extraParam.startsWith(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS))
      return habboMap;
    let pairs = extraParam
      .substring(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS.length)
      .split("	");
    for (let pair of pairs) {
      let keyValue = pair.split("=", 2);
      if (keyValue.length === 2) {
        habboMap.add(keyValue[0], keyValue[1]);
      }
    }
    return habboMap;
  }
  getVisibleAdFurnitureExtraParams() {
    let extraParams = "";
    let elements = [];
    this._border?.groupChildrenWithTag("branding_element", elements, -1);
    for (let element of elements) {
      let elementWindow = element;
      let childByName = elementWindow?.findChildByName("element_name");
      let childByName2 = elementWindow?.findChildByName("element_value");
      if (childByName != null && childByName2 != null) {
        let paramName = this.trimAdFurnitureExtramParam(childByName.caption);
        let paramValue = this.trimAdFurnitureExtramParam(childByName2.caption);
        extraParams += `${paramName}=${paramValue}	`;
      }
    }
    return extraParams;
  }
  trimAdFurnitureExtramParam(param) {
    return param.indexOf("	") >= 0 ? param.replace("	", "") : param;
  }
  showAdFurnitureDetails(visible) {
    if (this._widget == null || this._border == null) return;
    let childByName = this._border.findChildByName("furni_details_spacer");
    if (childByName != null) {
      childByName.visible = visible;
    }
    let brandingElements = [];
    this._border.groupChildrenWithTag("branding_element", brandingElements, -1);
    for (let brandingElement of brandingElements) {
      this._border.removeChild(brandingElement);
      brandingElement.dispose();
    }
    let hasBrandingOptions = false;
    let childByName2 = this._border.findChildByName("furni_details_text");
    if (childByName2 != null) {
      childByName2.visible = visible;
      childByName2.caption = `id: ${this._data?.id ?? 0}`;
      let adFurnitureExtraParams = this.getAdFurnitureExtraParams();
      if (adFurnitureExtraParams.length > 0) {
        hasBrandingOptions = true;
        for (let paramKey of adFurnitureExtraParams.getKeys())
          this.createAdElement(paramKey, adFurnitureExtraParams.getValue(paramKey) ?? "");
      }
    }
    this.showButton("save_branding_configuration", hasBrandingOptions);
  }
  showGroupInfo(visible) {
    this.showWindow("group_details_spacer", visible);
    this.showWindow("group_details_container", visible);
    this.showWindow("group_badge_image", false);
    this.showWindow("group_name", false);
  }
  showWindow(name, visible) {
    let childByName = this._border?.findChildByName(name);
    if (childByName != null) {
      childByName.visible = visible;
    }
  }
  adElementKeyEventProc = __name((event) => {
    if (!(!false || event?.charCode !== Keyboard.ENTER || this._data == null)) {
      this._widget?.messageListener?.processWidgetMessage(
        new RoomWidgetFurniActionMessage(
          RoomWidgetFurniActionMessage.SAVE_STUFF_DATA,
          this._data.id,
          this._data.category,
          -1,
          this.getVisibleAdFurnitureExtraParams(),
        ),
      );
    }
  }, "adElementKeyEventProc");
  showButton(name, visible) {
    let listItemByName = this._buttons?.getListItemByName(name);
    if (listItemByName != null) {
      listItemByName.visible = visible;
      this._buttons?.arrangeListItems();
    }
  }
  updatePurchaseButtonVisibility(
    isOwner,
    isRented,
    hasPurchaseOffer,
    hasRentOffer,
    purchaseCouldBeUsedForBuyout,
    rentCouldBeUsedForBuyout,
    canPlaceWithBuildersClub,
  ) {
    let anyVisible = false;
    let isRentedByOwner = isOwner && isRented;
    let showExtend = isRentedByOwner && rentCouldBeUsedForBuyout;
    let showBuyout = isRentedByOwner && purchaseCouldBeUsedForBuyout;
    let showCatalog = !isRentedByOwner && hasPurchaseOffer;
    let showBcPlace =
      canPlaceWithBuildersClub && (this._widget?.config?.getBoolean("infostand.place_more.enabled") ?? false);
    let showRent = !isRentedByOwner && hasRentOffer;
    if (this._bcPlaceButton != null) {
      this._bcPlaceButton.visible = showBcPlace;
      anyVisible ||= showBcPlace;
    }
    if (this._catalogButton != null) {
      this._catalogButton.visible = showCatalog;
      anyVisible ||= showCatalog;
    }
    if (this._rentButton != null) {
      this._rentButton.visible = showRent;
      anyVisible ||= showRent;
    }
    if (this._extendButton != null) {
      this._extendButton.visible = showExtend;
      anyVisible ||= showExtend;
    }
    if (this._buyoutButton != null) {
      this._buyoutButton.visible = showBuyout;
      anyVisible ||= showBuyout;
    }
    let listItemByName = this._infostandElementList?.getListItemByName("purchase_buttons");
    if (listItemByName != null) {
      listItemByName.arrangeListItems();
      listItemByName.visible = anyVisible;
    }
    this._infostandElementList?.arrangeListItems();
  }
  showLimitedItem(isLimited, stuffData) {
    let childByName = this._border?.findChildByName("unique_item_background_container");
    let childByName2 = this._border?.findChildByName("unique_item_overlay_container");
    if (childByName == null || childByName2 == null) return;
    if (!isLimited || stuffData == null) {
      childByName.visible = false;
      childByName2.visible = false;
      return;
    }
    childByName.visible = true;
    childByName2.visible = true;
    let widget = childByName2.findChildByName("unique_item_plaque_widget")?.widget;
    if (widget != null) {
      widget.serialNumber = stuffData.uniqueSerialNumber;
      widget.seriesSize = stuffData.uniqueSeriesSize;
    }
  }
  showChestData(isFurniChest, isCoinsChest, stuffData) {
    if (this._border?.findChildByName("wired_chest_elements") == null) return;
    let mapStuffData = stuffData instanceof MapStuffData ? stuffData : null;
    if ((!isFurniChest && !isCoinsChest) || mapStuffData == null) {
      this._border.findChildByName("wired_chest_elements").visible = false;
      this._border.findChildByName("name_extra_text").visible = false;
      this._border.findChildByName("chest_item_count").visible = false;
      return;
    }
    let chestData = stuffData;
    if (chestData == null) return;
    let isWiredEnabled = mapStuffData.getValue("is_wired_enabled") === "1";
    this._border.findChildByName("wired_chest_elements").visible = isWiredEnabled;
    if (isWiredEnabled) {
      this._border.findChildByName("locked_icon").visible = mapStuffData.getValue("locked") === "1";
    }
    let childByName = this._border.findChildByName("name_extra_text");
    if (childByName != null) {
      childByName.visible = chestData.chestName !== "";
      if (chestData.chestName !== "") {
        childByName.text = chestData.chestName;
      }
    }
    let childByName2 = this._border.findChildByName("chest_item_count");
    if (childByName2 != null) {
      childByName2.visible = true;
      let localizationKey = `infostand.chest_contents.${isFurniChest ? "furni" : "coin"}`;
      childByName2.text =
        this._widget?.localizations?.getLocalizationWithParams(
          localizationKey,
          "",
          "amount",
          mapStuffData.getValue("contents_count") ?? "0",
        ) ?? "";
    }
  }
  showRarityItem(isRare, stuffData) {
    let childByName = this._border?.findChildByName("rarity_item_overlay_container");
    if (childByName == null) return;
    if (!isRare || stuffData == null) {
      childByName.visible = false;
      return;
    }
    childByName.visible = true;
    let widget = childByName.findChildByName("rarity_item_overlay_widget")?.widget;
    if (widget != null) {
      widget.rarityLevel = stuffData.rarityLevel;
    }
  }
};
