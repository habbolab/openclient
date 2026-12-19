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
  constructor(e, t) {
    this._widget = e;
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
    let t = this._r7ced132d56b321;
    if (t == null) return;
    let r = this._widget?.localizations ?? null;
    let a = e.startsWith("${") ? e.indexOf("}", 2) : -1;
    if (r != null && a !== -1) {
      let s = e.slice(2, a);
      if (this._r5e8c555484ae94?.key === s && this._r5e8c555484ae94.manager === r) return;
      this._r64b021c4d07c05();
      if (s.startsWith("poster_")) {
        let o = __name(() => {
          this.localization = r._r3d86b014dec240(s, r._r003f477508e8e2(s, s));
        }, "updateName");
        r.events.addEventListener?.(HabboLocalizationEventType.LANGUAGE_CHANGED, o);
        this._r5e8c555484ae94 = {
          manager: r,
          key: s,
          unsubscribe: __name(
            () => r.events.removeEventListener?.(HabboLocalizationEventType.LANGUAGE_CHANGED, o),
            "unsubscribe",
          ),
        };
        o();
      } else {
        this._r5e8c555484ae94 = {
          manager: r,
          key: s,
          unsubscribe: __name(() => r.removeListener(s, this), "unsubscribe"),
        };
        r.registerListener(s, this);
      }
      return;
    }
    this._r64b021c4d07c05();
    t.text = e;
    this._re88e1024edb5c9(t);
  }
  set localization(e) {
    let t = this._r7ced132d56b321;
    if (!(e == null || t == null)) {
      if (t.text !== e) {
        t.localization = e;
      }
      this._re88e1024edb5c9(t);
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
    let t = this._infostandElementList?.getListItemByName("nft_indicator");
    if (t != null) {
      t.height = e ? 22 : 0;
      t.visible = e;
      if (e) {
        let r = this._border?.findChildByName("nft_icon");
        let s = this._widget?.assets?.getAssetByName("icon_nft")?.content;
        if (r != null && s != null) {
          r.bitmap = new BitmapData(r.width, r.height, true, 0);
          r.bitmap.copyPixels(s, s.rect, new FlashPoint(0, 0));
        }
      }
      this.updateWindow();
    }
  }
  set furniImage(e) {
    this.setImage(e, "image");
  }
  set description(e) {
    let t = this._infostandElementList?.getListItemByName("description_text");
    if (t != null) {
      t.text = e;
      t.height = t.textHeight + 5;
      this.updateWindow();
    }
  }
  set groupName(e) {
    let t = this._border?.findChildByName("group_name");
    if (t != null) {
      t.caption = e;
      t.visible = true;
    }
  }
  set groupBadgeId(e) {
    let t = this._border?.findChildByName("group_badge_image");
    let r = t?.widget;
    if (r != null) {
      r.badgeId = e;
      r.groupId = this._data?.groupId ?? 0;
      if (t != null) {
        t.visible = true;
      }
    }
  }
  update(e) {
    this._data ??= new InfoStandFurniData();
    this._data.setData(e);
    if (this._border != null) {
      if (FurniId.isBuilderClubId(e.id)) {
        this._border.color = 3349504;
        this.spacerColor = 4283710744;
      } else {
        if (FurniId.isTempId(e.id)) {
          this._border.color = 1321796;
          this.spacerColor = 4281289835;
        } else {
          this._border.color = 4013373;
          this.spacerColor = 4281545523;
        }
      }
    }
    let r = (this._widget?.handlerContainer?.roomSession ?? null)?.playTestMode ?? false;
    let a = this._widget?.handlerContainer?.roomEngine?.activeRoomHasFreeFurniMovementsMode ?? false;
    this.name = e.name;
    this.description = e.description;
    this.furniImage = e.image;
    this.expiration = e.expiration;
    this.isNft = e.isNft;
    if (FurniId.isBuilderClubId(e.id)) {
      this.setOwnerInfo(InfoStandFurniView.OWNER_ID_BUILDER_CLUB, e.ownerName);
    } else {
      if (FurniId.isTempId(e.id)) {
        this.setOwnerInfo(InfoStandFurniView.OWNER_ID_TEMP, e.ownerName);
      } else {
        this.setOwnerInfo(e.ownerId, e.ownerName);
      }
    }
    let s = false;
    let o = false;
    let d = false;
    let c = false;
    let f = this._widget.handlerContainer;
    let l = this.getRoomObject(e.id);
    let b =
      !e.isWallItem &&
      !r &&
      l != null &&
      !isNaN(l.getModel().getNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR)) &&
      (e.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER || e.isRoomOwner || e.isAnyRoomController);
    let _ = l == null ? null : l.getModel().getObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA);
    let u = _ instanceof FurnitureLabelData ? _ : null;
    let p = !r && u != null && u.type === FurnitureLabelData.TYPE_LABEL && f.wiredMenu.hasWritePermission;
    if (
      a ||
      (!r &&
        (e.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
          e.isOwner ||
          e.isRoomOwner ||
          e.isAnyRoomController))
    ) {
      s = true;
      o = !e.isWallItem;
    }
    if (e.isAnyRoomController) {
      d = true;
    }
    let m = e.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER;
    if (this._widget?.config?.getBoolean("infostand.use.button.enabled") ?? false) {
      if (e.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.EVERYBODY) {
        c = true;
      }
      if (
        !r &&
        ((e.usagePolicy === RoomWidgetFurniInfoUsagePolicyEnum.CONTROLLER && m) ||
          (e.extraParam === RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_JUKEBOX && m) ||
          (e.extraParam === RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_PRODUCT && m))
      ) {
        c = true;
      }
      if (a) {
        c = true;
      }
    }
    this.updatePickupMode(e, r);
    let w = !e.isWallItem && !r && e.isOwner && TeleportRelinkView.getRelinkableName(f, l) != null;
    let I = this._buttons?.getListItemByName("relink");
    if (I != null && w) {
      I.caption = this._widget?.localizations?.getLocalization("teleport.relink", "Relink") ?? "Relink";
    }
    this.showButton("relink", w);
    this.showButton("move", s);
    this.showButton("rotate", o);
    this.showButton("use", c);
    this.showButton("label_settings", p);
    this.showButton("recolor", b);
    this.showButton(
      "wired_inspect",
      !r && this._widget?.handlerContainer?.userDefinedRoomEvents?.showInspectButton?.() === true,
    );
    this.showAdFurnitureDetails(d);
    this.showGroupInfo(e.groupId > 0);
    let C = e.stuffData;
    let W = this.catalog;
    this.updatePurchaseButtonVisibility(
      e.isOwner,
      e.expiration >= 0,
      e.purchaseOfferId >= 0,
      e.rentOfferId >= 0,
      e.purchaseCouldBeUsedForBuyout,
      e.rentCouldBeUsedForBuyout,
      e.bcOfferId >= 0 && e.availableForBuildersClub && (W?.canPlaceWithBC() ?? false),
    );
    this.showLimitedItem((C?.uniqueSerialNumber ?? 0) > 0, C);
    this.showRarityItem((C?.rarityLevel ?? -1) >= 0, C);
    let T = this.getFurnitureData(this._data);
    this.showChestData(T?.category === FurniCategory.FURNI_CHEST, T?.category === FurniCategory.COINS_CHEST, C);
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
    let t = this._widget?.assets?.getAssetByName("furni_view");
    this._window = this._widget?.windowManager?.buildFromXML(t?.content);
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
      let o = this._customVariables.findChildByName("variable_list");
      this._customVariableTemplate = o?.removeListItemAt(0) ?? null;
    }
    if (this._border != null) {
      this._infostandElementList = this._border.findChildByName("infostand_element_list");
    }
    this._window.name = e;
    this._widget?.mainContainer.addChild(this._window);
    let r = this._border?.findChildByTag("close");
    r?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    if (this._buttons != null)
      for (let o = 0; o < this._buttons.numListItems; o++)
        this._buttons.getListItemAt(o)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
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
    let a = this._infostandElementList?.getListItemByName("owner_region");
    if (a != null) {
      a.addEventListener(WindowMouseEvent.CLICK, this.onOwnerRegion);
      a.addEventListener(WindowMouseEvent.OVER, this.onOwnerRegion);
      a.addEventListener(WindowMouseEvent.OUT, this.onOwnerRegion);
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
          let s = new HabboMap();
          let o = this._customVariables.findChildByName("variable_list");
          if (o == null) return;
          for (let d = 0; d < o.numListItems; d++) {
            let c = o.getListItemAt(d);
            let f = c?.findChildByName("value");
            if (c != null && f != null) {
              s.add(c.name, f.caption);
            }
          }
          this._widget?.setObjectData(s);
          break;
        }
      }
  }, "customVarsWindowProcedure");
  onBuyoutButtonClicked = __name((e) => {
    if (this.catalog != null && this._data != null) {
      let t = this.getFurnitureData(this._data);
      if (t != null) {
        this.catalog.openRentConfirmationWindow(t, true, this._data.id);
      }
    }
  }, "onBuyoutButtonClicked");
  onExtendButtonClicked = __name((e) => {
    if (this.catalog != null && this._data != null) {
      let t = this.getFurnitureData(this._data);
      if (t != null) {
        this.catalog.openRentConfirmationWindow(t, false, this._data.id);
      }
    }
  }, "onExtendButtonClicked");
  getRoomObject(e) {
    let t = this._widget?.handlerContainer?.roomSession?.roomId ?? 0;
    let r = this._widget?.handlerContainer?.roomEngine ?? null;
    let a = r?.getRoomObject(t, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE) ?? null;
    if (a == null) {
      a = r?.getRoomObject(t, e, RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM) ?? null;
    }
    return a;
  }
  getFurnitureData(e) {
    if (e == null) return null;
    let t = this.getRoomObject(e.id);
    if (t == null) return null;
    let r = e.category === RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM;
    let a = t.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID) ?? 0;
    return r
      ? (this._widget?.handlerContainer?.sessionDataManager?.getWallItemData(a) ?? null)
      : (this._widget?.handlerContainer?.sessionDataManager?.getFloorItemData(a) ?? null);
  }
  onRentButtonClicked = __name((e) => {
    let t = this.catalog;
    if (t != null && this._data != null) {
      t.openCatalogPageByOfferId(this._data.rentOfferId, CatalogType.NORMAL);
    }
  }, "onRentButtonClicked");
  onClose = __name((e) => {
    this._widget?.close();
  }, "onClose");
  setImage(e, t) {
    let r = this._border?.findChildByName(t);
    if (r == null) return;
    let a = e;
    if (a == null) {
      a = new BitmapData(r.width, 40, true);
    }
    r.height = Math.min(a.height, 200);
    r.bitmap = a.clone();
    r.visible = true;
    this.updateWindow();
  }
  setOwnerInfo(e, t) {
    this._ownerId = e;
    if (this._ownerId === 0) {
      this.showWindow("owner_region", false);
      this.showWindow("owner_spacer", false);
    } else {
      let r = this._infostandElementList?.getListItemByName("owner_region");
      let a = r?.findChildByName("owner_name");
      let s = r?.findChildByName("owner_link");
      let o = r?.findChildByName("bcw_icon");
      let d = r?.findChildByName("temp_icon");
      if (r != null && a != null && s != null) {
        if (this._ownerId === InfoStandFurniView.OWNER_ID_BUILDER_CLUB) {
          a.text = "${builder.catalog.title}";
          r.toolTipCaption = "";
          s.visible = false;
          if (o != null) {
            o.visible = true;
          }
          if (d != null) {
            d.visible = false;
          }
        } else {
          if (this._ownerId === InfoStandFurniView.OWNER_ID_TEMP) {
            a.text = "${temp.catalog.title}";
            r.toolTipCaption = "";
            s.visible = false;
            if (d != null) {
              d.visible = true;
            }
            if (o != null) {
              o.visible = false;
            }
          } else {
            a.text = t;
            r.toolTipCaption = this._widget?.localizations?.getLocalization("infostand.profile.link.tooltip", "") ?? "";
            r.toolTipDelay = 100;
            s.visible = true;
            if (o != null) {
              o.visible = false;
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
    let t = this._infostandElementList?.getListItemByName("expiration_text");
    if (t == null) return;
    let r = this._widget?.handlerContainer?.localization ?? this._widget?.localizations ?? null;
    if (r != null) {
      this._widget?.localizations?.registerParameter(
        "infostand.rent.expiration",
        "time",
        FriendlyTime.getFriendlyTime(r, e),
      );
    }
    t.visible = e >= 0 && this._ownerId === (this._widget?.handlerContainer?.sessionDataManager?.userId ?? -1);
    this.updateWindow();
  }
  onButtonClicked = __name((e) => {
    let t = null;
    let r = null;
    let a = e.target;
    let s = this._data;
    if (!(a == null || s == null)) {
      switch (a.name) {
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
          this._widget?.openTeleportRelink(s.id);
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
          new RoomWidgetFurniActionMessage(t, s.id, s.category, s.purchaseOfferId, r),
        );
      }
    }
  }, "onButtonClicked");
  onGroupInfoClicked = __name((e) => {
    let t = this._data;
    if (t != null) {
      this._widget?.messageListener?.processWidgetMessage(new RoomWidgetGetBadgeDetailsMessage(false, t.groupId));
    }
  }, "onGroupInfoClicked");
  onCatalogButtonClicked = __name((e) => {
    let t = this.catalog;
    let r = this._data;
    if (t != null && r != null) {
      t.openCatalogPageByOfferId(r.purchaseOfferId, CatalogType.NORMAL);
      this.habboTracking?.trackGoogle("infostandCatalogButton", "offer", r.purchaseOfferId);
    }
  }, "onCatalogButtonClicked");
  onBcPlaceMoreButtonClicked = __name((e) => {
    this._widget?.requestItemToMover();
  }, "onBcPlaceMoreButtonClicked");
  onOwnerRegion = __name((e) => {
    let r = e.target?.findChildByName("owner_link");
    let a = this.catalog;
    let s = this._data;
    if (e.type === WindowMouseEvent.CLICK) {
      if (this._ownerId === InfoStandFurniView.OWNER_ID_BUILDER_CLUB) {
        if (s?.availableForBuildersClub && s.purchaseOfferId >= 0) {
          a?.openCatalogPageByOfferId(s.purchaseOfferId, CatalogType.BUILDER);
        } else {
          a?.toggleBuilderCatalog();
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
    if (r != null) {
      if (e.type === WindowMouseEvent.OUT) {
        r.style = 21;
      }
      if (e.type === WindowMouseEvent.OVER) {
        r.style = 22;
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
      let r = this._border?.findChildByName(t);
      if (r != null) {
        r.color = e;
      }
    }
  }
  updateCustomVarsWindow() {
    if (this._customVariables == null || this._data == null) return;
    let e = this.getRoomObject(this._data.id);
    if (e == null) return;
    let t = e.getModel()?.getStringArray(RoomObjectVariableEnum.FURNITURE_CUSTOM_VARIABLES) ?? null;
    this._customVariables.visible = this._widget?.canConfigureSelectedFurniture === true && t != null && t.length > 0;
    if (!this._customVariables.visible) return;
    let r = this._customVariables.findChildByName("variable_list");
    if (r == null) return;
    r.destroyListItems();
    let a = e.getModel()?.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA) ?? null;
    for (let s of t ?? []) {
      let o = this._customVariableTemplate?.clone();
      if (o != null) {
        o.name = s;
        o.findChildByName("name").caption = s;
        o.findChildByName("value").caption = a?.getValue(s) ?? "";
        r.addListItem(o);
      }
    }
  }
  updatePickupMode(e, t) {
    this._pickupMode = InfoStandFurniView.PICKUP_MODE_NONE;
    if (!t) {
      if (e.isOwner || e.isAnyRoomController) {
        this._pickupMode = InfoStandFurniView.PICKUP_MODE_FULL;
      } else {
        if (e.isRoomOwner || e.roomControllerLevel >= RoomControllerLevelEnum.GUILD_ADMIN) {
          this._pickupMode = InfoStandFurniView.PICKUP_MODE_EJECT;
        }
      }
      if (e.isStickie) {
        this._pickupMode = InfoStandFurniView.PICKUP_MODE_NONE;
      }
    }
    this.showButton("pickup", this._pickupMode !== InfoStandFurniView.PICKUP_MODE_NONE);
    this.localizePickupButton(this._pickupMode);
  }
  localizePickupButton(e) {
    let t = this._buttons?.getListItemByName("pickup");
    if (t != null) {
      t.caption =
        e === InfoStandFurniView.PICKUP_MODE_EJECT ? "${infostand.button.eject}" : "${infostand.button.pickup}";
    }
  }
  createAdElement(e, t) {
    if (this._infostandElementList == null) return;
    let r = this._widget?.assets?.getAssetByName("furni_view_branding_element");
    if (r == null) return;
    let a = this._widget?.windowManager?.buildFromXML(r.content);
    if (a == null) return;
    let s = a.findChildByName("element_name");
    let o = a.findChildByName("element_value");
    if (s != null) {
      s.caption = e;
    }
    if (o != null) {
      o.caption = t;
      o.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.adElementKeyEventProc);
    }
    if (s != null && o != null) {
      this._infostandElementList.addListItem(a);
    }
  }
  getAdFurnitureExtraParams() {
    let e = new HabboMap();
    let t = this._data?.extraParam ?? "";
    if (!t.startsWith(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS)) return e;
    let a = t.substring(RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_BRANDING_OPTIONS.length).split("	");
    for (let s of a) {
      let o = s.split("=", 2);
      if (o.length === 2) {
        e.add(o[0], o[1]);
      }
    }
    return e;
  }
  getVisibleAdFurnitureExtraParams() {
    let e = "";
    let t = [];
    this._border?.groupChildrenWithTag("branding_element", t, -1);
    for (let r of t) {
      let a = r;
      let s = a?.findChildByName("element_name");
      let o = a?.findChildByName("element_value");
      if (s != null && o != null) {
        let d = this.trimAdFurnitureExtramParam(s.caption);
        let c = this.trimAdFurnitureExtramParam(o.caption);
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
    let t = this._border.findChildByName("furni_details_spacer");
    if (t != null) {
      t.visible = e;
    }
    let r = [];
    this._border.groupChildrenWithTag("branding_element", r, -1);
    for (let o of r) {
      this._border.removeChild(o);
      o.dispose();
    }
    let a = false;
    let s = this._border.findChildByName("furni_details_text");
    if (s != null) {
      s.visible = e;
      s.caption = `id: ${this._data?.id ?? 0}`;
      let o = this.getAdFurnitureExtraParams();
      if (o.length > 0) {
        a = true;
        for (let d of o.getKeys()) this.createAdElement(d, o.getValue(d) ?? "");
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
    let r = this._border?.findChildByName(e);
    if (r != null) {
      r.visible = t;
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
    let r = this._buttons?.getListItemByName(e);
    if (r != null) {
      r.visible = t;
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
    let m = this._infostandElementList?.getListItemByName("purchase_buttons");
    if (m != null) {
      m.arrangeListItems();
      m.visible = c;
    }
    this._infostandElementList?.arrangeListItems();
  }
  showLimitedItem(e, t) {
    let r = this._border?.findChildByName("unique_item_background_container");
    let a = this._border?.findChildByName("unique_item_overlay_container");
    if (r == null || a == null) return;
    if (!e || t == null) {
      r.visible = false;
      a.visible = false;
      return;
    }
    r.visible = true;
    a.visible = true;
    let o = a.findChildByName("unique_item_plaque_widget")?.widget;
    if (o != null) {
      o.serialNumber = t.uniqueSerialNumber;
      o.seriesSize = t.uniqueSeriesSize;
    }
  }
  showChestData(e, t, r) {
    if (this._border?.findChildByName("wired_chest_elements") == null) return;
    let a = r instanceof MapStuffData ? r : null;
    if ((!e && !t) || a == null) {
      this._border.findChildByName("wired_chest_elements").visible = false;
      this._border.findChildByName("name_extra_text").visible = false;
      this._border.findChildByName("chest_item_count").visible = false;
      return;
    }
    let s = r;
    if (s == null) return;
    let o = a.getValue("is_wired_enabled") === "1";
    this._border.findChildByName("wired_chest_elements").visible = o;
    if (o) {
      this._border.findChildByName("locked_icon").visible = a.getValue("locked") === "1";
    }
    let d = this._border.findChildByName("name_extra_text");
    if (d != null) {
      d.visible = s.chestName !== "";
      if (s.chestName !== "") {
        d.text = s.chestName;
      }
    }
    let c = this._border.findChildByName("chest_item_count");
    if (c != null) {
      c.visible = true;
      let f = `infostand.chest_contents.${e ? "furni" : "coin"}`;
      c.text =
        this._widget?.localizations?.getLocalizationWithParams(f, "", "amount", a.getValue("contents_count") ?? "0") ??
        "";
    }
  }
  showRarityItem(e, t) {
    let r = this._border?.findChildByName("rarity_item_overlay_container");
    if (r == null) return;
    if (!e || t == null) {
      r.visible = false;
      return;
    }
    r.visible = true;
    let s = r.findChildByName("rarity_item_overlay_widget")?.widget;
    if (s != null) {
      s.rarityLevel = t.rarityLevel;
    }
  }
};
