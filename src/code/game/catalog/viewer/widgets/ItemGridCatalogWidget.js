var ItemGridCatalogWidget = class extends CatalogWidget {
  constructor(t, roomSession, catalogType) {
    super(t);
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
    let t = this._window?.tags.indexOf("FIXED") !== -1;
    let r = this._window?.getChildAt(0) ?? null;
    if (!t && r != null && this._window != null) {
      r.width = this._window.width;
      r.height = this._window.height;
    }
    this._itemGrid = this.window?.findChildByName("itemGrid");
    if (this._itemGrid) {
      this._itemGrid.verticalSpacing = 0;
    }
    if (this._itemGrid == null || this.page == null) return false;
    this._gridItemLayout = this.getAssetXML("gridItem");
    this._gridItemLayoutSinglePrice = this.getAssetXML("grid_item_with_price_single");
    this._gridItemLayoutMultiPrice = this.getAssetXML("grid_item_with_price_multi");
    let a = this.populateItemGrid();
    if (this._useGraphicsLoadTimer) {
      this._timer = new Timer(25);
      // patch 003-spaces-grid-icons
      this._loadGraphicsTimerListener = (s) =>
        this.loadItemGridGraphics(s, this.page?.layoutCode === "spaces_new" ? null : a);
      // end patch 003-spaces-grid-icons
      this._timer.addEventListener(TimerEvent.TIMER, this._loadGraphicsTimerListener);
      this._timer.start();
    } else {
      this.loadItemGridGraphics(null, a);
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.GUILD_SELECTED, this.onGuildSelected);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex);
    return true;
  }
  get selectedOffer() {
    return this._selectedGridItem?.offer ?? null;
  }
  select(selectedGridItem, r) {
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = selectedGridItem;
    selectedGridItem.activate();
    let childByName = selectedGridItem.view?.findChildByName("border_outline");
    if (childByName != null) {
      childByName.color = this._catalogType === "NORMAL" ? 6538729 : 16758076;
    }
    let s = selectedGridItem;
    if (s == null || s.isLazy) return;
    let offer = s.offer;
    this.events?.dispatchEvent?.(new SelectProductEvent(offer));
    if (offer.product?.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(offer.product.extraParam));
    }
    if (r) {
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
  onDragAndDropDone(t, r) {
    if (!(this.disposed || !t)) {
      this.events?.dispatchEvent?.(new CatalogWidgetInitPurchaseEvent(false, r));
    }
  }
  populateItemGrid() {
    let t = this.page?.layoutCode === "default_3x3_color_grouping";
    let r = {};
    let a = [];
    for (let o of this.page?.offers ?? []) {
      if (!t || !o.product?.furnitureData || !o.product.isColorable) {
        a.push(o);
        continue;
      }
      let [d, c] = o.product.furnitureData.fullName.split("*");
      let f = Number(c);
      this._itemColors[d] ??= [];
      let l = 16777215;
      for (let b of o.product.furnitureData.colours)
        if (b !== 16777215) {
          l = b;
        }
      if (this._itemColors[d].indexOf(l) === -1) {
        this._itemColors[d][f] = l;
      }
      if (r[d] == null) {
        r[d] = a.length;
        a.push(o);
      } else {
        if (d.indexOf("bc_") === 0 && (l === 16777215 || l === 16777214)) {
          a[r[d]] = o;
        }
      }
    }
    let s = [];
    for (let o of this.page?.offers ?? []) {
      let d = !t || !o.product?.furnitureData || !o.product.isColorable || a.indexOf(o) !== -1;
      if (d) {
        let gridItem = this.createGridItem(o.gridItem);
        if (gridItem != null && o.gridItem != null) {
          o.gridItem.view = gridItem;
        }
      }
      if (o.gridItem != null) {
        o.gridItem.setDraggable(this.page?.allowDragging ?? false);
        o.gridItem.grid = this;
      }
      if (o.pricingModel === "pricing_model_bundle" && o.productContainer instanceof BundleProductContainer) {
        this._bundleCounter++;
        o.productContainer.setBundleCounter?.(this._bundleCounter);
      }
      if (d) {
        s.push(o);
      }
    }
    return s;
  }
  resetTimer() {
    this._timer?.reset();
    this._offerInitIndex = 0;
  }
  loadItemGridGraphics(timerEvent = null, r = null) {
    if (this.disposed) return;
    r ??= this.page?.offers ?? [];
    let length = r.length;
    if (!(length <= 0)) {
      for (let i = 0; i < 3; i++)
        if (
          (this._offerInitIndex >= 0 && this._offerInitIndex < length && this.loadGraphics(r[this._offerInitIndex]),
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
    let r = productGridItem;
    let offer = r?.offer ?? null;
    let s = offer != null && (offer.priceInCredits > 0 || offer.priceInActivityPoints > 0 || offer.priceInSilver > 0);
    let o = this._gridItemLayout;
    if (s && this._catalogType !== CatalogType.BUILDER) {
      o =
        offer != null && offer.priceInCredits > 0 && offer.priceInActivityPoints > 0
          ? this._gridItemLayoutMultiPrice
          : this._gridItemLayoutSinglePrice;
    }
    if (o == null) return null;
    let catalog = this.page?.viewer.catalog;
    let c = catalog?.windowManager.buildFromXML(o);
    if (c != null) {
      this._itemGrid.addGridItem(c);
      productGridItem.view = c;
      if (catalog != null && this._catalogType !== CatalogType.BUILDER && r instanceof ProductContainer) {
        r.createCurrencyIndicators(catalog);
      }
    }
    return c;
  }
  loadGraphics(unknownIHabboCatalog1) {
    let r = null;
    if (this._selectedGuildId !== CatalogWidgetGuildSelectedEvent.NO_GUILD_SELECTED) {
      let stringArrayStuffData = new StringArrayStuffData();
      stringArrayStuffData.setArray([
        "0",
        this._selectedGuildId.toString(),
        this._selectedGuildBadgeCode,
        this._selectedGuildColor1,
        this._selectedGuildColor2,
      ]);
      r = stringArrayStuffData;
    }
    unknownIHabboCatalog1.productContainer?.initProductIcon(this.page?.viewer.roomEngine ?? null, r);
    if (unknownIHabboCatalog1.productContainer != null) {
      unknownIHabboCatalog1.productContainer.grid = this;
    }
  }
  getCurrentItemColors() {
    let t = null;
    for (let a of this.page?.offers ?? [])
      if (a.gridItem === this._selectedGridItem) {
        t = a;
        break;
      }
    if (t?.product?.isColorable !== true || t.product.furnitureData == null) return [];
    let r = t.product.furnitureData.fullName.split("*")[0];
    return this._itemColors[r] ?? [];
  }
  getCurrentItemColourIndex() {
    let t = null;
    for (let r of this.page?.offers ?? [])
      if (r.gridItem === this._selectedGridItem) {
        t = r;
        break;
      }
    return t?.product?.isColorable !== true || t.product.furnitureData == null
      ? 0
      : Math.max(t.product.furnitureData.colourIndex - 1, 0);
  }
  onGuildSelected = __name((t) => {
    if (!(this.disposed || this._itemGrid == null)) {
      this._selectedGuildId = t.guildId;
      this._selectedGuildColor1 = t.color1;
      this._selectedGuildColor2 = t.color2;
      this._selectedGuildBadgeCode = t.badgeCode;
      this._itemGrid.destroyGridItems();
      for (let r of this.page?.offers ?? []) {
        let gridItem = this.createGridItem(r.gridItem);
        if (gridItem != null && r.gridItem != null) {
          r.gridItem.view = gridItem;
          r.gridItem.grid = this;
        }
        this.loadGraphics(r);
      }
    }
  }, "onGuildSelected");
  onColourIndex = __name((t) => {
    let r = null;
    for (let o of this.page?.offers ?? [])
      if (o.gridItem === this._selectedGridItem && o.gridItem?.view != null) {
        r = o;
        break;
      }
    if (r?.product?.isColorable !== true || r.product.furnitureData == null) return;
    let view = r.gridItem?.view ?? null;
    if (view == null) return;
    r.gridItem.view = null;
    let s = `${r.product.furnitureData.fullName.split("*")[0]}*${t.index + 1}`;
    for (let o of this.page?.offers ?? [])
      if (o.product?.furnitureData?.fullName === s && o.gridItem != null) {
        o.gridItem.view = view;
        this.select(o.gridItem, false);
        this.loadGraphics(o);
        break;
      }
  }, "onColourIndex");
};
