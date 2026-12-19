var FurniView = class FurniView {
  constructor(e) {
    this._model = e;
    this._imageUpdateTimer = new Timer(FurniView.IMAGE_UPDATE_DELAY_MS);
    this._imageUpdateTimer.addEventListener(TimerEvent.TIMER, this.onImageUpdateTimerEvent);
    this._imageUpdateTimer.start();
  }
  static {
    __name(this, "FurniView");
  }
  static STATE_NULL = 0;
  static STATE_INITIALIZING = 1;
  static STATE_EMPTY = 2;
  static STATE_CONTENT = 3;
  static IMAGE_UPDATE_DELAY_MS = 30;
  static MAIN_FILTER_IDS = [
    InventoryFilterTypeHelper.MAIN_ALL,
    InventoryFilterTypeHelper.MAIN_FLOOR_ITEMS,
    InventoryFilterTypeHelper.MAIN_WALL_ITEMS,
    InventoryFilterTypeHelper.MAIN_ROOM_LAYOUT,
    InventoryFilterTypeHelper.MAIN_FURNI_TYPE,
    InventoryFilterTypeHelper.MAIN_CLOTHING_TYPE,
    InventoryFilterTypeHelper.MAIN_DESIGN,
    InventoryFilterTypeHelper.MAIN_ENVIRONMENT,
    InventoryFilterTypeHelper.MAIN_OTHERS,
  ];
  _view = null;
  _grid = null;
  _disposed = false;
  _currentState = FurniView.STATE_NULL;
  _isInitialized = false;
  _filteredCategory = "";
  _uniqueLimitedItemOverlay = null;
  _rarityItemOverlay = null;
  _roomPreviewer = null;
  _selectedMainFilter = InventoryFilterTypeHelper.MAIN_ALL;
  _selectedTypeFilter = InventoryFilterTypeHelper.FILTER_TYPE_ANY;
  _r660aabd21c5751 = false;
  _imageUpdateTimer;
  _typeFilterIds = [];
  get disposed() {
    return this._disposed;
  }
  get isVisible() {
    return this._view?.parent != null && this._view.visible;
  }
  get isInitialized() {
    return this._isInitialized;
  }
  get currentPageItems() {
    return this._grid?.currentPageItems ?? [];
  }
  get grid() {
    return this._grid;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._uniqueLimitedItemOverlay = null;
      this._rarityItemOverlay = null;
      this._roomPreviewer = null;
      this._grid?.dispose();
      this._grid = null;
      this._view?.dispose();
      this._view = null;
      if (this._imageUpdateTimer != null) {
        this._imageUpdateTimer.removeEventListener(TimerEvent.TIMER, this.onImageUpdateTimerEvent);
        this._imageUpdateTimer.stop();
        this._imageUpdateTimer = null;
      }
      this._model = null;
    }
  }
  getWindowContainer() {
    if (!this._isInitialized) {
      this.init();
    }
    return this._view == null || this._view.disposed ? null : (this.updateActionButtons(false), this._view);
  }
  setViewToState() {
    let e = FurniView.STATE_CONTENT;
    if (this._model?.isListInited() ?? false) {
      if ((this._model?.furniData.length ?? 0) === 0) {
        e = FurniView.STATE_EMPTY;
      }
    } else {
      e = FurniView.STATE_INITIALIZING;
    }
    if (this._currentState !== e) {
      this._currentState = e;
      this.updateContainerVisibility();
    }
  }
  clearViews() {
    this._grid?.setItems([]);
    this.updateActionView();
  }
  getFirstThumb() {
    return this._grid?.getFirstThumb() ?? null;
  }
  updateActionView() {
    if (this._view == null || this._view.disposed || this._model == null) return;
    this.updateContainerVisibility();
    let e = this._model.getSelectedItem();
    let t = this.getSelectedGroupFurni(e);
    let r = this._view.findChildByName("nextItemButton");
    let a = this._view.findChildByName("viewItemButton");
    let s = this._view.findChildByName("furni_preview_widget");
    let d =
      (t != null && t.isWallItem ? (this._model.roomEngine?.getWallItemType(t.type) ?? "") : "").indexOf(
        "external_image_wallitem",
      ) !== -1;
    if (r != null) {
      r.visible = d;
    }
    if (a != null) {
      a.visible = d;
    }
    if (s != null) {
      s.visible = t != null;
    }
    if (e != null && t != null) {
      this.updatePreview(e, t);
      this.updateTradeableAndRecyclableCounts(e);
      this.updateItemOverlays(t);
    } else {
      this.clearPreview();
    }
    this.updateActionButtons(t != null);
    this.displayItemInfo(e);
    let c = this._view.findChildByName("furni_description");
    if (c != null) {
      c.text = t != null && d ? t.stuffData.getJSONValue("m") : (e?.description ?? "");
    }
    this._ra3b8d63c319a42(t);
    this._r5611ae097f3a07();
  }
  _rfb5f839bcb1e5f() {
    this.updateFurniExtra((e) => e.category === FurniCategory.POSTER);
  }
  _r55f8e518346ae7() {
    this.updateFurniExtra(InventoryFilterTypeHelper.isRoomLayout);
  }
  updateFurniExtra(e) {
    if (this._view == null || this._view.disposed || this._model == null) return;
    let t = this._model.getSelectedItem();
    if (t != null && e(t)) {
      this.displayItemInfo(t);
      let r = this._view.findChildByName("furni_description");
      if (r != null && r.text !== t.description) {
        r.text = t.description;
      }
    }
    if (this._grid?.updateFurniExtra(e)) {
      this.updateRentedItem();
    }
  }
  displayItemInfo(e) {
    let t = this._view?.findChildByName("furni_name");
    if (t == null) return;
    let r = e?.name ?? "";
    if (t.text !== r) {
      t.text = r;
    }
  }
  _rbbd9e7fb8e046e(e) {
    let t = e.peek();
    if (t != null) {
      this._roomPreviewer?.reset(false);
      if (t.isWallItem) {
        this._roomPreviewer?.addWallItemIntoRoom(t.type, new Vector3d(90, 0, 0), t.stuffData.getLegacyString());
      } else {
        this._roomPreviewer?.addFurnitureIntoRoom(t.type, new Vector3d(90, 0, 0), t.stuffData);
      }
    }
  }
  addItems(e) {
    this._grid?.setItems(e);
  }
  updateGridFilters() {
    if (this._view == null || this._view.disposed || this._model == null) return;
    let e = this._view.findChildByName("filter.options");
    let t = this._view.findChildByName("placement.options");
    let r = this._view.findChildByName("filter");
    let a = this.getSelectedFilterId(e, FurniView.MAIN_FILTER_IDS);
    if (InventoryFilterTypeHelper.isAttributeFilter(a)) {
      let c = this.getTypeFilterIds(a);
      if (c.length !== this._typeFilterIds.length || c.some((f, l) => f !== this._typeFilterIds[l])) {
        this.populateTypeFilterOptions(a, this._selectedTypeFilter);
      }
    }
    let s = this.getSelectedFilterId(t, this._typeFilterIds);
    let o = this._view.findChildByName("sort.options");
    let d = o instanceof DropMenuController ? furniSortOptions[o.selection]?.[0] : void 0;
    this._selectedMainFilter = a;
    this._selectedTypeFilter = s;
    if (
      this._model.controller.view?.getSubCategoryViewId() === InventorySubCategory.WIRED_TRADING &&
      this._model.controller.wiredTradingModel?.running &&
      this._model.controller.wiredTradeRequirementsModel != null
    ) {
      this._grid?.setFilterByWired(a, s, r?.caption ?? "", this._model.controller.wiredTradeRequirementsModel);
    } else {
      this._grid?.setFilter(
        a,
        s,
        this._model.showingRentedItems,
        this._model.controller.mergeRentFurni,
        r?.caption ?? "",
        this._model.showingNfts,
        d,
      );
    }
    this.updateRentedItem();
  }
  resetFilters(e) {
    if (this._view == null) return;
    let t = this._view.findChildByName("filter.options");
    if (this._filteredCategory !== e && t != null) {
      t.selection = 0;
      this.populateTypeFilterOptions(InventoryFilterTypeHelper.MAIN_ALL, InventoryFilterTypeHelper.FILTER_TYPE_ANY);
    }
    if (this._filteredCategory !== e) {
      let r = this._view.findChildByName("filter");
      let a = this._view.findChildByName("clear_filter_button");
      if (r != null) {
        r.caption = "";
      }
      if (a != null) {
        a.visible = false;
      }
    }
    this._filteredCategory = e;
    this.updateGridFilters();
  }
  resetFilterOption() {
    let e = this._view?.findChildByName("filter.options");
    if (e != null) {
      e.selection = 0;
      this.populateTypeFilterOptions(InventoryFilterTypeHelper.MAIN_ALL, InventoryFilterTypeHelper.FILTER_TYPE_ANY);
      this.updateGridFilters();
    }
  }
  _r5611ae097f3a07() {
    let e = this._view?.findChildByName("furni_extra");
    let t = this._model?.getSelectedItem()?.peek() ?? null;
    if (!(e == null || t == null || !t.isRented)) {
      e.visible = true;
      if (t.hasRentPeriodStarted) {
        this._model?.controller.localization?.registerParameter(
          "inventory.rent.expiration",
          "time",
          FriendlyTime.getFriendlyTime(this._model.controller.localization, t.secondsToExpiration),
        );
        e.caption = this._model?.controller.localization?.getLocalization("inventory.rent.expiration") ?? "";
      } else {
        this._model?.controller.localization?.registerParameter(
          "inventory.rent.inactive",
          "time",
          FriendlyTime.getFriendlyTime(this._model.controller.localization, t.secondsToExpiration),
        );
        e.caption = this._model?.controller.localization?.getLocalization("inventory.rent.inactive") ?? "";
      }
    }
  }
  init() {
    this._view = this._model?.controller.view?.getView(InventoryCategory.FURNITURE) ?? null;
    if (this._view == null) return;
    this._view.enableLookupCache();
    this._view.visible = false;
    this._view.procedure = (...a) => this.windowEventProc(a[0], a[1]);
    let e = this._view.findChildByName("item_grid");
    let t = this._view.findChildByName("item_grid_pages");
    this._grid = new FurniGrid(e, t);
    this._r93b0d6f4298217();
    this.updateGridFilters();
    let r = this._view.findChildByName("furni_preview_widget")?.widget;
    this._roomPreviewer = r?.roomPreviewer ?? null;
    this.setViewToState();
    this._isInitialized = true;
  }
  updatePreview(e, t) {
    this._roomPreviewer?.reset(false);
    if (
      t.category === FurniCategory.WALL_PAPER ||
      t.category === FurniCategory.FLOOR ||
      t.category === FurniCategory.LANDSCAPE
    ) {
      let r =
        this._model?.roomEngine?.getRoomStringValue(
          this._model.roomEngine.activeRoomId,
          RoomObjectVariableEnum.ROOM_WALL_TYPE,
        ) || "101";
      let a =
        this._model?.roomEngine?.getRoomStringValue(
          this._model.roomEngine.activeRoomId,
          RoomObjectVariableEnum.ROOM_FLOOR_TYPE,
        ) || "101";
      let s =
        this._model?.roomEngine?.getRoomStringValue(
          this._model.roomEngine.activeRoomId,
          RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE,
        ) || "1.1";
      let o = t.category === FurniCategory.FLOOR ? e.stuffData.getLegacyString() : a;
      let d = t.category === FurniCategory.WALL_PAPER ? e.stuffData.getLegacyString() : r;
      let c = t.category === FurniCategory.LANDSCAPE ? e.stuffData.getLegacyString() : s;
      this._roomPreviewer?.updateRoomWallsAndFloorVisibility(true, true);
      this._roomPreviewer?.updateObjectRoom(o, d, c);
      if (t.category === FurniCategory.LANDSCAPE) {
        let f = this._model?.controller.getFurnitureDataByName(
          "window_double_default",
          ProductTypeEnum.PRODUCT_TYPE_ITEM,
        );
        if (f != null) {
          this._roomPreviewer?.addWallItemIntoRoom(f.id, new Vector3d(90, 0, 0), f.customParams);
        }
      }
    } else if (e.isWallItem) {
      this._roomPreviewer?.updateRoomWallsAndFloorVisibility(true, true);
      this._roomPreviewer?.addWallItemIntoRoom(e.type, new Vector3d(90, 0, 0), t.stuffData.getLegacyString());
    } else {
      this._roomPreviewer?.updateRoomWallsAndFloorVisibility(false, true);
      this._roomPreviewer?.addFurnitureIntoRoom(e.type, new Vector3d(90, 0, 0), e.stuffData, e.extra.toString());
    }
    this.updateRentedItem();
  }
  updateTradeableAndRecyclableCounts(e) {
    let t = this._view?.findChildByName("tradeable_number");
    let r = this._view?.findChildByName("recyclable_number");
    let a = this._view?.findChildByName("tradeable_icon");
    let s = this._view?.findChildByName("recyclable_icon");
    let o = this._view?.findChildByName("tradeable_info_region");
    let d = this._view?.findChildByName("recyclable_info_region");
    let c = e.getTradeableCount();
    let f = e.getRecyclableCount();
    if (a != null && t != null && o != null) {
      if (c === 0) {
        a.assetUri = "inventory_furni_no_trade_icon";
        t.visible = false;
        o.toolTipCaption = "${inventory.furni.preview.not_tradeable}";
        t.filters = [];
      } else {
        a.assetUri = "inventory_furni_trade_icon";
        t.visible = true;
        t.text = String(c);
        o.toolTipCaption = "${inventory.furni.preview.tradeable_amount}";
        t.filters = [new GlowFilter(16777215, 1, 3, 3, 300)];
      }
    }
    if (s != null && r != null && d != null) {
      if (f === 0) {
        s.assetUri = "inventory_furni_no_recycle_icon";
        r.visible = false;
        d.toolTipCaption = "${inventory.furni.preview.not_recyclable}";
        r.filters = [];
      } else {
        s.assetUri = "inventory_furni_recycle_icon";
        r.visible = true;
        r.text = String(f);
        d.toolTipCaption = "${inventory.furni.preview.recyclable_amount}";
        r.filters = [new GlowFilter(16777215, 1, 3, 3, 300)];
      }
    }
  }
  updateItemOverlays(e) {
    let t = this._view?.findChildByName("unique_limited_item_overlay_widget");
    if (e.stuffData.uniqueSerialNumber > 0 && t?.widget != null) {
      this._uniqueLimitedItemOverlay ??= t.widget;
      this._uniqueLimitedItemOverlay.serialNumber = e.stuffData.uniqueSerialNumber;
      this._uniqueLimitedItemOverlay.seriesSize = e.stuffData.uniqueSeriesSize;
      t.visible = true;
    } else {
      if (t != null) {
        t.visible = false;
      }
    }
    let r = this._view?.findChildByName("rarity_item_overlay_widget");
    if (e.stuffData.rarityLevel >= 0 && r?.widget != null) {
      this._rarityItemOverlay ??= r.widget;
      this._rarityItemOverlay.rarityLevel = e.stuffData.rarityLevel;
      r.visible = true;
    } else {
      if (r != null) {
        r.visible = false;
      }
    }
  }
  clearPreview() {
    let e = this._view?.findChildByName("furni_preview_widget");
    let t = this._view?.findChildByName("nextItemButton");
    let r = this._view?.findChildByName("viewItemButton");
    let a = this._view?.findChildByName("tradeable_icon");
    let s = this._view?.findChildByName("recyclable_icon");
    let o = this._view?.findChildByName("tradeable_number");
    let d = this._view?.findChildByName("recyclable_number");
    if (e != null) {
      e.visible = false;
    }
    if (t != null) {
      t.visible = false;
    }
    if (r != null) {
      r.visible = false;
    }
    if (a != null) {
      a.assetUri = "";
    }
    if (o != null) {
      o.visible = false;
      o.text = "";
      o.filters = [];
    }
    if (s != null) {
      s.assetUri = "";
    }
    if (d != null) {
      d.visible = false;
      d.text = "";
      d.filters = [];
    }
  }
  _ra3b8d63c319a42(e) {
    let t = this._view?.findChildByName("furni_extra");
    if (t != null) {
      if (e != null && e.stuffData.rarityLevel >= 0) {
        this._model?.controller.localization?.registerParameter(
          "inventory.rarity",
          "rarity",
          String(e.stuffData.rarityLevel),
        );
        t.text = this._model?.controller.localization?.getLocalization("inventory.rarity") ?? "";
        t.visible = true;
        return;
      }
      if (e != null && e.stuffData.chestName.length > 0) {
        t.text =
          this._model?.controller.localization?.getLocalizationWithParams(
            "inventory.chest_name",
            "",
            "chest_name",
            e.stuffData.chestName,
          ) ?? "";
        t.visible = true;
        return;
      }
      t.text = "";
      t.visible = false;
    }
  }
  getSelectedGroupFurni(e) {
    return e == null ? null : e.selectedItemIndex >= 0 ? (e.getAt(e.selectedItemIndex) ?? e.peek()) : e.peek();
  }
  updateActionButtons(e) {
    if (this._view == null || this._model == null) return;
    if (this._model.isTradingOpen) {
      let k = this._view.findChildByName("furni_preview_widget");
      if (k != null) {
        this._roomPreviewer?.modifyRoomCanvas(k.width, k.height);
      }
    }
    let t = this._model.getSelectedItem();
    let r = t?.peek() ?? null;
    let a = this._view.findChildByName("placeinroom_btn");
    let s = this._view.findChildByName("goto_room_btn");
    let o = this._view.findChildByName("use_btn");
    let d = this._view.findChildByName("extendrent_btn");
    let c = this._view.findChildByName("buyrenteditem_btn");
    let f = this._view.findChildByName("offertotrade_btn");
    let l = this._view.findChildByName("offertotrade_cnt");
    let b = this._view.findChildByName("sell_btn");
    let _ = this._model.roomSession?.isPrivateRoom ?? false;
    let u = e && _ && !this._model.isTradingOpen;
    let p = (r?.flatId ?? -1) > -1;
    let m =
      r != null
        ? this._model.controller.getFurnitureData(
            r.type,
            r.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
          )
        : null;
    let v = e && u && (r?.isRented ?? false) && (m?.rentCouldBeUsedForBuyout ?? false);
    let w = e && u && (r?.isRented ?? false) && (m?.purchaseCouldBeUsedForBuyout ?? false);
    let I =
      e &&
      (this._model.controller.marketplaceModel?.isEnabled ?? false) &&
      (r?.sellable ?? false) &&
      !(this._model.controller.sessionData?.isAccountSafetyLocked() ?? false) &&
      !this._model.isTradingOpen &&
      !(m?.isExternalImageType ?? false);
    let C = t?.getTradeableCount() ?? 0;
    let W = e && this._model.isTradingOpen && this._model.canUserOfferToTrade() && C > 0;
    let T =
      e &&
      r != null &&
      (r.category === FurniCategory.PET_SADDLE ||
        r.category === FurniCategory.PET_CUSTOM_PART ||
        r.category === FurniCategory.PET_CUSTOM_PART_SHAMPOO ||
        r.category === FurniCategory.PET_SHAMPOO ||
        r.category === FurniCategory.MONSTERPLANT_REVIVAL);
    if (a != null) {
      a.visible = !this._model.isTradingOpen;
      if (u) {
        a.enable();
      } else {
        a.disable();
      }
    }
    if (s != null) {
      s.visible = p;
      if (p) {
        s.enable();
      } else {
        s.disable();
      }
    }
    if (o != null) {
      o.visible = T;
      if (T) {
        o.enable();
      } else {
        o.disable();
      }
    }
    if (d != null) {
      d.visible = v;
      if (v) {
        d.enable();
      } else {
        d.disable();
      }
    }
    if (c != null) {
      c.visible = w;
      if (w) {
        c.enable();
      } else {
        c.disable();
      }
    }
    if (f != null) {
      f.visible = this._model.isTradingOpen;
      if (W) {
        f.enable();
      } else {
        f.disable();
      }
    }
    if (l != null) {
      l.visible = this._model.isTradingOpen;
      l.editable = this._model.isTradingOpen;
      let k = Math.max(1, Number.parseInt(l.caption, 10) || 1);
      let S = Math.min(k, Math.max(1, C));
      l.caption = String(S);
    }
    if (b != null) {
      b.visible = I;
      if (I) {
        b.enable();
      } else {
        b.disable();
      }
    }
  }
  updateContainerVisibility() {
    if (
      !this._isInitialized ||
      this._model == null ||
      (this._model.controller.currentCategoryId !== InventoryCategory.FURNITURE &&
        this._model.controller.currentCategoryId !== InventoryCategory.RENTABLES)
    )
      return;
    let e = this._model.controller.view?.loadingContainer;
    let t = this._model.controller.view?.emptyContainer;
    let r = this._view?.findChildByName("grid_container");
    let a = this._view?.findChildByName("preview_container");
    let s = this._view?.findChildByName("options_container");
    switch (this._currentState) {
      case FurniView.STATE_INITIALIZING:
        if (e != null) {
          e.visible = true;
        }
        if (t != null) {
          t.visible = false;
        }
        if (r != null) {
          r.visible = false;
        }
        if (a != null) {
          a.visible = false;
        }
        if (s != null) {
          s.visible = false;
        }
        break;
      case FurniView.STATE_EMPTY:
        if (e != null) {
          e.visible = false;
        }
        if (t != null) {
          t.visible = true;
        }
        if (r != null) {
          r.visible = false;
        }
        if (a != null) {
          a.visible = false;
        }
        if (s != null) {
          s.visible = false;
        }
        break;
      case FurniView.STATE_CONTENT:
        if (e != null) {
          e.visible = false;
        }
        if (t != null) {
          t.visible = false;
        }
        if (r != null) {
          r.visible = true;
        }
        if (a != null) {
          a.visible = true;
        }
        if (s != null) {
          s.visible = true;
        }
        break;
    }
  }
  showNextPreviewItem() {
    let e = this._model?.getSelectedItem();
    if (e != null) {
      e.selectedItemIndex++;
      this.updateActionView();
    }
  }
  windowEventProc(e, t) {
    if (e == null || t == null || this._model == null) return;
    let r = this._view?.findChildByName("offertotrade_cnt");
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "placeinroom_btn":
        case "furni_preview_region":
          this._model.requestSelectedFurniPlacement(false);
          break;
        case "nextItemButton":
          this.showNextPreviewItem();
          break;
        case "viewItemButton": {
          let a = this._model.getSelectedItem();
          let s = a?.getAt(a.selectedItemIndex) ?? a?.peek() ?? null;
          if (s != null) {
            this._model.roomEngine?.showUseProductSelection(s.ref, s.type, s.id);
          }
          break;
        }
        case "goto_room_btn":
          this._model.gotoRoom();
          break;
        case "use_btn":
          this._model.showUseProductSelection();
          break;
        case "sell_btn":
          this._model.requestSelectedFurniSelling();
          break;
        case "offertotrade_btn": {
          let a = Math.max(1, Number.parseInt(r?.caption ?? "1", 10) || 1);
          if (r != null && a !== Number.parseInt(r.caption, 10)) {
            r.caption = String(a);
          }
          this._model.requestSelectedFurniToTrading(a, r);
          break;
        }
        case "extendrent_btn":
          this._model.extendRentPeriod();
          break;
        case "buyrenteditem_btn":
          this._model.buyRentedItem();
          break;
        case "clear_filter_button":
          if (this._view?.findChildByName("filter") != null) {
            this._view.findChildByName("filter").caption = "";
          }
          t.visible = false;
          this.updateGridFilters();
          break;
        default:
          this._model.cancelFurniInMover();
          break;
      }
    else if (e.type === WindowMouseEvent.DOWN) {
      if (t.name === "furni_preview_region") {
        let a = this._model.getSelectedItem()?.peek() ?? null;
        if (
          a == null ||
          a.category === FurniCategory.WALL_PAPER ||
          a.category === FurniCategory.FLOOR ||
          a.category === FurniCategory.LANDSCAPE
        )
          return;
        this._model.requestSelectedFurniPlacement(false);
      }
    } else if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
      let a = e;
      if (t.name === "filter") {
        let s = this._view?.findChildByName("clear_filter_button");
        if (s != null) {
          s.visible = t.caption.length > 0;
        }
        if (a.keyCode === 27) {
          t.caption = "";
          if (s != null) {
            s.visible = false;
          }
          this.updateGridFilters();
        } else {
          if (a.keyCode === 13) {
            this.updateGridFilters();
          }
        }
      }
    }
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED && !this._r660aabd21c5751)
      if (t.name === "filter.options") {
        let a = this.getSelectedFilterId(t, FurniView.MAIN_FILTER_IDS);
        this.populateTypeFilterOptions(a, this.getPreservedTypeFilter(a));
        this.updateGridFilters();
      } else if (t.name === "placement.options" || t.name === "sort.options") {
        this.updateGridFilters();
      }
  }
  _r93b0d6f4298217() {
    if (this._view == null || this._view.disposed || this._model == null) return;
    let e = this._view.findChildByName("filter.options");
    let t = this._view.findChildByName("sort.options");
    let r = this._model.controller.localization;
    this._r660aabd21c5751 = true;
    try {
      if (e != null) {
        e.populate(FurniView.MAIN_FILTER_IDS.map((a) => this.getMainFilterLabel(a)));
        e.selection = this.findFilterIndex(FurniView.MAIN_FILTER_IDS, this._selectedMainFilter);
      }
      this.populateTypeFilterOptions(this._selectedMainFilter, this._selectedTypeFilter);
      if (t instanceof DropMenuController) {
        let a = Math.max(0, t.selection);
        t.populate(furniSortOptions.map(([s, o]) => r?._r3d86b014dec240(`inventory.sort.${s}`, o) ?? o));
        t.selection = a;
      }
    } finally {
      this._r660aabd21c5751 = false;
    }
  }
  populateTypeFilterOptions(e, t) {
    let r = this._view?.findChildByName("placement.options");
    let a = this.getTypeFilterIds(e);
    this._typeFilterIds = a;
    let s = a.map((o) => this.getTypeFilterLabel(e, o));
    r?.populate(s);
    if (r != null) {
      r.selection = this.findFilterIndex(a, t);
    }
  }
  getPreservedTypeFilter(e) {
    return this.getTypeFilterIds(e).includes(this._selectedTypeFilter)
      ? this._selectedTypeFilter
      : InventoryFilterTypeHelper.FILTER_TYPE_ANY;
  }
  getTypeFilterIds(e) {
    if (InventoryFilterTypeHelper.isAttributeFilter(e)) {
      let t = new Set();
      for (let r of this._model?.furniData ?? []) {
        let a = InventoryFilterTypeHelper.getAttributeValue(r, e).trim().toLowerCase();
        if (a !== "") {
          t.add(a);
        }
      }
      return [InventoryFilterTypeHelper.FILTER_TYPE_ANY, ...[...t].sort((r, a) => r.localeCompare(a))];
    }
    switch (e) {
      case InventoryFilterTypeHelper.MAIN_OTHERS:
        return [
          InventoryFilterTypeHelper.FILTER_TYPE_ANY,
          ...InventoryFilterTypeHelper.OTHER_FILTER_OPTIONS.map(([t]) => t),
        ];
      case InventoryFilterTypeHelper.MAIN_ALL:
      case InventoryFilterTypeHelper.MAIN_FLOOR_ITEMS:
        return [
          InventoryFilterTypeHelper.FILTER_TYPE_ANY,
          InventoryFilterTypeHelper.TYPE_SITTABLE,
          InventoryFilterTypeHelper.TYPE_LAYABLE,
          InventoryFilterTypeHelper.TYPE_TILES_OR_RUGS,
          InventoryFilterTypeHelper.TYPE_LTD,
          InventoryFilterTypeHelper.TYPE_WIRED,
          InventoryFilterTypeHelper.TYPE_CREDIT_FURNI,
          InventoryFilterTypeHelper.TYPE_CLOTHES,
          InventoryFilterTypeHelper.TYPE_PET_FOOD,
          InventoryFilterTypeHelper.TYPE_COLLECTIBLES,
          InventoryFilterTypeHelper.TYPE_TRADABLE,
          InventoryFilterTypeHelper.TYPE_NON_TRADABLE,
          InventoryFilterTypeHelper.TYPE_RECYCLABLE,
        ];
      case InventoryFilterTypeHelper.MAIN_WALL_ITEMS:
        return [
          InventoryFilterTypeHelper.FILTER_TYPE_ANY,
          InventoryFilterTypeHelper.TYPE_WINDOWS,
          InventoryFilterTypeHelper.TYPE_DIMMERS,
          InventoryFilterTypeHelper.TYPE_STICKIES,
          InventoryFilterTypeHelper.TYPE_PAINTINGS,
          InventoryFilterTypeHelper.TYPE_COLLECTIBLES,
          InventoryFilterTypeHelper.TYPE_TRADABLE,
          InventoryFilterTypeHelper.TYPE_NON_TRADABLE,
          InventoryFilterTypeHelper.TYPE_RECYCLABLE,
        ];
      case InventoryFilterTypeHelper.MAIN_ROOM_LAYOUT:
        return [
          InventoryFilterTypeHelper.FILTER_TYPE_ANY,
          InventoryFilterTypeHelper.TYPE_FLOORS,
          InventoryFilterTypeHelper.TYPE_WALLPAPERS,
          InventoryFilterTypeHelper.TYPE_LANDSCAPE,
        ];
      default:
        return [InventoryFilterTypeHelper.FILTER_TYPE_ANY];
    }
  }
  getSelectedFilterId(e, t) {
    if (t.length === 0) return "";
    let r = e?.selection ?? 0;
    if (r < 0 || r >= t.length) {
      r = 0;
    }
    return t[r] ?? "";
  }
  findFilterIndex(e, t) {
    let r = e.indexOf(t);
    return r >= 0 ? r : 0;
  }
  getMainFilterLabel(e) {
    let r = {
      [InventoryFilterTypeHelper.MAIN_FURNI_TYPE]: ["furnitype", "Furniture type"],
      [InventoryFilterTypeHelper.MAIN_CLOTHING_TYPE]: ["clothingtype", "Clothing type"],
      [InventoryFilterTypeHelper.MAIN_DESIGN]: ["design", "Design"],
      [InventoryFilterTypeHelper.MAIN_ENVIRONMENT]: ["environment", "Environment"],
      [InventoryFilterTypeHelper.MAIN_OTHERS]: ["others", "Other"],
    }[e];
    if (r != null) {
      let [a, s] = r;
      return this._model?.controller.localization?._r3d86b014dec240(`inventory.filter.${a}`, s) ?? s;
    }
    return this._model?.controller.localization?.getLocalization(`inventory.furni.filter.main.${e}`) ?? "";
  }
  getTypeFilterLabel(e, t) {
    if (t !== InventoryFilterTypeHelper.FILTER_TYPE_ANY) {
      let r = this._model?.controller.localization;
      if (e === InventoryFilterTypeHelper.MAIN_OTHERS) {
        let a = InventoryFilterTypeHelper.OTHER_FILTER_OPTIONS.find(([s]) => s === t)?.[1] ?? t;
        return r?._r3d86b014dec240(`inventory.filter.others.${t}`, a) ?? a;
      }
      if (InventoryFilterTypeHelper.isAttributeFilter(e)) {
        let a = t.replaceAll("_", " ");
        let s = a.charAt(0).toUpperCase() + a.slice(1);
        let o =
          e === InventoryFilterTypeHelper.MAIN_DESIGN
            ? "product.design"
            : e === InventoryFilterTypeHelper.MAIN_ENVIRONMENT
              ? "product.environment"
              : "product.type.plural";
        return r?._r3d86b014dec240(`${o}.${t}`, s) ?? s;
      }
    }
    return this._model?.controller.localization?.getLocalization(`inventory.furni.filter.type.${t}`) ?? "";
  }
  updateRentedItem() {
    let e = this._view?.findChildByName("items.shown");
    if (!(e == null || this._grid == null || this._model == null)) {
      e.visible = false;
    }
  }
  onImageUpdateTimerEvent = __name(() => {
    for (let e of this.currentPageItems)
      if (!e.isImageInited) {
        e.initImage(false);
        break;
      }
    this._roomPreviewer?.updatePreviewRoomView();
  }, "onImageUpdateTimerEvent");
};
