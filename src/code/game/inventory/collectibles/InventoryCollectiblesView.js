var InventoryCollectiblesView = class InventoryCollectiblesView {
  constructor(model, windowManager) {
    this._model = model;
    this._windowManager = windowManager;
    this._windowManager;
    this._imageUpdateTimer = new Timer(InventoryCollectiblesView.IMAGE_UPDATE_DELAY_MS);
    this._imageUpdateTimer.addEventListener(TimerEvent.TIMER, this.onImageUpdateTimerEvent);
    this._imageUpdateTimer.start();
  }
  static {
    __name(this, "CollectiblesView");
  }
  static STATE_NULL = 0;
  static STATE_INITIALIZING = 1;
  static STATE_EMPTY = 2;
  static STATE_CONTENT = 3;
  static IMAGE_UPDATE_DELAY_MS = 30;
  static FILTER_OPTIONS = [
    ProductCategoryEnum.FLOOR_ITEM,
    ProductCategoryEnum.WALL_ITEM,
    ProductCategoryEnum.CLOTHING,
    ProductCategoryEnum.CHAT_STYLE,
    ProductCategoryEnum.BADGE,
    ProductCategoryEnum.AVATAR_EFFECT,
    ProductCategoryEnum.PET,
  ];
  _view = null;
  _disposed = false;
  _isInitialized = false;
  _grid = null;
  _groupedItems = new Map();
  _currentState = InventoryCollectiblesView.STATE_NULL;
  _imageUpdateTimer;
  get disposed() {
    return this._disposed;
  }
  get isVisible() {
    return this._view?.parent != null && this._view.visible;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._model = null;
      this._grid?.dispose();
      this._grid = null;
      this._view?.dispose();
      this._view = null;
      if (this._imageUpdateTimer != null) {
        this._imageUpdateTimer.removeEventListener(TimerEvent.TIMER, this.onImageUpdateTimerEvent);
        this._imageUpdateTimer.stop();
        this._imageUpdateTimer = null;
      }
    }
  }
  getWindowContainer() {
    if (!this._isInitialized) {
      this.init();
    }
    return this._view == null || this._view.disposed ? null : this._view;
  }
  initCollectibles(e, t) {
    for (let r of e) {
      let groupKey = this.getGroupKey(r);
      let s = this._groupedItems.get(groupKey) ?? null;
      if (s != null) {
        s.addAssetId(r.assetId);
      } else {
        this._groupedItems.set(groupKey, new CollectibleGroupedItem(r, [r.assetId], this._model));
      }
    }
    for (let r of t) {
      let groupKey = this.getGroupKey(r);
      let s = this._groupedItems.get(groupKey) ?? null;
      if (!(s == null || !s.removeAssetId(r.assetId))) {
        if (s.amount === 0) {
          s.dispose();
          this._groupedItems.delete(groupKey);
        }
      }
    }
    this._grid?.setItems(Array.from(this._groupedItems.values()));
    this.updateState();
    this.updatePreview();
  }
  unlockAll() {
    for (let e of this._groupedItems.values()) e.unlockAll();
  }
  findGroupedItem(e, t = true) {
    let r = this._groupedItems.get(this.getGroupKey(e)) ?? null;
    return r == null ? null : !t || r.hasAsset(e.assetId) ? r : null;
  }
  updateFilters() {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    let selection = this.filterOptions?.selection ?? 0;
    let t = selection <= 0 ? -1 : (InventoryCollectiblesView.FILTER_OPTIONS[selection - 1] ?? -1);
    this._grid?.setFilter(t, this.filterText?.caption ?? "");
  }
  updatePreview() {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    this.maybeSelectFirst();
    let selected = this._model?.selected ?? null;
    if (selected == null) return;
    let collectorHub = this._model?.controller.catalog.collectorHub ?? null;
    let widget = this.nftImageWidget?.widget;
    if (widget != null) {
      widget.productInfo = selected.renderableItem;
    }
    if (this.nftNameText != null) {
      this.nftNameText.text = collectorHub?.getProductName(selected.renderableItem) ?? "";
    }
    if (this.nftTypeText != null) {
      let localization = this._model?.controller.localization;
      let productType = collectorHub?.getProductType(selected.renderableItem) ?? "";
      this.nftTypeText.text = `${localization?.getLocalization("collectibles.item.type") ?? "collectibles.item.type"}: ${productType}`;
    }
    if (this.offerButton != null) {
      if (selected.unlockedAssetCount === 0) {
        this.offerButton.disable();
      } else {
        this.offerButton.enable();
      }
    }
  }
  updateState() {
    if (!this._isInitialized) return;
    let length = this._model?.items.length ?? 0;
    let t = InventoryCollectiblesView.STATE_CONTENT;
    if (this._model?.isListInitialized() ?? false) {
      if (length === 0) {
        t = InventoryCollectiblesView.STATE_EMPTY;
      }
    } else {
      t = InventoryCollectiblesView.STATE_INITIALIZING;
    }
    if (this._currentState !== t) {
      this._currentState = t;
      this.updateContainerVisibility();
    }
  }
  updateContainerVisibility() {
    if (this._model?.controller.currentCategoryId !== InventoryCategory.COLLECTIBLES || this._view == null) return;
    let loadingContainer = this._model.controller.view.loadingContainer;
    let emptyContainer = this._model.controller.view.emptyContainer;
    let childByName = this._view.findChildByName("grid_container");
    let childByName2 = this._view.findChildByName("options_container");
    let childByName3 = this._view.findChildByName("preview_container");
    switch (this._currentState) {
      case InventoryCollectiblesView.STATE_INITIALIZING:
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
      case InventoryCollectiblesView.STATE_EMPTY:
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
      case InventoryCollectiblesView.STATE_CONTENT:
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
  maybeSelectFirst() {
    if (this._model != null && this._model.selected == null && (this._grid?.currentPageItems.length ?? 0) > 0) {
      this._model.setSelected(this._grid?.currentPageItems[0] ?? null);
    }
  }
  getGroupKey(e) {
    return e.productCode;
  }
  init() {
    this._view = this._model?.controller.view.getView(InventoryCategory.COLLECTIBLES) ?? null;
    if (this._view == null) return;
    this._view.procedure = (...a) => this.windowEventProc(a[0], a[1]);
    this._view.visible = false;
    let childByName = this._view.findChildByName("item_grid");
    let childByName2 = this._view.findChildByName("item_grid_pages");
    this._grid = new CollectiblesGridView(this, childByName, childByName2);
    let childByName3 = this._view.findChildByName("filter");
    if (childByName3 != null) {
      childByName3.caption = "";
    }
    this.populateFilterOptions();
    this._isInitialized = true;
    this.updateState();
  }
  onImageUpdateTimerEvent = __name(() => {
    this.initListImages();
  }, "onImageUpdateTimerEvent");
  initListImages() {
    let currentPageItems = this._grid?.currentPageItems ?? [];
    for (let t of currentPageItems)
      if (!t.isInitialized) {
        t.initializeImage();
        break;
      }
  }
  populateFilterOptions() {
    let e = [];
    let localization = this._model?.controller.localization;
    e.push(localization?.getLocalization("inventory.filter.option.everything", "Everything") ?? "Everything");
    for (let r of InventoryCollectiblesView.FILTER_OPTIONS)
      switch (r) {
        case ProductCategoryEnum.FLOOR_ITEM:
          e.push(localization?.getLocalization("product.type.room") ?? "product.type.room");
          break;
        case ProductCategoryEnum.WALL_ITEM:
          e.push(localization?.getLocalization("product.type.wall") ?? "product.type.wall");
          break;
        case ProductCategoryEnum.CLOTHING:
          e.push(localization?.getLocalization("product.type.clothing") ?? "product.type.clothing");
          break;
        case ProductCategoryEnum.CHAT_STYLE:
          e.push(localization?.getLocalization("product.type.chatstyle") ?? "product.type.chatstyle");
          break;
        case ProductCategoryEnum.BADGE:
          e.push(localization?.getLocalization("product.type.badge") ?? "product.type.badge");
          break;
        case ProductCategoryEnum.AVATAR_EFFECT:
          e.push(localization?.getLocalization("product.type.effect") ?? "product.type.effect");
          break;
        case ProductCategoryEnum.PET:
          e.push(localization?.getLocalization("product.type.pets") ?? "product.type.pets");
          break;
      }
    if (this.filterOptions != null) {
      this.filterOptions.populate(e);
      this.filterOptions.selection = 0;
    }
  }
  windowEventProc(e, t) {
    if (!(e == null || t == null)) {
      if (e.type === WindowMouseEvent.CLICK)
        switch (t.name) {
          case "clear_filter_button":
            if (this.filterText != null) {
              this.filterText.caption = "";
            }
            t.visible = false;
            this.updateFilters();
            break;
          case "offertotrade_btn":
            if (this._model?.selected != null && this.offerAmountInput != null) {
              let r = Number.parseInt(this.offerAmountInput.caption, 10);
              if (!Number.isFinite(r)) {
                r = 1;
              }
              r = Math.min(Math.max(1, r), this._model.selected.unlockedAssetCount);
              this.offerAmountInput.caption = String(r);
              this._model.requestAddTrading(this._model.selected, r);
            }
            break;
        }
      else if (e.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
        let r = e;
        if (t.name === "filter") {
          let childByName = this._view?.findChildByName("clear_filter_button");
          if (childByName != null) {
            childByName.visible = t.caption.length > 0;
          }
          if (r.keyCode === 13) {
            this.updateFilters();
          }
        }
      }
      if (e.type === WindowEvent.WINDOW_EVENT_SELECTED && t.name === "filter.options") {
        this.updateFilters();
      }
    }
  }
  get nftImageWidget() {
    return this._view?.findChildByName("nft_image");
  }
  get nftNameText() {
    return this._view?.findChildByName("nft_name");
  }
  get nftTypeText() {
    return this._view?.findChildByName("nft_type");
  }
  get offerAmountInput() {
    return this._view?.findChildByName("offertotrade_cnt");
  }
  get offerButton() {
    return this._view?.findChildByName("offertotrade_btn");
  }
  get filterOptions() {
    return this._view?.findChildByName("filter.options");
  }
  get filterText() {
    return this._view?.findChildByName("filter");
  }
};
