var InventoryMainView = class InventoryMainView {
  static {
    __name(this, "InventoryMainView");
  }
  static COUNTER_MARGIN = 3;
  static DEFAULT_WINDOW_LOCATION = new FlashPoint(120, 150);
  _windowManager;
  _assetSource;
  _mainWindow = null;
  _categoryViewId = null;
  _categoryViewContainer = null;
  _subCategoryViewId = null;
  _subCategoryViewContainer = null;
  _controller;
  _toolbar = null;
  _furniCounter = null;
  _rentablesCounter = null;
  _badgesCounter = null;
  _petsCounter = null;
  _botsCounter = null;
  _collectiblesCounter = null;
  _viewsByName = new Map();
  _collectiblesTabItem = null;
  _collectiblesTabVisible = false;
  _collectiblesTabIndex = 0;
  constructor(controller, windowManager, assetSource) {
    this._controller = controller;
    this._assetSource = assetSource;
    this._windowManager = windowManager;
  }
  get isVisible() {
    return this._mainWindow?.visible ?? false;
  }
  get isActive() {
    return this._mainWindow?.getStateFlag(WindowState.WINDOW_STATE_ACTIVE) ?? false;
  }
  get emptyContainer() {
    return this._mainWindow?.findChildByName("empty_container");
  }
  get loadingContainer() {
    return this._mainWindow?.findChildByName("loading_container");
  }
  get mainContainer() {
    return this._mainWindow?.findChildByName("contentArea");
  }
  getCategoryViewId() {
    return this._categoryViewId;
  }
  getSubCategoryViewId() {
    return this._subCategoryViewId;
  }
  getView(viewName) {
    return this._viewsByName.get(viewName) ?? null;
  }
  dispose() {
    this._furniCounter = null;
    this._rentablesCounter = null;
    this._botsCounter = null;
    this._petsCounter = null;
    this._badgesCounter = null;
    this._collectiblesCounter = null;
    this._controller = null;
    this._categoryViewContainer = null;
    this._subCategoryViewContainer = null;
    this._viewsByName.clear();
    if (this._mainWindow != null) {
      this._mainWindow.dispose();
      this._mainWindow = null;
    }
    if (this._toolbar?.events != null) {
      this._toolbar.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
    }
    this._toolbar = null;
    this._windowManager = null;
    this._assetSource = null;
  }
  disableNonTradingTabs(disabled) {
    let tabs = this._mainWindow?.findChildByName("tabs");
    if (tabs != null)
      for (let i = 0; i < tabs.numTabItems; i++) {
        let tabItem = tabs.getTabItemAt(i);
        if (
          tabItem != null &&
          tabItem.name !== InventoryCategory.COLLECTIBLES &&
          tabItem.name !== InventoryCategory.FURNITURE
        ) {
          InventoryUtil.disableSection(tabItem, disabled);
        }
      }
  }
  showCollectiblesTab(collectiblesTabVisible) {
    if (this._mainWindow == null) {
      this._collectiblesTabVisible = collectiblesTabVisible;
      return;
    }
    let tabs = this._mainWindow.findChildByName("tabs");
    if (tabs == null || this._collectiblesTabItem == null) {
      this._collectiblesTabVisible = collectiblesTabVisible;
      return;
    }
    if (this._collectiblesTabVisible && !collectiblesTabVisible) {
      tabs.removeTabItem(this._collectiblesTabItem);
    } else {
      if (!this._collectiblesTabVisible && collectiblesTabVisible) {
        tabs.addTabItemAt(this._collectiblesTabItem, this._collectiblesTabIndex);
      }
    }
    this._collectiblesTabVisible = collectiblesTabVisible;
  }
  hideInventory() {
    this._controller?.closingInventoryView();
    let window = this.getWindow(false);
    if (window != null) {
      window.visible = false;
    }
  }
  showInventory() {
    let window = this.getWindow();
    if (window != null) {
      window.visible = true;
      this._controller?.inventoryViewOpened(
        this._subCategoryViewId != null && this._subCategoryViewId.length > 0
          ? this._subCategoryViewId
          : (this._categoryViewId ?? ""),
      );
    }
  }
  toggleCategoryView(categoryId, toggle = true, forceCategorySwitch = false) {
    if (categoryId === InventoryCategory.FURNI_BY_ROOM && !this._controller?.furniByRoomEnabled) return false;
    let window = this.getWindow();
    if (window == null) return false;
    if (window.visible) {
      if (this._categoryViewId === categoryId) {
        if (toggle)
          if (WindowToggle.isHiddenByOtherWindows(window)) window.activate();
          else {
            this.hideInventory();
            return false;
          }
      } else this.setViewToCategory(categoryId);
    } else {
      if (forceCategorySwitch && this._categoryViewId != null && this._categoryViewId !== categoryId) {
        this.setViewToCategory(categoryId);
      }
      window.visible = true;
      window.activate();
      if (categoryId !== this._categoryViewId || !(this._controller?.isInventoryCategoryInit(categoryId) ?? false)) {
        this.setViewToCategory(categoryId);
      }
      this._controller?.inventoryViewOpened(categoryId);
    }
    return true;
  }
  activate() {
    this.getWindow()?.activate();
  }
  toggleSubCategoryView(subCategoryId, toggle = true) {
    let window = this.getWindow();
    if (window != null) {
      if (window.visible) {
        if (this._subCategoryViewId === subCategoryId) {
          if (toggle) {
            window.visible = false;
          }
        } else {
          this.setSubViewToCategory(subCategoryId);
        }
      } else {
        window.visible = true;
        if (subCategoryId !== this._subCategoryViewId) {
          this.setSubViewToCategory(subCategoryId);
        }
      }
    }
  }
  updateSubCategoryView() {
    if (this._subCategoryViewId != null) {
      this.setSubViewToCategory(this._subCategoryViewId);
    }
  }
  setToolbar(toolbar) {
    if (this._toolbar?.events != null) {
      this._toolbar.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
    }
    this._toolbar = toolbar;
    this._toolbar.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
  }
  updateUnseenFurniCount(count) {
    if (this._mainWindow != null) {
      if (this._furniCounter == null) {
        this._furniCounter = this.createCounter(InventoryCategory.FURNITURE);
      }
      this.updateCounter(this._furniCounter, count);
    }
  }
  updateUnseenRentedFurniCount(count) {
    if (this._mainWindow != null) {
      if (this._rentablesCounter == null) {
        this._rentablesCounter = this.createCounter(InventoryCategory.RENTABLES);
      }
      this.updateCounter(this._rentablesCounter, count);
    }
  }
  updateUnseenPetsCount(count) {
    if (this._mainWindow != null) {
      if (this._petsCounter == null) {
        this._petsCounter = this.createCounter(InventoryCategory.PETS);
      }
      this.updateCounter(this._petsCounter, count);
      this._controller?.petsModel?.updateView();
    }
  }
  updateUnseenBadgeCount(count) {
    if (this._mainWindow != null) {
      if (this._badgesCounter == null) {
        this._badgesCounter = this.createCounter(InventoryCategory.BADGES);
      }
      this.updateCounter(this._badgesCounter, count);
      this._controller?.badgesModel?.updateView();
    }
  }
  updateUnseenBotCount(count) {
    if (this._mainWindow != null) {
      if (this._botsCounter == null) {
        this._botsCounter = this.createCounter(InventoryCategory.BOTS);
      }
      this.updateCounter(this._botsCounter, count);
      this._controller?.botsModel?.updateView();
    }
  }
  updateUnseenCollectiblesCount(count) {
    if (this._mainWindow != null) {
      if (this._collectiblesCounter == null) {
        this._collectiblesCounter = this.createCounter(InventoryCategory.COLLECTIBLES);
      }
      this.updateCounter(this._collectiblesCounter, count);
      this._controller?.collectiblesModel?.updateView();
    }
  }
  resizeToFitContents() {
    let mainWindow = this._mainWindow;
    let subContentArea = mainWindow?.findChildByName("subContentArea");
    if (!(mainWindow == null || subContentArea == null)) {
      if (subContentArea.visible) {
        subContentArea.height = InventoryUtil.getLowestPoint(subContentArea);
      } else {
        subContentArea.height = 0;
      }
      mainWindow.resizeToFitContent();
    }
  }
  onHabboToolbarEvent = __name((...args) => {
    let toolbarEvent = args[0];
    if (
      toolbarEvent?.iconId === HabboToolbarIconEnum.INVENTORY &&
      toolbarEvent.type === HabboToolbarEvent.TOOLBAR_CLICK
    )
      switch (this._categoryViewId) {
        case InventoryCategory.PETS:
          this.toggleCategoryView(InventoryCategory.PETS);
          break;
        case InventoryCategory.FURNITURE:
          this.toggleCategoryView(InventoryCategory.FURNITURE);
          break;
        case InventoryCategory.FURNI_BY_ROOM:
          this.toggleCategoryView(InventoryCategory.FURNI_BY_ROOM);
          break;
        case InventoryCategory.RENTABLES:
          this.toggleCategoryView(InventoryCategory.RENTABLES);
          break;
        case InventoryCategory.BADGES:
          this.toggleCategoryView(InventoryCategory.BADGES);
          break;
        case InventoryCategory.BOTS:
          this.toggleCategoryView(InventoryCategory.BOTS);
          break;
        case InventoryCategory.COLLECTIBLES:
          this.toggleCategoryView(InventoryCategory.FURNITURE);
          break;
        default:
          this._controller?.toggleInventoryPage(InventoryCategory.FURNITURE);
          break;
      }
  }, "onHabboToolbarEvent");
  getWindow(create = true) {
    if (this._mainWindow == null && create) {
      let content = this._assetSource?.getAssetByName("inventory_xml")?.content;
      this._viewsByName.clear();
      if (content != null) {
        this._mainWindow = this._windowManager?.buildFromXML(content);
      }
      if (this._mainWindow != null) {
        this._mainWindow.position = InventoryMainView.DEFAULT_WINDOW_LOCATION.clone();
        this._mainWindow.visible = false;
        this._mainWindow.procedure = (...args) => this.windowEventProc(args[0], args[1]);
        this._mainWindow.setParamFlag(
          WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET,
          this._controller?.getBoolean("inventory.allow.scaling") ?? false,
        );
        this.extractWindow(InventoryCategory.FURNITURE);
        if (this._controller?.furniByRoomEnabled) {
          this.extractWindow(InventoryCategory.FURNI_BY_ROOM);
        }
        this.extractWindow(InventoryCategory.COLLECTIBLES);
        this.extractWindow(InventoryCategory.PETS);
        this.extractWindow(InventoryCategory.BOTS);
        this.extractWindow(InventoryCategory.BADGES);
        let tabs = this._mainWindow.findChildByName("tabs");
        if (tabs != null) {
          let tabItems = [];
          for (; tabs.numTabItems > 0;) {
            let tabItem = tabs.getTabItemAt(0);
            if (tabItem == null) break;
            tabItems.push(tabItem);
            tabs.removeTabItem(tabItem);
          }
          for (let tabItem of tabItems)
            switch (tabItem.name) {
              case InventoryCategory.COLLECTIBLES:
                if (this._controller?.web3tradeEnabled) {
                  this._collectiblesTabItem = tabItem;
                  this._collectiblesTabIndex = tabs.numTabItems;
                  if (this._collectiblesTabVisible) {
                    tabs.addTabItem(tabItem);
                  }
                }
                break;
              case InventoryCategory.FURNI_BY_ROOM: {
                if (!this._controller?.furniByRoomEnabled) break;
                let localization =
                  this._controller?.localization?.getLocalization("inventory.furnibyroom.title", "By Room") ??
                  "By Room";
                tabItem.caption = localization;
                let byRoomTabCaption = tabItem.findChildByName("furni_by_room_tab_caption");
                if (byRoomTabCaption != null) {
                  byRoomTabCaption.caption = localization;
                }
                tabs.addTabItem(tabItem);
                break;
              }
              case InventoryCategory.BOTS:
                if (this._controller?.getBoolean("inventory.bots.enabled")) {
                  tabs.addTabItem(tabItem);
                }
                break;
              case InventoryCategory.RENTABLES:
                if (
                  !(this._controller?.mergeRentFurni ?? false) &&
                  (this._controller?.getBoolean("duckets.enabled") ?? false)
                ) {
                  tabs.addTabItem(tabItem);
                }
                break;
              default:
                tabs.addTabItem(tabItem);
                break;
            }
        }
        this._controller?.preparingInventoryView();
      }
      this._controller?.updateUnseenItemCounts();
    }
    if (this._mainWindow != null) {
      if (this._mainWindow.y < 0) {
        this._mainWindow.y = 0;
      }
      if (this._mainWindow.x < 0) {
        this._mainWindow.x = 0;
      }
    }
    return this._mainWindow;
  }
  windowEventProc(windowEvent, windowModel) {
    if (!(windowEvent == null || windowModel == null))
      if (windowEvent.type === WindowEvent.WINDOW_EVENT_SELECTED) {
        let name = windowModel.selector?.getSelected()?.name;
        if (name != null && name !== this._categoryViewId) {
          this.resetUnseenCounters(this._categoryViewId);
          this._controller?.toggleInventoryPage(name);
        }
      } else if (windowEvent.type === WindowMouseEvent.CLICK) {
        if (windowModel.name === "header_button_close") {
          this.hideInventory();
        }
        if (windowModel.name === "open_catalog_btn") {
          this._controller?.catalog.openCatalog();
        }
      } else {
        if (
          windowEvent.type === WindowMouseEvent.DOUBLE_CLICK &&
          windowModel.name === "titlebar" &&
          this._mainWindow != null
        ) {
          this._mainWindow.height = this._mainWindow.limits.minHeight;
        }
      }
  }
  extractWindow(categoryId) {
    let mainContainer = this.mainContainer;
    let categoryView = mainContainer?.getChildByName(categoryId);
    if (mainContainer != null && categoryView != null) {
      this._viewsByName.set(categoryId, mainContainer.removeChild(categoryView));
    }
  }
  resetUnseenCounters(categoryId) {
    switch (categoryId) {
      case InventoryCategory.FURNITURE:
      case InventoryCategory.RENTABLES:
        this._controller?.furniModel?.resetUnseenItems();
        break;
      case InventoryCategory.PETS:
        this._controller?.petsModel?.resetUnseenItems();
        break;
      case InventoryCategory.BADGES:
        this._controller?.badgesModel?.resetUnseenItems();
        break;
      case InventoryCategory.COLLECTIBLES:
        this._controller?.collectiblesModel?.resetUnseenItems();
        break;
      case InventoryCategory.BOTS:
        this._controller?.botsModel?.resetUnseenItems();
        break;
    }
  }
  setViewToCategory(categoryViewId) {
    if (categoryViewId.length === 0) return;
    if (this.emptyContainer != null) {
      this.emptyContainer.visible = false;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = false;
    }
    this._controller?.checkCategoryInitilization(categoryViewId);
    let mainContainer = this.mainContainer;
    if (mainContainer == null) return;
    if (this._categoryViewContainer != null) {
      mainContainer.removeChild(this._categoryViewContainer);
    }
    mainContainer.invalidate();
    let categoryWindowContainer = this._controller?.getCategoryWindowContainer(categoryViewId) ?? null;
    if (categoryWindowContainer == null) return;
    categoryWindowContainer.visible = true;
    mainContainer.addChild(categoryWindowContainer);
    categoryWindowContainer.height = mainContainer.height;
    this._controller?.updateView(categoryViewId);
    this._categoryViewContainer = categoryWindowContainer;
    this._categoryViewId = categoryViewId;
    let tabs = this._mainWindow?.findChildByName("tabs");
    let selectableByName = tabs?.selector?.getSelectableByName(categoryViewId);
    if (tabs?.selector != null && selectableByName != null) {
      tabs.selector.setSelected(selectableByName);
    }
    this.emptyFurnimaticSlots();
  }
  emptyFurnimaticSlots() {
    let recycler = this._controller?.catalog.getRecycler();
    if (recycler != null)
      for (let i = 0; i < recycler.numberOfSlots; i++)
        if (recycler.getSlotContent(i) != null) {
          recycler.releaseSlot(i);
        }
  }
  enableScaling() {
    if (this._mainWindow != null) {
      this._mainWindow.height = this._mainWindow.limits.minHeight;
      this._mainWindow.setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET, true);
      this._mainWindow
        .findChildByName("top_content")
        ?.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, true);
    }
  }
  disableScaling() {
    if (this._mainWindow != null) {
      this._mainWindow.height = this._mainWindow.limits.minHeight;
      this._mainWindow.setParamFlag(WindowParam.WINDOW_PARAM_MOUSE_SCALING_TARGET, false);
      this._mainWindow
        .findChildByName("top_content")
        ?.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, false);
    }
  }
  setSubViewToCategory(subCategoryViewId) {
    if (subCategoryViewId.length === 0 || this._mainWindow == null) return;
    this._controller?.checkCategoryInitilization(subCategoryViewId);
    let subContentArea = this._mainWindow.findChildByName("subContentArea");
    if (subContentArea == null) return;
    for (; subContentArea.numChildren > 0;) subContentArea.removeChildAt(0);
    let categorySubWindowContainer = this._controller?.getCategorySubWindowContainer(subCategoryViewId) ?? null;
    if (categorySubWindowContainer != null) {
      this.disableScaling();
      subContentArea.visible = true;
      categorySubWindowContainer.visible = true;
      subContentArea.addChild(categorySubWindowContainer);
    } else {
      this.enableScaling();
      subContentArea.visible = false;
    }
    let topContent = this._mainWindow.findChildByName("top_content");
    if (topContent != null) {
      subContentArea.y = topContent.rectangle.bottom + 5;
    }
    this.resizeToFitContents();
    if (this._mainWindow.parent != null) {
      if (this._mainWindow.x + this._mainWindow.width > this._mainWindow.parent.width) {
        this._mainWindow.x = this._mainWindow.parent.width - this._mainWindow.width;
      }
      if (this._mainWindow.y + this._mainWindow.height > this._mainWindow.parent.height) {
        this._mainWindow.y = (this._mainWindow.parent.height - this._mainWindow.height) * 0.5;
      }
      if (this._mainWindow.y < 0) {
        this._mainWindow.y = 0;
      }
    }
    this._subCategoryViewContainer = categorySubWindowContainer;
    this._subCategoryViewId = subCategoryViewId;
  }
  createCounter(categoryId) {
    let unseenItemCounter = this._windowManager?.createUnseenItemCounter() ?? null;
    let categoryTab = this._mainWindow?.findChildByName(categoryId);
    if (unseenItemCounter != null && categoryTab != null) {
      categoryTab.addChild(unseenItemCounter);
      unseenItemCounter.x = categoryTab.width - unseenItemCounter.width - InventoryMainView.COUNTER_MARGIN;
      unseenItemCounter.y = InventoryMainView.COUNTER_MARGIN;
    }
    return unseenItemCounter;
  }
  updateCounter(counter, count) {
    if (counter == null || this._mainWindow == null) return;
    let countText = counter.findChildByName("count");
    if (countText != null) {
      countText.caption = String(count);
    }
    counter.visible = count > 0;
    let categoryId = "";
    switch (counter) {
      case this._botsCounter:
        categoryId = InventoryCategory.BOTS;
        break;
      case this._collectiblesCounter:
        categoryId = InventoryCategory.COLLECTIBLES;
        break;
      case this._petsCounter:
        categoryId = InventoryCategory.PETS;
        break;
      case this._badgesCounter:
        categoryId = InventoryCategory.BADGES;
        break;
      case this._furniCounter:
        categoryId = InventoryCategory.FURNITURE;
        break;
      case this._rentablesCounter:
        categoryId = InventoryCategory.RENTABLES;
        break;
    }
    let categoryTab = this._mainWindow.findChildByName(categoryId);
    let title = categoryTab?.getChildByTag("TITLE");
    if (categoryTab != null && title != null) {
      if (counter.visible) {
        title.margins.right = counter.width + 2 * InventoryMainView.COUNTER_MARGIN;
      } else {
        title.margins.right = title.margins.left;
      }
      categoryTab.width = title.width;
      counter.x = categoryTab.width - counter.width - InventoryMainView.COUNTER_MARGIN;
    }
  }
};
