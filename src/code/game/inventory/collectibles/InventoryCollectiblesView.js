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
  initCollectibles(addedItems, removedItems) {
    for (let item of addedItems) {
      let groupKey = this.getGroupKey(item);
      let groupedItem = this._groupedItems.get(groupKey) ?? null;
      if (groupedItem != null) {
        groupedItem.addAssetId(item.assetId);
      } else {
        this._groupedItems.set(groupKey, new CollectibleGroupedItem(item, [item.assetId], this._model));
      }
    }
    for (let item of removedItems) {
      let groupKey = this.getGroupKey(item);
      let groupedItem = this._groupedItems.get(groupKey) ?? null;
      if (!(groupedItem == null || !groupedItem.removeAssetId(item.assetId))) {
        if (groupedItem.amount === 0) {
          groupedItem.dispose();
          this._groupedItems.delete(groupKey);
        }
      }
    }
    this._grid?.setItems(Array.from(this._groupedItems.values()));
    this.updateState();
    this.updatePreview();
  }
  unlockAll() {
    for (let groupedItem of this._groupedItems.values()) groupedItem.unlockAll();
  }
  findGroupedItem(tradeNftItem, requireAsset = true) {
    let groupedItem = this._groupedItems.get(this.getGroupKey(tradeNftItem)) ?? null;
    return groupedItem == null
      ? null
      : !requireAsset || groupedItem.hasAsset(tradeNftItem.assetId)
        ? groupedItem
        : null;
  }
  updateFilters() {
    if (!this._isInitialized || this._view == null || this._view.disposed) return;
    let selection = this.filterOptions?.selection ?? 0;
    let typeFilter = selection <= 0 ? -1 : (InventoryCollectiblesView.FILTER_OPTIONS[selection - 1] ?? -1);
    this._grid?.setFilter(typeFilter, this.filterText?.caption ?? "");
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
    let state = InventoryCollectiblesView.STATE_CONTENT;
    if (this._model?.isListInitialized() ?? false) {
      if (length === 0) {
        state = InventoryCollectiblesView.STATE_EMPTY;
      }
    } else {
      state = InventoryCollectiblesView.STATE_INITIALIZING;
    }
    if (this._currentState !== state) {
      this._currentState = state;
      this.updateContainerVisibility();
    }
  }
  updateContainerVisibility() {
    if (this._model?.controller.currentCategoryId !== InventoryCategory.COLLECTIBLES || this._view == null) return;
    let loadingContainer = this._model.controller.view.loadingContainer;
    let emptyContainer = this._model.controller.view.emptyContainer;
    let gridContainer = this._view.findChildByName("grid_container");
    let optionsContainer = this._view.findChildByName("options_container");
    let previewContainer = this._view.findChildByName("preview_container");
    switch (this._currentState) {
      case InventoryCollectiblesView.STATE_INITIALIZING:
        if (loadingContainer != null) {
          loadingContainer.visible = true;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (gridContainer != null) {
          gridContainer.visible = false;
        }
        if (optionsContainer != null) {
          optionsContainer.visible = false;
        }
        if (previewContainer != null) {
          previewContainer.visible = false;
        }
        break;
      case InventoryCollectiblesView.STATE_EMPTY:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = true;
        }
        if (gridContainer != null) {
          gridContainer.visible = false;
        }
        if (optionsContainer != null) {
          optionsContainer.visible = false;
        }
        if (previewContainer != null) {
          previewContainer.visible = false;
        }
        break;
      case InventoryCollectiblesView.STATE_CONTENT:
        if (loadingContainer != null) {
          loadingContainer.visible = false;
        }
        if (emptyContainer != null) {
          emptyContainer.visible = false;
        }
        if (gridContainer != null) {
          gridContainer.visible = true;
        }
        if (optionsContainer != null) {
          optionsContainer.visible = true;
        }
        if (previewContainer != null) {
          previewContainer.visible = true;
        }
        break;
    }
  }
  maybeSelectFirst() {
    if (this._model != null && this._model.selected == null && (this._grid?.currentPageItems.length ?? 0) > 0) {
      this._model.setSelected(this._grid?.currentPageItems[0] ?? null);
    }
  }
  getGroupKey(tradeNftItem) {
    return tradeNftItem.productCode;
  }
  init() {
    this._view = this._model?.controller.view.getView(InventoryCategory.COLLECTIBLES) ?? null;
    if (this._view == null) return;
    this._view.procedure = (...args) => this.windowEventProc(args[0], args[1]);
    this._view.visible = false;
    let itemGrid = this._view.findChildByName("item_grid");
    let itemGridPages = this._view.findChildByName("item_grid_pages");
    this._grid = new CollectiblesGridView(this, itemGrid, itemGridPages);
    let filter = this._view.findChildByName("filter");
    if (filter != null) {
      filter.caption = "";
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
    for (let item of currentPageItems)
      if (!item.isInitialized) {
        item.initializeImage();
        break;
      }
  }
  populateFilterOptions() {
    let options = [];
    let localization = this._model?.controller.localization;
    options.push(localization?.getLocalization("inventory.filter.option.everything", "Everything") ?? "Everything");
    for (let filterOption of InventoryCollectiblesView.FILTER_OPTIONS)
      switch (filterOption) {
        case ProductCategoryEnum.FLOOR_ITEM:
          options.push(localization?.getLocalization("product.type.room") ?? "product.type.room");
          break;
        case ProductCategoryEnum.WALL_ITEM:
          options.push(localization?.getLocalization("product.type.wall") ?? "product.type.wall");
          break;
        case ProductCategoryEnum.CLOTHING:
          options.push(localization?.getLocalization("product.type.clothing") ?? "product.type.clothing");
          break;
        case ProductCategoryEnum.CHAT_STYLE:
          options.push(localization?.getLocalization("product.type.chatstyle") ?? "product.type.chatstyle");
          break;
        case ProductCategoryEnum.BADGE:
          options.push(localization?.getLocalization("product.type.badge") ?? "product.type.badge");
          break;
        case ProductCategoryEnum.AVATAR_EFFECT:
          options.push(localization?.getLocalization("product.type.effect") ?? "product.type.effect");
          break;
        case ProductCategoryEnum.PET:
          options.push(localization?.getLocalization("product.type.pets") ?? "product.type.pets");
          break;
      }
    if (this.filterOptions != null) {
      this.filterOptions.populate(options);
      this.filterOptions.selection = 0;
    }
  }
  windowEventProc(windowEvent, window) {
    if (!(windowEvent == null || window == null)) {
      if (windowEvent.type === WindowMouseEvent.CLICK)
        switch (window.name) {
          case "clear_filter_button":
            if (this.filterText != null) {
              this.filterText.caption = "";
            }
            window.visible = false;
            this.updateFilters();
            break;
          case "offertotrade_btn":
            if (this._model?.selected != null && this.offerAmountInput != null) {
              let amount = Number.parseInt(this.offerAmountInput.caption, 10);
              if (!Number.isFinite(amount)) {
                amount = 1;
              }
              amount = Math.min(Math.max(1, amount), this._model.selected.unlockedAssetCount);
              this.offerAmountInput.caption = String(amount);
              this._model.requestAddTrading(this._model.selected, amount);
            }
            break;
        }
      else if (windowEvent.type === WindowKeyboardEvent.WINDOW_EVENT_KEY_UP) {
        let keyboardEvent = windowEvent;
        if (window.name === "filter") {
          let clearFilterButton = this._view?.findChildByName("clear_filter_button");
          if (clearFilterButton != null) {
            clearFilterButton.visible = window.caption.length > 0;
          }
          if (keyboardEvent.keyCode === 13) {
            this.updateFilters();
          }
        }
      }
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_SELECTED && window.name === "filter.options") {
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
