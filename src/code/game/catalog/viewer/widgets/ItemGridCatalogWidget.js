var ItemGridCatalogWidget = class extends CatalogWidget {
  constructor(r, t, i) {
    super(r);
    this._roomSession = t;
    this._catalogType = i;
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
    let r = this._window?.tags.indexOf("FIXED") !== -1;
    let t = this._window?.getChildAt(0) ?? null;
    if (!r && t != null && this._window != null) {
      t.width = this._window.width;
      t.height = this._window.height;
    }
    this._itemGrid = this.window?.findChildByName("itemGrid");
    if (this._itemGrid) {
      this._itemGrid.verticalSpacing = 0;
    }
    if (this._itemGrid == null || this.page == null) return false;
    this._gridItemLayout = this.getAssetXML("gridItem");
    this._gridItemLayoutSinglePrice = this.getAssetXML("grid_item_with_price_single");
    this._gridItemLayoutMultiPrice = this.getAssetXML("grid_item_with_price_multi");
    let i = this.populateItemGrid();
    if (this._useGraphicsLoadTimer) {
      this._timer = new Timer(25);
      // patch 003-spaces-grid-icons
      this._loadGraphicsTimerListener = (s) =>
        this.loadItemGridGraphics(s, this.page?.layoutCode === "spaces_new" ? null : i);
      // end patch 003-spaces-grid-icons
      this._timer.addEventListener(TimerEvent.TIMER, this._loadGraphicsTimerListener);
      this._timer.start();
    } else {
      this.loadItemGridGraphics(null, i);
    }
    this.events?.addEventListener?.(CatalogWidgetEventEnum.GUILD_SELECTED, this.onGuildSelected);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_INDEX, this.onColourIndex);
    return true;
  }
  select(r, t) {
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = r;
    r.activate();
    let i = r.view?.findChildByName("border_outline");
    if (i != null) {
      i.color = this._catalogType === "NORMAL" ? 6538729 : 16758076;
    }
    let s = r;
    if (s == null || s.isLazy) return;
    let o = s.offer;
    this.events?.dispatchEvent?.(new SelectProductEvent(o));
    if (o.product?.productType === ProductTypeEnum.PRODUCT_TYPE_ITEM) {
      this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(o.product.extraParam));
    }
    if (t) {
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
  startDragAndDrop(r) {
    let t = r.offer;
    if (t != null && (this._roomSession?.clubLevel ?? 0) >= t.clubLevel) {
      this.page?.viewer.catalog?.requestSelectedItemToMover(this, t);
    }
    return true;
  }
  onDragAndDropDone(r, t) {
    if (!(this.disposed || !r)) {
      this.events?.dispatchEvent?.(new CatalogWidgetInitPurchaseEvent(false, t));
    }
  }
  populateItemGrid() {
    let r = this.page?.layoutCode === "default_3x3_color_grouping";
    let t = {};
    let i = [];
    for (let o of this.page?.offers ?? []) {
      if (!r || !o.product?.furnitureData || !o.product.isColorable) {
        i.push(o);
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
      if (t[d] == null) {
        t[d] = i.length;
        i.push(o);
      } else {
        if (d.indexOf("bc_") === 0 && (l === 16777215 || l === 16777214)) {
          i[t[d]] = o;
        }
      }
    }
    let s = [];
    for (let o of this.page?.offers ?? []) {
      let d = !r || !o.product?.furnitureData || !o.product.isColorable || i.indexOf(o) !== -1;
      if (d) {
        let c = this.createGridItem(o.gridItem);
        if (c != null && o.gridItem != null) {
          o.gridItem.view = c;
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
  loadItemGridGraphics(r = null, t = null) {
    if (this.disposed) return;
    t ??= this.page?.offers ?? [];
    let i = t.length;
    if (!(i <= 0)) {
      for (let s = 0; s < 3; s++)
        if (
          (this._offerInitIndex >= 0 && this._offerInitIndex < i && this.loadGraphics(t[this._offerInitIndex]),
          this._offerInitIndex++,
          this._offerInitIndex >= i)
        ) {
          this.resetTimer();
          break;
        }
    }
  }
  createGridItem(r) {
    if (r == null || this._itemGrid == null) return null;
    let t = r;
    let i = t?.offer ?? null;
    let s = i != null && (i.priceInCredits > 0 || i.priceInActivityPoints > 0 || i.priceInSilver > 0);
    let o = this._gridItemLayout;
    if (s && this._catalogType !== CatalogType.BUILDER) {
      o =
        i != null && i.priceInCredits > 0 && i.priceInActivityPoints > 0
          ? this._gridItemLayoutMultiPrice
          : this._gridItemLayoutSinglePrice;
    }
    if (o == null) return null;
    let d = this.page?.viewer.catalog;
    let c = d?.windowManager.buildFromXML(o);
    if (c != null) {
      this._itemGrid.addGridItem(c);
      r.view = c;
      if (d != null && this._catalogType !== CatalogType.BUILDER && t instanceof ProductContainer) {
        t.createCurrencyIndicators(d);
      }
    }
    return c;
  }
  loadGraphics(r) {
    let t = null;
    if (this._selectedGuildId !== CatalogWidgetGuildSelectedEvent.NO_GUILD_SELECTED) {
      let i = new StringArrayStuffData();
      i.setArray([
        "0",
        this._selectedGuildId.toString(),
        this._selectedGuildBadgeCode,
        this._selectedGuildColor1,
        this._selectedGuildColor2,
      ]);
      t = i;
    }
    r.productContainer?.initProductIcon(this.page?.viewer.roomEngine ?? null, t);
    if (r.productContainer != null) {
      r.productContainer.grid = this;
    }
  }
  getCurrentItemColors() {
    let r = null;
    for (let i of this.page?.offers ?? [])
      if (i.gridItem === this._selectedGridItem) {
        r = i;
        break;
      }
    if (r?.product?.isColorable !== true || r.product.furnitureData == null) return [];
    let t = r.product.furnitureData.fullName.split("*")[0];
    return this._itemColors[t] ?? [];
  }
  getCurrentItemColourIndex() {
    let r = null;
    for (let t of this.page?.offers ?? [])
      if (t.gridItem === this._selectedGridItem) {
        r = t;
        break;
      }
    return r?.product?.isColorable !== true || r.product.furnitureData == null
      ? 0
      : Math.max(r.product.furnitureData.colourIndex - 1, 0);
  }
  onGuildSelected = __name((r) => {
    if (!(this.disposed || this._itemGrid == null)) {
      this._selectedGuildId = r.guildId;
      this._selectedGuildColor1 = r.color1;
      this._selectedGuildColor2 = r.color2;
      this._selectedGuildBadgeCode = r.badgeCode;
      this._itemGrid.destroyGridItems();
      for (let t of this.page?.offers ?? []) {
        let i = this.createGridItem(t.gridItem);
        if (i != null && t.gridItem != null) {
          t.gridItem.view = i;
          t.gridItem.grid = this;
        }
        this.loadGraphics(t);
      }
    }
  }, "onGuildSelected");
  onColourIndex = __name((r) => {
    let t = null;
    for (let o of this.page?.offers ?? [])
      if (o.gridItem === this._selectedGridItem && o.gridItem?.view != null) {
        t = o;
        break;
      }
    if (t?.product?.isColorable !== true || t.product.furnitureData == null) return;
    let i = t.gridItem?.view ?? null;
    if (i == null) return;
    t.gridItem.view = null;
    let s = `${t.product.furnitureData.fullName.split("*")[0]}*${r.index + 1}`;
    for (let o of this.page?.offers ?? [])
      if (o.product?.furnitureData?.fullName === s && o.gridItem != null) {
        o.gridItem.view = i;
        this.select(o.gridItem, false);
        this.loadGraphics(o);
        break;
      }
  }, "onColourIndex");
};
