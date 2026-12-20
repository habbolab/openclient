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
  constructor(widget, t) {
    this._widget = widget;
    this.createWindow(t);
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
  set name(e) {
    let r7ced132d56b321 = this._r7ced132d56b321;
    if (r7ced132d56b321 == null) return;
    let localizations = this._widget?.localizations ?? null;
    let a = e.startsWith("${") ? e.indexOf("}", 2) : -1;
    if (localizations != null && a !== -1) {
      let s = e.slice(2, a);
      if (this._r5e8c555484ae94?.key === s && this._r5e8c555484ae94.manager === localizations) return;
      this._r64b021c4d07c05();
      if (s.startsWith("poster_")) {
        let o = __name(() => {
          this.localization = localizations._r3d86b014dec240(s, localizations._r003f477508e8e2(s, s));
        }, "updateName");
        localizations.events.addEventListener?.(HabboLocalizationEventType.LANGUAGE_CHANGED, o);
        this._r5e8c555484ae94 = {
          manager: localizations,
          key: s,
          unsubscribe: __name(
            () => localizations.events.removeEventListener?.(HabboLocalizationEventType.LANGUAGE_CHANGED, o),
            "unsubscribe",
          ),
        };
        o();
      } else {
        this._r5e8c555484ae94 = {
          manager: localizations,
          key: s,
          unsubscribe: __name(() => localizations.removeListener(s, this), "unsubscribe"),
        };
        localizations.registerListener(s, this);
      }
      return;
    }
    this._r64b021c4d07c05();
    r7ced132d56b321.text = e;
    this._re88e1024edb5c9(r7ced132d56b321);
  }
  set localization(e) {
    let r7ced132d56b321 = this._r7ced132d56b321;
    if (!(e == null || r7ced132d56b321 == null)) {
      if (r7ced132d56b321.text !== e) {
        r7ced132d56b321.localization = e;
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
  _re88e1024edb5c9(e) {
    let t = Math.ceil(e.textHeight + 5);
    if (!e.visible || e.height !== t) {
      e.visible = true;
      e.height = t;
      this.updateWindow();
    }
  }
  set isNft(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("nft_indicator");
    if (listItemByName != null) {
      listItemByName.height = e ? 22 : 0;
      listItemByName.visible = e;
      if (e) {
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
  set description(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("description_text");
    if (listItemByName != null) {
      listItemByName.text = e;
      listItemByName.height = listItemByName.textHeight + 5;
      this.updateWindow();
    }
  }
  set groupName(e) {
    let childByName = this._border?.findChildByName("group_name");
    if (childByName != null) {
      childByName.caption = e;
      childByName.visible = true;
    }
  }
  set groupBadgeId(e) {
    let childByName = this._border?.findChildByName("group_badge_image");
    let widget = childByName?.widget;
    if (widget != null) {
      widget.badgeId = e;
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
    let s = false;
    let o = false;
    let d = false;
    let c = false;
    let handlerContainer = this._widget.handlerContainer;
    let roomObject = this.getRoomObject(roomWidgetFurniInfoUpdateEvent.id);
    let b =
      !roomWidgetFurniInfoUpdateEvent.isWallItem &&
      !playTestMode &&
      roomObject != null &&
      !isNaN(roomObject.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR)) &&
      (roomWidgetFurniInfoUpdateEvent.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
        roomWidgetFurniInfoUpdateEvent.isRoomOwner ||
        roomWidgetFurniInfoUpdateEvent.isAnyRoomController);
    let _ = roomObject == null ? null : roomObject.getModel().getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA);
    let u = _ instanceof FurnitureLabelData ? _ : null;
    let p =
      !playTestMode &&
      u != null &&
      u.type === FurnitureLabelData.TYPE_LABEL &&
      handlerContainer.wiredMenu.hasWritePermission;
    if (
      activeRoomHasFreeFurniMovementsMode ||
      (!playTestMode &&
        (roomWidgetFurniInfoUpdateEvent.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
          roomWidgetFurniInfoUpdateEvent.isOwner ||
          roomWidgetFurniInfoUpdateEvent.isRoomOwner ||
          roomWidgetFurniInfoUpdateEvent.isAnyRoomController))
    ) {
      s = true;
      o = !roomWidgetFurniInfoUpdateEvent.isWallItem;
    }
    if (roomWidgetFurniInfoUpdateEvent.isAnyRoomController) {
      d = true;
    }
    let m = roomWidgetFurniInfoUpdateEvent.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    if (this._widget?.config?.getBoolean("infostand.use.button.enabled") ?? false) {
      if (roomWidgetFurniInfoUpdateEvent.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.EVERYBODY) {
        c = true;
      }
      if (
        !playTestMode &&
        ((roomWidgetFurniInfoUpdateEvent.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.CONTROLLER && m) ||
          (roomWidgetFurniInfoUpdateEvent.extraParam ===
            RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX &&
            m) ||
          (roomWidgetFurniInfoUpdateEvent.extraParam ===
            RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_PRODUCT &&
            m))
      ) {
        c = true;
      }
      if (activeRoomHasFreeFurniMovementsMode) {
        c = true;
      }
    }
    this.updatePickupMode(roomWidgetFurniInfoUpdateEvent, playTestMode);
    let w =
      !roomWidgetFurniInfoUpdateEvent.isWallItem &&
      !playTestMode &&
      roomWidgetFurniInfoUpdateEvent.isOwner &&
      TeleportRelinkView.getRelinkableName(handlerContainer, roomObject) != null;
    let listItemByName = this._buttons?.getListItemByName("relink");
    if (listItemByName != null && w) {
      listItemByName.caption = this._widget?.localizations?.getLocalization("teleport.relink", "Relink") ?? "Relink";
    }
    this.showButton("relink", w);
    this.showButton("move", s);
    this.showButton("rotate", o);
    this.showButton("use", c);
    this.showButton("label_settings", p);
    this.showButton("recolor", b);
    this.showButton(
      "wired_inspect",
      !playTestMode && this._widget?.handlerContainer?.userDefinedRoomEvents?.showInspectButton?.() === true,
    );
    this.showAdFurnitureDetails(d);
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
      this._buttons.visible = s || o || this._pickupMode !== InfoStandFurniView.PICKUP_MODE_NONE || c || p || b;
    }
    this.updateCustomVarsWindow();
    this.updateWindow();
  }
  updateSongInfo(e) {}
  get catalog() {
    return this._widget?.handlerContainer?.catalog ?? null;
  }
  get habboTracking() {
    return this._widget?.handlerContainer?.habboTracking ?? null;
  }
  createWindow(e) {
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
    this._window.name = e;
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
  customVarsWindowProcedure = __name((e, t) => {
    let r = e;
    let a = t;
    if (!(r?.type !== WindowMouseEvent.CLICK || a == null || this._customVariables == null))
      switch (a.name) {
        case "set_values": {
          let habboMap = new HabboMap();
          let childByName = this._customVariables.findChildByName("variable_list");
          if (childByName == null) return;
          for (let i = 0; i < childByName.numListItems; i++) {
            let c = childByName.getListItemAt(i);
            let childByName2 = c?.findChildByName("value");
            if (c != null && childByName2 != null) {
              habboMap.add(c.name, childByName2.caption);
            }
          }
          this._widget?.setObjectData(habboMap);
          break;
        }
      }
  }, "customVarsWindowProcedure");
  onBuyoutButtonClicked = __name((e) => {
    if (this.catalog != null && this._data != null) {
      let furnitureData = this.getFurnitureData(this._data);
      if (furnitureData != null) {
        this.catalog.openRentConfirmationWindow(furnitureData, true, this._data.id);
      }
    }
  }, "onBuyoutButtonClicked");
  onExtendButtonClicked = __name((e) => {
    if (this.catalog != null && this._data != null) {
      let furnitureData = this.getFurnitureData(this._data);
      if (furnitureData != null) {
        this.catalog.openRentConfirmationWindow(furnitureData, false, this._data.id);
      }
    }
  }, "onExtendButtonClicked");
  getRoomObject(e) {
    let roomId = this._widget?.handlerContainer?.roomSession?.roomId ?? 0;
    let roomEngine = this._widget?.handlerContainer?.roomEngine ?? null;
    let a = roomEngine?.getRoomObject(roomId, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ?? null;
    if (a == null) {
      a = roomEngine?.getRoomObject(roomId, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ?? null;
    }
    return a;
  }
  getFurnitureData(infoStandFurniData) {
    if (infoStandFurniData == null) return null;
    let roomObject = this.getRoomObject(infoStandFurniData.id);
    if (roomObject == null) return null;
    let r = infoStandFurniData.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
    return r
      ? (this._widget?.handlerContainer?.sessionDataManager?.getWallItemData(number) ?? null)
      : (this._widget?.handlerContainer?.sessionDataManager?.getFloorItemData(number) ?? null);
  }
  onRentButtonClicked = __name((e) => {
    let catalog = this.catalog;
    if (catalog != null && this._data != null) {
      catalog.openCatalogPageByOfferId(this._data.rentOfferId, CatalogType.NORMAL);
    }
  }, "onRentButtonClicked");
  onClose = __name((e) => {
    this._widget?.close();
  }, "onClose");
  setImage(bitmapData, t) {
    let childByName = this._border?.findChildByName(t);
    if (childByName == null) return;
    let a = bitmapData;
    if (a == null) {
      a = new BitmapData(childByName.width, 40, true);
    }
    childByName.height = Math.min(a.height, 200);
    childByName.bitmap = a.clone();
    childByName.visible = true;
    this.updateWindow();
  }
  setOwnerInfo(ownerId, t) {
    this._ownerId = ownerId;
    if (this._ownerId === 0) {
      this.showWindow("owner_region", false);
      this.showWindow("owner_spacer", false);
    } else {
      let listItemByName = this._infostandElementList?.getListItemByName("owner_region");
      let childByName = listItemByName?.findChildByName("owner_name");
      let childByName2 = listItemByName?.findChildByName("owner_link");
      let childByName3 = listItemByName?.findChildByName("bcw_icon");
      let d = listItemByName?.findChildByName("temp_icon");
      if (listItemByName != null && childByName != null && childByName2 != null) {
        if (this._ownerId === InfoStandFurniView.OWNER_ID_BUILDER_CLUB) {
          childByName.text = "${builder.catalog.title}";
          listItemByName.toolTipCaption = "";
          childByName2.visible = false;
          if (childByName3 != null) {
            childByName3.visible = true;
          }
          if (d != null) {
            d.visible = false;
          }
        } else {
          if (this._ownerId === InfoStandFurniView.OWNER_ID_TEMP) {
            childByName.text = "${temp.catalog.title}";
            listItemByName.toolTipCaption = "";
            childByName2.visible = false;
            if (d != null) {
              d.visible = true;
            }
            if (childByName3 != null) {
              childByName3.visible = false;
            }
          } else {
            childByName.text = t;
            listItemByName.toolTipCaption =
              this._widget?.localizations?.getLocalization("infostand.profile.link.tooltip", "") ?? "";
            listItemByName.toolTipDelay = 100;
            childByName2.visible = true;
            if (childByName3 != null) {
              childByName3.visible = false;
            }
            if (d != null) {
              d.visible = false;
            }
          }
        }
      }
      this.showWindow("owner_region", true);
      this.showWindow("owner_spacer", true);
    }
    this.updateWindow();
  }
  set expiration(e) {
    let listItemByName = this._infostandElementList?.getListItemByName("expiration_text");
    if (listItemByName == null) return;
    let localization = this._widget?.handlerContainer?.localization ?? this._widget?.localizations ?? null;
    if (localization != null) {
      this._widget?.localizations?.registerParameter(
        "infostand.rent.expiration",
        "time",
        FriendlyTime.getFriendlyTime(localization, e),
      );
    }
    listItemByName.visible =
      e >= 0 && this._ownerId === (this._widget?.handlerContainer?.sessionDataManager?.userId ?? -1);
    this.updateWindow();
  }
  onButtonClicked = __name((e) => {
    let t = null;
    let r = null;
    let target = e.target;
    let data = this._data;
    if (!(target == null || data == null)) {
      switch (target.name) {
        case "rotate":
          t = RoomWidgetFurniActionMessage.ROTATE;
          break;
        case "move":
          t = RoomWidgetFurniActionMessage.MOVE;
          break;
        case "pickup":
          t =
            this._pickupMode === InfoStandFurniView.PICKUP_MODE_FULL
              ? RoomWidgetFurniActionMessage.PICKUP
              : RoomWidgetFurniActionMessage.EJECT;
          this._widget?.close();
          break;
        case "save_branding_configuration":
          if (this._widget?.handlerContainer?.sessionDataManager?.hasSecurity(SecurityLevelEnum.EMPLOYEE) ?? false) {
            t = RoomWidgetFurniActionMessage.SAVE_STUFF_DATA;
            r = this.getVisibleAdFurnitureExtraParams();
            break;
          }
          t = RoomWidgetFurniActionMessage.USE;
          break;
        case "use":
          t = RoomWidgetFurniActionMessage.USE;
          break;
        case "relink":
          this._widget?.openTeleportRelink(data.id);
          break;
        case "recolor":
          t = RoomWidgetFurniActionMessage.RECOLOR;
          break;
        case "label_settings":
          t = RoomWidgetFurniActionMessage.LABEL_SETTINGS;
          break;
        case "wired_inspect":
          t = RoomWidgetFurniActionMessage.WIRED_INSPECT;
          break;
        default:
          break;
      }
      if (t != null) {
        this._widget?.messageListener?.processWidgetMessage(
          new RoomWidgetFurniActionMessage(t, data.id, data.category, data.purchaseOfferId, r),
        );
      }
    }
  }, "onButtonClicked");
  onGroupInfoClicked = __name((e) => {
    let data = this._data;
    if (data != null) {
      this._widget?.messageListener?.processWidgetMessage(new RoomWidgetGetBadgeDetailsMessage(false, data.groupId));
    }
  }, "onGroupInfoClicked");
  onCatalogButtonClicked = __name((e) => {
    let catalog = this.catalog;
    let data = this._data;
    if (catalog != null && data != null) {
      catalog.openCatalogPageByOfferId(data.purchaseOfferId, CatalogType.NORMAL);
      this.habboTracking?.trackGoogle("infostandCatalogButton", "offer", data.purchaseOfferId);
    }
  }, "onCatalogButtonClicked");
  onBcPlaceMoreButtonClicked = __name((e) => {
    this._widget?.requestItemToMover();
  }, "onBcPlaceMoreButtonClicked");
  onOwnerRegion = __name((e) => {
    let childByName = e.target?.findChildByName("owner_link");
    let catalog = this.catalog;
    let data = this._data;
    if (e.type === WindowMouseEvent.CLICK) {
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
      if (e.type === WindowMouseEvent.OUT) {
        childByName.style = 21;
      }
      if (e.type === WindowMouseEvent.OVER) {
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
  set spacerColor(e) {
    for (let t of ["images_spacer", "owner_spacer", "group_details_spacer", "furni_details_spacer"]) {
      let childByName = this._border?.findChildByName(t);
      if (childByName != null) {
        childByName.color = e;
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
    for (let s of stringArray ?? []) {
      let o = this._customVariableTemplate?.clone();
      if (o != null) {
        o.name = s;
        o.findChildByName("name").caption = s;
        o.findChildByName("value").caption = stringToStringMap?.getValue(s) ?? "";
        childByName.addListItem(o);
      }
    }
  }
  updatePickupMode(roomWidgetFurniInfoUpdateEvent, t) {
    this._pickupMode = InfoStandFurniView.PICKUP_MODE_NONE;
    if (!t) {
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
  localizePickupButton(e) {
    let listItemByName = this._buttons?.getListItemByName("pickup");
    if (listItemByName != null) {
      listItemByName.caption =
        e === InfoStandFurniView.PICKUP_MODE_EJECT ? "${infostand.button.eject}" : "${infostand.button.pickup}";
    }
  }
  createAdElement(e, t) {
    if (this._infostandElementList == null) return;
    let assetByName = this._widget?.assets?.getAssetByName("furni_view_branding_element");
    if (assetByName == null) return;
    let a = this._widget?.windowManager?.buildFromXML(assetByName.content);
    if (a == null) return;
    let childByName = a.findChildByName("element_name");
    let childByName2 = a.findChildByName("element_value");
    if (childByName != null) {
      childByName.caption = e;
    }
    if (childByName2 != null) {
      childByName2.caption = t;
      childByName2.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.adElementKeyEventProc);
    }
    if (childByName != null && childByName2 != null) {
      this._infostandElementList.addListItem(a);
    }
  }
  getAdFurnitureExtraParams() {
    let habboMap = new HabboMap();
    let extraParam = this._data?.extraParam ?? "";
    if (!extraParam.startsWith(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS))
      return habboMap;
    let a = extraParam
      .substring(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS.length)
      .split("	");
    for (let s of a) {
      let o = s.split("=", 2);
      if (o.length === 2) {
        habboMap.add(o[0], o[1]);
      }
    }
    return habboMap;
  }
  getVisibleAdFurnitureExtraParams() {
    let e = "";
    let t = [];
    this._border?.groupChildrenWithTag("branding_element", t, -1);
    for (let r of t) {
      let a = r;
      let childByName = a?.findChildByName("element_name");
      let childByName2 = a?.findChildByName("element_value");
      if (childByName != null && childByName2 != null) {
        let d = this.trimAdFurnitureExtramParam(childByName.caption);
        let c = this.trimAdFurnitureExtramParam(childByName2.caption);
        e += `${d}=${c}	`;
      }
    }
    return e;
  }
  trimAdFurnitureExtramParam(e) {
    return e.indexOf("	") >= 0 ? e.replace("	", "") : e;
  }
  showAdFurnitureDetails(e) {
    if (this._widget == null || this._border == null) return;
    let childByName = this._border.findChildByName("furni_details_spacer");
    if (childByName != null) {
      childByName.visible = e;
    }
    let r = [];
    this._border.groupChildrenWithTag("branding_element", r, -1);
    for (let o of r) {
      this._border.removeChild(o);
      o.dispose();
    }
    let a = false;
    let childByName2 = this._border.findChildByName("furni_details_text");
    if (childByName2 != null) {
      childByName2.visible = e;
      childByName2.caption = `id: ${this._data?.id ?? 0}`;
      let adFurnitureExtraParams = this.getAdFurnitureExtraParams();
      if (adFurnitureExtraParams.length > 0) {
        a = true;
        for (let d of adFurnitureExtraParams.getKeys())
          this.createAdElement(d, adFurnitureExtraParams.getValue(d) ?? "");
      }
    }
    this.showButton("save_branding_configuration", a);
  }
  showGroupInfo(e) {
    this.showWindow("group_details_spacer", e);
    this.showWindow("group_details_container", e);
    this.showWindow("group_badge_image", false);
    this.showWindow("group_name", false);
  }
  showWindow(e, t) {
    let childByName = this._border?.findChildByName(e);
    if (childByName != null) {
      childByName.visible = t;
    }
  }
  adElementKeyEventProc = __name((e) => {
    if (!(!false || e?.charCode !== Keyboard.ENTER || this._data == null)) {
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
  showButton(e, t) {
    let listItemByName = this._buttons?.getListItemByName(e);
    if (listItemByName != null) {
      listItemByName.visible = t;
      this._buttons?.arrangeListItems();
    }
  }
  updatePurchaseButtonVisibility(e, t, r, a, s, o, d) {
    let c = false;
    let f = e && t;
    let l = f && o;
    let b = f && s;
    let _ = !f && r;
    let u = d && (this._widget?.config?.getBoolean("infostand.place_more.enabled") ?? false);
    let p = !f && a;
    if (this._bcPlaceButton != null) {
      this._bcPlaceButton.visible = u;
      c ||= u;
    }
    if (this._catalogButton != null) {
      this._catalogButton.visible = _;
      c ||= _;
    }
    if (this._rentButton != null) {
      this._rentButton.visible = p;
      c ||= p;
    }
    if (this._extendButton != null) {
      this._extendButton.visible = l;
      c ||= l;
    }
    if (this._buyoutButton != null) {
      this._buyoutButton.visible = b;
      c ||= b;
    }
    let listItemByName = this._infostandElementList?.getListItemByName("purchase_buttons");
    if (listItemByName != null) {
      listItemByName.arrangeListItems();
      listItemByName.visible = c;
    }
    this._infostandElementList?.arrangeListItems();
  }
  showLimitedItem(e, stuffData) {
    let childByName = this._border?.findChildByName("unique_item_background_container");
    let childByName2 = this._border?.findChildByName("unique_item_overlay_container");
    if (childByName == null || childByName2 == null) return;
    if (!e || stuffData == null) {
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
  showChestData(e, t, stuffData) {
    if (this._border?.findChildByName("wired_chest_elements") == null) return;
    let a = stuffData instanceof MapStuffData ? stuffData : null;
    if ((!e && !t) || a == null) {
      this._border.findChildByName("wired_chest_elements").visible = false;
      this._border.findChildByName("name_extra_text").visible = false;
      this._border.findChildByName("chest_item_count").visible = false;
      return;
    }
    let s = stuffData;
    if (s == null) return;
    let o = a.getValue("is_wired_enabled") === "1";
    this._border.findChildByName("wired_chest_elements").visible = o;
    if (o) {
      this._border.findChildByName("locked_icon").visible = a.getValue("locked") === "1";
    }
    let childByName = this._border.findChildByName("name_extra_text");
    if (childByName != null) {
      childByName.visible = s.chestName !== "";
      if (s.chestName !== "") {
        childByName.text = s.chestName;
      }
    }
    let childByName2 = this._border.findChildByName("chest_item_count");
    if (childByName2 != null) {
      childByName2.visible = true;
      let f = `infostand.chest_contents.${e ? "furni" : "coin"}`;
      childByName2.text =
        this._widget?.localizations?.getLocalizationWithParams(f, "", "amount", a.getValue("contents_count") ?? "0") ??
        "";
    }
  }
  showRarityItem(e, stuffData) {
    let childByName = this._border?.findChildByName("rarity_item_overlay_container");
    if (childByName == null) return;
    if (!e || stuffData == null) {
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
