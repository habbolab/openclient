var ItemGridCatalogWidget = class extends CatalogWidget {
  constructor(window, roomSession, catalogType) {
    super(window);
    this._roomSession = roomSession;
    this._catalogType = catalogType;
  }
  static {
    __name(this, "ItemGridCatalogWidget");
  }
  _itemGrid = null;
  _gridItemLayout = null;
  _gridItemLayoutMultiPrice = null;
  _gridItemLayoutSinglePrice = null;
  _selectedGridItem = null;
  _bundleCounter = 0;
  _timer = null;
  _loadGraphicsTimerListener = null;
  _useGraphicsLoadTimer = true;
  _offerInitIndex = 0;
  _selectedGuildId = CatalogWidgetGuildSelectedEvent.NO_GUILD_SELECTED;
  _selectedGuildColor1 = "";
  _selectedGuildColor2 = "";
  _selectedGuildBadgeCode = "";
  _itemColors = {};
  _selectedColourIndex = 0;
  dispose() {
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.GUILD_SELECTED, this.onGuildSelected);
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex);
    if (this._timer != null) {
      this._timer.stop();
      if (this._loadGraphicsTimerListener != null) {
        this._timer.removeEventListener(TimerEvent.TIMER, this._loadGraphicsTimerListener);
        this._loadGraphicsTimerListener = null;
      }
      this._timer = null;
    }
    this._itemGrid?.destroyGridItems();
    this._itemGrid = null;
    this._gridItemLayout = null;
    this._gridItemLayoutMultiPrice = null;
    this._gridItemLayoutSinglePrice = null;
    this._selectedGridItem = null;
    this._itemColors = {};
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.ITEM_GRID);
    let isFixed = this._window?.tags.indexOf("FIXED") !== -1;
    let firstChild = this._window?.getChildAt(0) ?? null;
    if (!isFixed && firstChild != null && this._window != null) {
      firstChild.width = this._window.width;
      firstChild.height = this._window.height;
    }
    this._itemGrid = this.window?.findChildByName("itemGrid");
    if (this._itemGrid) {
      this._itemGrid.verticalSpacing = 0;
    }
    if (this._itemGrid == null || this.page == null) return false;
    this._gridItemLayout = this.getAssetXML("gridItem");
    this._gridItemLayoutSinglePrice = this.getAssetXML("grid_item_with_price_single");
    this._gridItemLayoutMultiPrice = this.getAssetXML("grid_item_with_price_multi");
    let offersToLoad = this.populateItemGrid();
    if (this._useGraphicsLoadTimer) {
      this._timer = new Timer(25);
      // patch 003-spaces-grid-icons
      this._loadGraphicsTimerListener = (timerEvent) =>
        this.loadItemGridGraphics(timerEvent, this.page?.layoutCode === "spaces_new" ? null : offersToLoad);
      // end patch 003-spaces-grid-icons
      this._timer.addEventListener(TimerEvent.TIMER, this._loadGraphicsTimerListener);
      this._timer.start();
    } else {
      this.loadItemGridGraphics(null, offersToLoad);
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.GUILD_SELECTED, this.onGuildSelected);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex);
    return true;
  }
  get selectedOffer() {
    return this._selectedGridItem?.offer ?? null;
  }
  select(selectedGridItem, updateColours) {
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = selectedGridItem;
    selectedGridItem.activate();
    let borderOutline = selectedGridItem.view?.findChildByName("border_outline");
    if (borderOutline != null) {
      borderOutline.color = this._catalogType === "NORMAL" ? 6538729 : 16758076;
    }
    let gridItem = selectedGridItem;
    if (gridItem == null || gridItem.isLazy) return;
    let offer = gridItem.offer;
    this.events?.dispatchEvent?.(new SelectProductEvent(offer));
    if (offer.product?.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(offer.product.extraParam));
    }
    if (updateColours) {
      this.events?.dispatchEvent?.(
        new CatalogWidgetColoursEvent(
          this.getCurrentItemColors(),
          "ctlg_clr_27x22_1",
          "ctlg_clr_27x22_2",
          "ctlg_clr_27x22_3",
          this.getCurrentItemColourIndex(),
        ),
      );
    }
  }
  startDragAndDrop(productGridItem) {
    let offer = productGridItem.offer;
    if (offer != null && (this._roomSession?.clubLevel ?? 0) >= offer.clubLevel) {
      this.page?.viewer.catalog?.requestSelectedItemToMover(this, offer);
    }
    return true;
  }
  onDragAndDropDone(success, userName) {
    if (!(this.disposed || !success)) {
      this.events?.dispatchEvent?.(new CatalogWidgetInitPurchaseEvent(false, userName));
    }
  }
  populateItemGrid() {
    let isColourGrouping = this.page?.layoutCode === "default_3x3_color_grouping";
    let groupIndexByName = {};
    let displayedOffers = [];
    for (let offer of this.page?.offers ?? []) {
      if (!isColourGrouping || !offer.product?.furnitureData || !offer.product.isColorable) {
        displayedOffers.push(offer);
        continue;
      }
      let [baseName, colourIndexText] = offer.product.furnitureData.fullName.split("*");
      let colourIndex = Number(colourIndexText);
      this._itemColors[baseName] ??= [];
      let colour = 16777215;
      for (let furnitureColour of offer.product.furnitureData.colours)
        if (furnitureColour !== 16777215) {
          colour = furnitureColour;
        }
      if (this._itemColors[baseName].indexOf(colour) === -1) {
        this._itemColors[baseName][colourIndex] = colour;
      }
      if (groupIndexByName[baseName] == null) {
        groupIndexByName[baseName] = displayedOffers.length;
        displayedOffers.push(offer);
      } else {
        if (baseName.indexOf("bc_") === 0 && (colour === 16777215 || colour === 16777214)) {
          displayedOffers[groupIndexByName[baseName]] = offer;
        }
      }
    }
    let gridOffers = [];
    for (let offer of this.page?.offers ?? []) {
      let isDisplayed =
        !isColourGrouping ||
        !offer.product?.furnitureData ||
        !offer.product.isColorable ||
        displayedOffers.indexOf(offer) !== -1;
      if (isDisplayed) {
        let gridItem = this.createGridItem(offer.gridItem);
        if (gridItem != null && offer.gridItem != null) {
          offer.gridItem.view = gridItem;
        }
      }
      if (offer.gridItem != null) {
        offer.gridItem.setDraggable(this.page?.allowDragging ?? false);
        offer.gridItem.grid = this;
      }
      if (offer.pricingModel === "pricing_model_bundle" && offer.productContainer instanceof BundleProductContainer) {
        this._bundleCounter++;
        offer.productContainer.setBundleCounter?.(this._bundleCounter);
      }
      if (isDisplayed) {
        gridOffers.push(offer);
      }
    }
    return gridOffers;
  }
  resetTimer() {
    this._timer?.reset();
    this._offerInitIndex = 0;
  }
  loadItemGridGraphics(timerEvent = null, offers = null) {
    if (this.disposed) return;
    offers ??= this.page?.offers ?? [];
    let length = offers.length;
    if (!(length <= 0)) {
      for (let i = 0; i < 3; i++)
        if (
          (this._offerInitIndex >= 0 &&
            this._offerInitIndex < length &&
            this.loadGraphics(offers[this._offerInitIndex]),
          this._offerInitIndex++,
          this._offerInitIndex >= length)
        ) {
          this.resetTimer();
          break;
        }
    }
  }
  createGridItem(productGridItem) {
    if (productGridItem == null || this._itemGrid == null) return null;
    let productContainer = productGridItem;
    let offer = productContainer?.offer ?? null;
    let hasPrice =
      offer != null && (offer.priceInCredits > 0 || offer.priceInActivityPoints > 0 || offer.priceInSilver > 0);
    let layout = this._gridItemLayout;
    if (hasPrice && this._catalogType !== CatalogType.BUILDER) {
      layout =
        offer != null && offer.priceInCredits > 0 && offer.priceInActivityPoints > 0
          ? this._gridItemLayoutMultiPrice
          : this._gridItemLayoutSinglePrice;
    }
    if (layout == null) return null;
    let catalog = this.page?.viewer.catalog;
    let itemView = catalog?.windowManager.buildFromXML(layout);
    if (itemView != null) {
      this._itemGrid.addGridItem(itemView);
      productGridItem.view = itemView;
      if (
        catalog != null &&
        this._catalogType !== CatalogType.BUILDER &&
        productContainer instanceof ProductContainer
      ) {
        productContainer.createCurrencyIndicators(catalog);
      }
    }
    return itemView;
  }
  loadGraphics(unknownIHabboCatalog1) {
    let stuffData = null;
    if (this._selectedGuildId !== CatalogWidgetGuildSelectedEvent.NO_GUILD_SELECTED) {
      let stringArrayStuffData = new StringArrayStuffData();
      stringArrayStuffData.setArray([
        "0",
        this._selectedGuildId.toString(),
        this._selectedGuildBadgeCode,
        this._selectedGuildColor1,
        this._selectedGuildColor2,
      ]);
      stuffData = stringArrayStuffData;
    }
    unknownIHabboCatalog1.productContainer?.initProductIcon(this.page?.viewer.roomEngine ?? null, stuffData);
    if (unknownIHabboCatalog1.productContainer != null) {
      unknownIHabboCatalog1.productContainer.grid = this;
    }
  }
  getCurrentItemColors() {
    let selectedOffer = null;
    for (let offer of this.page?.offers ?? [])
      if (offer.gridItem === this._selectedGridItem) {
        selectedOffer = offer;
        break;
      }
    if (selectedOffer?.product?.isColorable !== true || selectedOffer.product.furnitureData == null) return [];
    let baseName = selectedOffer.product.furnitureData.fullName.split("*")[0];
    return this._itemColors[baseName] ?? [];
  }
  getCurrentItemColourIndex() {
    let selectedOffer = null;
    for (let offer of this.page?.offers ?? [])
      if (offer.gridItem === this._selectedGridItem) {
        selectedOffer = offer;
        break;
      }
    return selectedOffer?.product?.isColorable !== true || selectedOffer.product.furnitureData == null
      ? 0
      : Math.max(selectedOffer.product.furnitureData.colourIndex - 1, 0);
  }
  onGuildSelected = __name((event) => {
    if (!(this.disposed || this._itemGrid == null)) {
      this._selectedGuildId = event.guildId;
      this._selectedGuildColor1 = event.color1;
      this._selectedGuildColor2 = event.color2;
      this._selectedGuildBadgeCode = event.badgeCode;
      this._itemGrid.destroyGridItems();
      for (let offer of this.page?.offers ?? []) {
        let gridItem = this.createGridItem(offer.gridItem);
        if (gridItem != null && offer.gridItem != null) {
          offer.gridItem.view = gridItem;
          offer.gridItem.grid = this;
        }
        this.loadGraphics(offer);
      }
    }
  }, "onGuildSelected");
  onColourIndex = __name((event) => {
    let selectedOffer = null;
    for (let offer of this.page?.offers ?? [])
      if (offer.gridItem === this._selectedGridItem && offer.gridItem?.view != null) {
        selectedOffer = offer;
        break;
      }
    if (selectedOffer?.product?.isColorable !== true || selectedOffer.product.furnitureData == null) return;
    let view = selectedOffer.gridItem?.view ?? null;
    if (view == null) return;
    selectedOffer.gridItem.view = null;
    let fullName = `${selectedOffer.product.furnitureData.fullName.split("*")[0]}*${event.index + 1}`;
    for (let offer of this.page?.offers ?? [])
      if (offer.product?.furnitureData?.fullName === fullName && offer.gridItem != null) {
        offer.gridItem.view = view;
        this.select(offer.gridItem, false);
        this.loadGraphics(offer);
        break;
      }
  }, "onColourIndex");
};
