var FurniView = class FurniView {
  constructor(model) {
    this._model = model;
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
    let state = FurniView.STATE_CONTENT;
    if (this._model?.isListInited() ?? false) {
      if ((this._model?.furniData.length ?? 0) === 0) {
        state = FurniView.STATE_EMPTY;
      }
    } else {
      state = FurniView.STATE_INITIALIZING;
    }
    if (this._currentState !== state) {
      this._currentState = state;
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
    let selectedItem = this._model.getSelectedItem();
    let selectedGroupFurni = this.getSelectedGroupFurni(selectedItem);
    let childByName = this._view.findChildByName("nextItemButton");
    let childByName2 = this._view.findChildByName("viewItemButton");
    let childByName3 = this._view.findChildByName("furni_preview_widget");
    let isExternalImage =
      (selectedGroupFurni != null && selectedGroupFurni.isWallItem
        ? (this._model.roomEngine?.getWallItemType(selectedGroupFurni.type) ?? "")
        : ""
      ).indexOf("external_image_wallitem") !== -1;
    if (childByName != null) {
      childByName.visible = isExternalImage;
    }
    if (childByName2 != null) {
      childByName2.visible = isExternalImage;
    }
    if (childByName3 != null) {
      childByName3.visible = selectedGroupFurni != null;
    }
    if (selectedItem != null && selectedGroupFurni != null) {
      this.updatePreview(selectedItem, selectedGroupFurni);
      this.updateTradeableAndRecyclableCounts(selectedItem);
      this.updateItemOverlays(selectedGroupFurni);
    } else {
      this.clearPreview();
    }
    this.updateActionButtons(selectedGroupFurni != null);
    this.displayItemInfo(selectedItem);
    let descriptionWindow = this._view.findChildByName("furni_description");
    if (descriptionWindow != null) {
      descriptionWindow.text =
        selectedGroupFurni != null && isExternalImage
          ? selectedGroupFurni.stuffData.getJSONValue("m")
          : (selectedItem?.description ?? "");
    }
    this._ra3b8d63c319a42(selectedGroupFurni);
    this._r5611ae097f3a07();
  }
  _rfb5f839bcb1e5f() {
    this.updateFurniExtra((groupItem) => groupItem.category === FurniCategory.POSTER);
  }
  _r55f8e518346ae7() {
    this.updateFurniExtra(InventoryFilterTypeHelper.isRoomLayout);
  }
  updateFurniExtra(isAffected) {
    if (this._view == null || this._view.disposed || this._model == null) return;
    let selectedItem = this._model.getSelectedItem();
    if (selectedItem != null && isAffected(selectedItem)) {
      this.displayItemInfo(selectedItem);
      let childByName = this._view.findChildByName("furni_description");
      if (childByName != null && childByName.text !== selectedItem.description) {
        childByName.text = selectedItem.description;
      }
    }
    if (this._grid?.updateFurniExtra(isAffected)) {
      this.updateRentedItem();
    }
  }
  displayItemInfo(groupItem) {
    let childByName = this._view?.findChildByName("furni_name");
    if (childByName == null) return;
    let name = groupItem?.name ?? "";
    if (childByName.text !== name) {
      childByName.text = name;
    }
  }
  _rbbd9e7fb8e046e(groupItem) {
    let furnitureItem = groupItem.peek();
    if (furnitureItem != null) {
      this._roomPreviewer?.reset(false);
      if (furnitureItem.isWallItem) {
        this._roomPreviewer?.addWallItemIntoRoom(
          furnitureItem.type,
          new Vector3d(90, 0, 0),
          furnitureItem.stuffData.getLegacyString(),
        );
      } else {
        this._roomPreviewer?.addFurnitureIntoRoom(furnitureItem.type, new Vector3d(90, 0, 0), furnitureItem.stuffData);
      }
    }
  }
  addItems(items) {
    this._grid?.setItems(items);
  }
  updateGridFilters() {
    if (this._view == null || this._view.disposed || this._model == null) return;
    let childByName = this._view.findChildByName("filter.options");
    let childByName2 = this._view.findChildByName("placement.options");
    let childByName3 = this._view.findChildByName("filter");
    let selectedFilterId = this.getSelectedFilterId(childByName, FurniView.MAIN_FILTER_IDS);
    if (InventoryFilterTypeHelper.isAttributeFilter(selectedFilterId)) {
      let typeFilterIds = this.getTypeFilterIds(selectedFilterId);
      if (
        typeFilterIds.length !== this._typeFilterIds.length ||
        typeFilterIds.some((typeFilterId, index) => typeFilterId !== this._typeFilterIds[index])
      ) {
        this.populateTypeFilterOptions(selectedFilterId, this._selectedTypeFilter);
      }
    }
    let selectedFilterId2 = this.getSelectedFilterId(childByName2, this._typeFilterIds);
    let sortMenu = this._view.findChildByName("sort.options");
    let sortOrder = sortMenu instanceof DropMenuController ? furniSortOptions[sortMenu.selection]?.[0] : void 0;
    this._selectedMainFilter = selectedFilterId;
    this._selectedTypeFilter = selectedFilterId2;
    if (
      this._model.controller.view?.getSubCategoryViewId() === InventorySubCategory.WIRED_TRADING &&
      this._model.controller.wiredTradingModel?.running &&
      this._model.controller.wiredTradeRequirementsModel != null
    ) {
      this._grid?.setFilterByWired(
        selectedFilterId,
        selectedFilterId2,
        childByName3?.caption ?? "",
        this._model.controller.wiredTradeRequirementsModel,
      );
    } else {
      this._grid?.setFilter(
        selectedFilterId,
        selectedFilterId2,
        this._model.showingRentedItems,
        this._model.controller.mergeRentFurni,
        childByName3?.caption ?? "",
        this._model.showingNfts,
        sortOrder,
      );
    }
    this.updateRentedItem();
  }
  resetFilters(filteredCategory) {
    if (this._view == null) return;
    let childByName = this._view.findChildByName("filter.options");
    if (this._filteredCategory !== filteredCategory && childByName != null) {
      childByName.selection = 0;
      this.populateTypeFilterOptions(InventoryFilterTypeHelper.MAIN_ALL, InventoryFilterTypeHelper.FILTER_TYPE_ANY);
    }
    if (this._filteredCategory !== filteredCategory) {
      let childByName = this._view.findChildByName("filter");
      let childByName2 = this._view.findChildByName("clear_filter_button");
      if (childByName != null) {
        childByName.caption = "";
      }
      if (childByName2 != null) {
        childByName2.visible = false;
      }
    }
    this._filteredCategory = filteredCategory;
    this.updateGridFilters();
  }
  resetFilterOption() {
    let childByName = this._view?.findChildByName("filter.options");
    if (childByName != null) {
      childByName.selection = 0;
      this.populateTypeFilterOptions(InventoryFilterTypeHelper.MAIN_ALL, InventoryFilterTypeHelper.FILTER_TYPE_ANY);
      this.updateGridFilters();
    }
  }
  _r5611ae097f3a07() {
    let childByName = this._view?.findChildByName("furni_extra");
    let furnitureItem = this._model?.getSelectedItem()?.peek() ?? null;
    if (!(childByName == null || furnitureItem == null || !furnitureItem.isRented)) {
      childByName.visible = true;
      if (furnitureItem.hasRentPeriodStarted) {
        this._model?.controller.localization?.registerParameter(
          "inventory.rent.expiration",
          "time",
          FriendlyTime.getFriendlyTime(this._model.controller.localization, furnitureItem.secondsToExpiration),
        );
        childByName.caption = this._model?.controller.localization?.getLocalization("inventory.rent.expiration") ?? "";
      } else {
        this._model?.controller.localization?.registerParameter(
          "inventory.rent.inactive",
          "time",
          FriendlyTime.getFriendlyTime(this._model.controller.localization, furnitureItem.secondsToExpiration),
        );
        childByName.caption = this._model?.controller.localization?.getLocalization("inventory.rent.inactive") ?? "";
      }
    }
  }
  init() {
    this._view = this._model?.controller.view?.getView(InventoryCategory.FURNITURE) ?? null;
    if (this._view == null) return;
    this._view.enableLookupCache();
    this._view.visible = false;
    this._view.procedure = (...args) => this.windowEventProc(args[0], args[1]);
    let childByName = this._view.findChildByName("item_grid");
    let childByName2 = this._view.findChildByName("item_grid_pages");
    this._grid = new FurniGrid(childByName, childByName2);
    this._r93b0d6f4298217();
    this.updateGridFilters();
    let widget = this._view.findChildByName("furni_preview_widget")?.widget;
    this._roomPreviewer = widget?.roomPreviewer ?? null;
    this.setViewToState();
    this._isInitialized = true;
  }
  updatePreview(selectedItem, furnitureItem) {
    this._roomPreviewer?.reset(false);
    if (
      furnitureItem.category === FurniCategory.WALL_PAPER ||
      furnitureItem.category === FurniCategory.FLOOR ||
      furnitureItem.category === FurniCategory.LANDSCAPE
    ) {
      let roomStringValue =
        this._model?.roomEngine?.getRoomStringValue(
          this._model.roomEngine.activeRoomId,
          RoomObjectVariableEnum.ROOM_WALL_TYPE,
        ) || "101";
      let roomStringValue2 =
        this._model?.roomEngine?.getRoomStringValue(
          this._model.roomEngine.activeRoomId,
          RoomObjectVariableEnum.ROOM_FLOOR_TYPE,
        ) || "101";
      let roomStringValue3 =
        this._model?.roomEngine?.getRoomStringValue(
          this._model.roomEngine.activeRoomId,
          RoomObjectVariableEnum.ROOM_LANDSCAPE_TYPE,
        ) || "1.1";
      let floorType =
        furnitureItem.category === FurniCategory.FLOOR ? selectedItem.stuffData.getLegacyString() : roomStringValue2;
      let wallType =
        furnitureItem.category === FurniCategory.WALL_PAPER
          ? selectedItem.stuffData.getLegacyString()
          : roomStringValue;
      let landscapeType =
        furnitureItem.category === FurniCategory.LANDSCAPE
          ? selectedItem.stuffData.getLegacyString()
          : roomStringValue3;
      this._roomPreviewer?.updateRoomWallsAndFloorVisibility(true, true);
      this._roomPreviewer?.updateObjectRoom(floorType, wallType, landscapeType);
      if (furnitureItem.category === FurniCategory.LANDSCAPE) {
        let furnitureDataByName = this._model?.controller.getFurnitureDataByName(
          "window_double_default",
          ProductTypeEnum.PRODUCT_TYPE_ITEM,
        );
        if (furnitureDataByName != null) {
          this._roomPreviewer?.addWallItemIntoRoom(
            furnitureDataByName.id,
            new Vector3d(90, 0, 0),
            furnitureDataByName.customParams,
          );
        }
      }
    } else if (selectedItem.isWallItem) {
      this._roomPreviewer?.updateRoomWallsAndFloorVisibility(true, true);
      this._roomPreviewer?.addWallItemIntoRoom(
        selectedItem.type,
        new Vector3d(90, 0, 0),
        furnitureItem.stuffData.getLegacyString(),
      );
    } else {
      this._roomPreviewer?.updateRoomWallsAndFloorVisibility(false, true);
      this._roomPreviewer?.addFurnitureIntoRoom(
        selectedItem.type,
        new Vector3d(90, 0, 0),
        selectedItem.stuffData,
        selectedItem.extra.toString(),
      );
    }
    this.updateRentedItem();
  }
  updateTradeableAndRecyclableCounts(groupItem) {
    let childByName = this._view?.findChildByName("tradeable_number");
    let childByName2 = this._view?.findChildByName("recyclable_number");
    let childByName3 = this._view?.findChildByName("tradeable_icon");
    let recyclableIcon = this._view?.findChildByName("recyclable_icon");
    let tradeableInfoRegion = this._view?.findChildByName("tradeable_info_region");
    let recyclableInfoRegion = this._view?.findChildByName("recyclable_info_region");
    let tradeableCount = groupItem.getTradeableCount();
    let recyclableCount = groupItem.getRecyclableCount();
    if (childByName3 != null && childByName != null && tradeableInfoRegion != null) {
      if (tradeableCount === 0) {
        childByName3.assetUri = "inventory_furni_no_trade_icon";
        childByName.visible = false;
        tradeableInfoRegion.toolTipCaption = "${inventory.furni.preview.not_tradeable}";
        childByName.filters = [];
      } else {
        childByName3.assetUri = "inventory_furni_trade_icon";
        childByName.visible = true;
        childByName.text = String(tradeableCount);
        tradeableInfoRegion.toolTipCaption = "${inventory.furni.preview.tradeable_amount}";
        childByName.filters = [new GlowFilter(16777215, 1, 3, 3, 300)];
      }
    }
    if (recyclableIcon != null && childByName2 != null && recyclableInfoRegion != null) {
      if (recyclableCount === 0) {
        recyclableIcon.assetUri = "inventory_furni_no_recycle_icon";
        childByName2.visible = false;
        recyclableInfoRegion.toolTipCaption = "${inventory.furni.preview.not_recyclable}";
        childByName2.filters = [];
      } else {
        recyclableIcon.assetUri = "inventory_furni_recycle_icon";
        childByName2.visible = true;
        childByName2.text = String(recyclableCount);
        recyclableInfoRegion.toolTipCaption = "${inventory.furni.preview.recyclable_amount}";
        childByName2.filters = [new GlowFilter(16777215, 1, 3, 3, 300)];
      }
    }
  }
  updateItemOverlays(furnitureItem) {
    let childByName = this._view?.findChildByName("unique_limited_item_overlay_widget");
    if (furnitureItem.stuffData.uniqueSerialNumber > 0 && childByName?.widget != null) {
      this._uniqueLimitedItemOverlay ??= childByName.widget;
      this._uniqueLimitedItemOverlay.serialNumber = furnitureItem.stuffData.uniqueSerialNumber;
      this._uniqueLimitedItemOverlay.seriesSize = furnitureItem.stuffData.uniqueSeriesSize;
      childByName.visible = true;
    } else {
      if (childByName != null) {
        childByName.visible = false;
      }
    }
    let childByName2 = this._view?.findChildByName("rarity_item_overlay_widget");
    if (furnitureItem.stuffData.rarityLevel >= 0 && childByName2?.widget != null) {
      this._rarityItemOverlay ??= childByName2.widget;
      this._rarityItemOverlay.rarityLevel = furnitureItem.stuffData.rarityLevel;
      childByName2.visible = true;
    } else {
      if (childByName2 != null) {
        childByName2.visible = false;
      }
    }
  }
  clearPreview() {
    let childByName = this._view?.findChildByName("furni_preview_widget");
    let childByName2 = this._view?.findChildByName("nextItemButton");
    let childByName3 = this._view?.findChildByName("viewItemButton");
    let tradeableIcon = this._view?.findChildByName("tradeable_icon");
    let recyclableIcon = this._view?.findChildByName("recyclable_icon");
    let tradeableNumber = this._view?.findChildByName("tradeable_number");
    let recyclableNumber = this._view?.findChildByName("recyclable_number");
    if (childByName != null) {
      childByName.visible = false;
    }
    if (childByName2 != null) {
      childByName2.visible = false;
    }
    if (childByName3 != null) {
      childByName3.visible = false;
    }
    if (tradeableIcon != null) {
      tradeableIcon.assetUri = "";
    }
    if (tradeableNumber != null) {
      tradeableNumber.visible = false;
      tradeableNumber.text = "";
      tradeableNumber.filters = [];
    }
    if (recyclableIcon != null) {
      recyclableIcon.assetUri = "";
    }
    if (recyclableNumber != null) {
      recyclableNumber.visible = false;
      recyclableNumber.text = "";
      recyclableNumber.filters = [];
    }
  }
  _ra3b8d63c319a42(furnitureItem) {
    let childByName = this._view?.findChildByName("furni_extra");
    if (childByName != null) {
      if (furnitureItem != null && furnitureItem.stuffData.rarityLevel >= 0) {
        this._model?.controller.localization?.registerParameter(
          "inventory.rarity",
          "rarity",
          String(furnitureItem.stuffData.rarityLevel),
        );
        childByName.text = this._model?.controller.localization?.getLocalization("inventory.rarity") ?? "";
        childByName.visible = true;
        return;
      }
      if (furnitureItem != null && furnitureItem.stuffData.chestName.length > 0) {
        childByName.text =
          this._model?.controller.localization?.getLocalizationWithParams(
            "inventory.chest_name",
            "",
            "chest_name",
            furnitureItem.stuffData.chestName,
          ) ?? "";
        childByName.visible = true;
        return;
      }
      childByName.text = "";
      childByName.visible = false;
    }
  }
  getSelectedGroupFurni(groupItem) {
    return groupItem == null
      ? null
      : groupItem.selectedItemIndex >= 0
        ? (groupItem.getAt(groupItem.selectedItemIndex) ?? groupItem.peek())
        : groupItem.peek();
  }
  updateActionButtons(hasSelectedFurni) {
    if (this._view == null || this._model == null) return;
    if (this._model.isTradingOpen) {
      let childByName = this._view.findChildByName("furni_preview_widget");
      if (childByName != null) {
        this._roomPreviewer?.modifyRoomCanvas(childByName.width, childByName.height);
      }
    }
    let selectedItem = this._model.getSelectedItem();
    let furnitureItem = selectedItem?.peek() ?? null;
    let childByName = this._view.findChildByName("placeinroom_btn");
    let childByName2 = this._view.findChildByName("goto_room_btn");
    let childByName3 = this._view.findChildByName("use_btn");
    let extendRentButton = this._view.findChildByName("extendrent_btn");
    let buyRentedItemButton = this._view.findChildByName("buyrenteditem_btn");
    let offerToTradeButton = this._view.findChildByName("offertotrade_btn");
    let offerToTradeCount = this._view.findChildByName("offertotrade_cnt");
    let sellButton = this._view.findChildByName("sell_btn");
    let isPrivateRoom = this._model.roomSession?.isPrivateRoom ?? false;
    let canPlace = hasSelectedFurni && isPrivateRoom && !this._model.isTradingOpen;
    let canGoToRoom = (furnitureItem?.flatId ?? -1) > -1;
    let furnitureData =
      furnitureItem != null
        ? this._model.controller.getFurnitureData(
            furnitureItem.type,
            furnitureItem.isWallItem ? ProductTypeEnum.PRODUCT_TYPE_ITEM : ProductTypeEnum.PRODUCT_TYPE_STUFF,
          )
        : null;
    let canExtendRent =
      hasSelectedFurni &&
      canPlace &&
      (furnitureItem?.isRented ?? false) &&
      (furnitureData?.rentCouldBeUsedForBuyout ?? false);
    let canBuyRentedItem =
      hasSelectedFurni &&
      canPlace &&
      (furnitureItem?.isRented ?? false) &&
      (furnitureData?.purchaseCouldBeUsedForBuyout ?? false);
    let canSell =
      hasSelectedFurni &&
      (this._model.controller.marketplaceModel?.isEnabled ?? false) &&
      (furnitureItem?.sellable ?? false) &&
      !(this._model.controller.sessionData?.isAccountSafetyLocked() ?? false) &&
      !this._model.isTradingOpen &&
      !(furnitureData?.isExternalImageType ?? false);
    let tradeableCount = selectedItem?.getTradeableCount() ?? 0;
    let canOfferToTrade =
      hasSelectedFurni && this._model.isTradingOpen && this._model.canUserOfferToTrade() && tradeableCount > 0;
    let canUse =
      hasSelectedFurni &&
      furnitureItem != null &&
      (furnitureItem.category === FurniCategory.PET_SADDLE ||
        furnitureItem.category === FurniCategory.PET_CUSTOM_PART ||
        furnitureItem.category === FurniCategory.PET_CUSTOM_PART_SHAMPOO ||
        furnitureItem.category === FurniCategory.PET_SHAMPOO ||
        furnitureItem.category === FurniCategory.MONSTERPLANT_REVIVAL);
    if (childByName != null) {
      childByName.visible = !this._model.isTradingOpen;
      if (canPlace) {
        childByName.enable();
      } else {
        childByName.disable();
      }
    }
    if (childByName2 != null) {
      childByName2.visible = canGoToRoom;
      if (canGoToRoom) {
        childByName2.enable();
      } else {
        childByName2.disable();
      }
    }
    if (childByName3 != null) {
      childByName3.visible = canUse;
      if (canUse) {
        childByName3.enable();
      } else {
        childByName3.disable();
      }
    }
    if (extendRentButton != null) {
      extendRentButton.visible = canExtendRent;
      if (canExtendRent) {
        extendRentButton.enable();
      } else {
        extendRentButton.disable();
      }
    }
    if (buyRentedItemButton != null) {
      buyRentedItemButton.visible = canBuyRentedItem;
      if (canBuyRentedItem) {
        buyRentedItemButton.enable();
      } else {
        buyRentedItemButton.disable();
      }
    }
    if (offerToTradeButton != null) {
      offerToTradeButton.visible = this._model.isTradingOpen;
      if (canOfferToTrade) {
        offerToTradeButton.enable();
      } else {
        offerToTradeButton.disable();
      }
    }
    if (offerToTradeCount != null) {
      offerToTradeCount.visible = this._model.isTradingOpen;
      offerToTradeCount.editable = this._model.isTradingOpen;
      let requestedCount = Math.max(1, Number.parseInt(offerToTradeCount.caption, 10) || 1);
      let offerCount = Math.min(requestedCount, Math.max(1, tradeableCount));
      offerToTradeCount.caption = String(offerCount);
    }
    if (sellButton != null) {
      sellButton.visible = canSell;
      if (canSell) {
        sellButton.enable();
      } else {
        sellButton.disable();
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
    let loadingContainer = this._model.controller.view?.loadingContainer;
    let emptyContainer = this._model.controller.view?.emptyContainer;
    let childByName = this._view?.findChildByName("grid_container");
    let childByName2 = this._view?.findChildByName("preview_container");
    let childByName3 = this._view?.findChildByName("options_container");
    switch (this._currentState) {
      case FurniView.STATE_INITIALIZING:
        if (loadingContainer != null) {
          loadingContainer.visible = true;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (childByName != null) {
          childByName.visible = false;
        }
        if (childByName2 != null) {
          childByName2.visible = false;
        }
        if (childByName3 != null) {
          childByName3.visible = false;
        }
        break;
      case FurniView.STATE_EMPTY:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = true;
        }
        if (childByName != null) {
          childByName.visible = false;
        }
        if (childByName2 != null) {
          childByName2.visible = false;
        }
        if (childByName3 != null) {
          childByName3.visible = false;
        }
        break;
      case FurniView.STATE_CONTENT:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (childByName != null) {
          childByName.visible = true;
        }
        if (childByName2 != null) {
          childByName2.visible = true;
        }
        if (childByName3 != null) {
          childByName3.visible = true;
        }
        break;
    }
  }
  showNextPreviewItem() {
    let selectedItem = this._model?.getSelectedItem();
    if (selectedItem != null) {
      selectedItem.selectedItemIndex++;
      this.updateActionView();
    }
  }
  windowEventProc(windowEvent, windowModel) {
    if (windowEvent == null || windowModel == null || this._model == null) return;
    let childByName = this._view?.findChildByName("offertotrade_cnt");
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
        case "placeinroom_btn":
        case "furni_preview_region":
          this._model.requestSelectedFurniPlacement(false);
          break;
        case "nextItemButton":
          this.showNextPreviewItem();
          break;
        case "viewItemButton": {
          let selectedItem = this._model.getSelectedItem();
          let furnitureItem = selectedItem?.getAt(selectedItem.selectedItemIndex) ?? selectedItem?.peek() ?? null;
          if (furnitureItem != null) {
            this._model.roomEngine?.showUseProductSelection(furnitureItem.ref, furnitureItem.type, furnitureItem.id);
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
          let a = Math.max(1, Number.parseInt(childByName?.caption ?? "1", 10) || 1);
          if (childByName != null && a !== Number.parseInt(childByName.caption, 10)) {
            childByName.caption = String(a);
          }
          this._model.requestSelectedFurniToTrading(a, childByName);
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
          windowModel.visible = false;
          this.updateGridFilters();
          break;
        default:
          this._model.cancelFurniInMover();
          break;
      }
    else if (windowEvent.type === WindowMouseEvent.DOWN) {
      if (windowModel.name === "furni_preview_region") {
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
    } else if (windowEvent.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
      let a = windowEvent;
      if (windowModel.name === "filter") {
        let childByName = this._view?.findChildByName("clear_filter_button");
        if (childByName != null) {
          childByName.visible = windowModel.caption.length > 0;
        }
        if (a.keyCode === 27) {
          windowModel.caption = "";
          if (childByName != null) {
            childByName.visible = false;
          }
          this.updateGridFilters();
        } else {
          if (a.keyCode === 13) {
            this.updateGridFilters();
          }
        }
      }
    }
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_SELECTED && !this._r660aabd21c5751)
      if (windowModel.name === "filter.options") {
        let selectedFilterId = this.getSelectedFilterId(windowModel, FurniView.MAIN_FILTER_IDS);
        this.populateTypeFilterOptions(selectedFilterId, this.getPreservedTypeFilter(selectedFilterId));
        this.updateGridFilters();
      } else if (windowModel.name === "placement.options" || windowModel.name === "sort.options") {
        this.updateGridFilters();
      }
  }
  _r93b0d6f4298217() {
    if (this._view == null || this._view.disposed || this._model == null) return;
    let childByName = this._view.findChildByName("filter.options");
    let childByName2 = this._view.findChildByName("sort.options");
    let localization = this._model.controller.localization;
    this._r660aabd21c5751 = true;
    try {
      if (childByName != null) {
        childByName.populate(FurniView.MAIN_FILTER_IDS.map((filterId) => this.getMainFilterLabel(filterId)));
        childByName.selection = this.findFilterIndex(FurniView.MAIN_FILTER_IDS, this._selectedMainFilter);
      }
      this.populateTypeFilterOptions(this._selectedMainFilter, this._selectedTypeFilter);
      if (childByName2 instanceof DropMenuController) {
        let selection = Math.max(0, childByName2.selection);
        childByName2.populate(
          furniSortOptions.map(
            ([sortKey, defaultLabel]) =>
              localization?._r3d86b014dec240(`inventory.sort.${sortKey}`, defaultLabel) ?? defaultLabel,
          ),
        );
        childByName2.selection = selection;
      }
    } finally {
      this._r660aabd21c5751 = false;
    }
  }
  populateTypeFilterOptions(mainFilter, selectedTypeFilter) {
    let childByName = this._view?.findChildByName("placement.options");
    let typeFilterIds = this.getTypeFilterIds(mainFilter);
    this._typeFilterIds = typeFilterIds;
    let labels = typeFilterIds.map((typeFilterId) => this.getTypeFilterLabel(mainFilter, typeFilterId));
    childByName?.populate(labels);
    if (childByName != null) {
      childByName.selection = this.findFilterIndex(typeFilterIds, selectedTypeFilter);
    }
  }
  getPreservedTypeFilter(mainFilter) {
    return this.getTypeFilterIds(mainFilter).includes(this._selectedTypeFilter)
      ? this._selectedTypeFilter
      : InventoryFilterTypeHelper.FILTER_TYPE_ANY;
  }
  getTypeFilterIds(mainFilter) {
    if (InventoryFilterTypeHelper.isAttributeFilter(mainFilter)) {
      let values = new Set();
      for (let groupItem of this._model?.furniData ?? []) {
        let value = InventoryFilterTypeHelper.getAttributeValue(groupItem, mainFilter).trim().toLowerCase();
        if (value !== "") {
          values.add(value);
        }
      }
      return [
        InventoryFilterTypeHelper.FILTER_TYPE_ANY,
        ...[...values].sort((valueA, valueB) => valueA.localeCompare(valueB)),
      ];
    }
    switch (mainFilter) {
      case InventoryFilterTypeHelper.MAIN_OTHERS:
        return [
          InventoryFilterTypeHelper.FILTER_TYPE_ANY,
          ...InventoryFilterTypeHelper.OTHER_FILTER_OPTIONS.map(([filterId]) => filterId),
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
  getSelectedFilterId(dropMenu, filterIds) {
    if (filterIds.length === 0) return "";
    let selection = dropMenu?.selection ?? 0;
    if (selection < 0 || selection >= filterIds.length) {
      selection = 0;
    }
    return filterIds[selection] ?? "";
  }
  findFilterIndex(filterIds, filterId) {
    let index = filterIds.indexOf(filterId);
    return index >= 0 ? index : 0;
  }
  getMainFilterLabel(mainFilter) {
    let labelEntry = {
      [InventoryFilterTypeHelper.MAIN_FURNI_TYPE]: ["furnitype", "Furniture type"],
      [InventoryFilterTypeHelper.MAIN_CLOTHING_TYPE]: ["clothingtype", "Clothing type"],
      [InventoryFilterTypeHelper.MAIN_DESIGN]: ["design", "Design"],
      [InventoryFilterTypeHelper.MAIN_ENVIRONMENT]: ["environment", "Environment"],
      [InventoryFilterTypeHelper.MAIN_OTHERS]: ["others", "Other"],
    }[mainFilter];
    if (labelEntry != null) {
      let [labelKey, defaultLabel] = labelEntry;
      return (
        this._model?.controller.localization?._r3d86b014dec240(`inventory.filter.${labelKey}`, defaultLabel) ??
        defaultLabel
      );
    }
    return this._model?.controller.localization?.getLocalization(`inventory.furni.filter.main.${mainFilter}`) ?? "";
  }
  getTypeFilterLabel(mainFilter, typeFilter) {
    if (typeFilter !== InventoryFilterTypeHelper.FILTER_TYPE_ANY) {
      let localization = this._model?.controller.localization;
      if (mainFilter === InventoryFilterTypeHelper.MAIN_OTHERS) {
        let a =
          InventoryFilterTypeHelper.OTHER_FILTER_OPTIONS.find(([optionId]) => optionId === typeFilter)?.[1] ??
          typeFilter;
        return localization?._r3d86b014dec240(`inventory.filter.others.${typeFilter}`, a) ?? a;
      }
      if (InventoryFilterTypeHelper.isAttributeFilter(mainFilter)) {
        let a = typeFilter.replaceAll("_", " ");
        let capitalizedLabel = a.charAt(0).toUpperCase() + a.slice(1);
        let keyPrefix =
          mainFilter === InventoryFilterTypeHelper.MAIN_DESIGN
            ? "product.design"
            : mainFilter === InventoryFilterTypeHelper.MAIN_ENVIRONMENT
              ? "product.environment"
              : "product.type.plural";
        return localization?._r3d86b014dec240(`${keyPrefix}.${typeFilter}`, capitalizedLabel) ?? capitalizedLabel;
      }
    }
    return this._model?.controller.localization?.getLocalization(`inventory.furni.filter.type.${typeFilter}`) ?? "";
  }
  updateRentedItem() {
    let childByName = this._view?.findChildByName("items.shown");
    if (!(childByName == null || this._grid == null || this._model == null)) {
      childByName.visible = false;
    }
  }
  onImageUpdateTimerEvent = __name(() => {
    for (let groupItem of this.currentPageItems)
      if (!groupItem.isImageInited) {
        groupItem.initImage(false);
        break;
      }
    this._roomPreviewer?.updatePreviewRoomView();
  }, "onImageUpdateTimerEvent");
};
