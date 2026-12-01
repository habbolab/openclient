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
  constructor(e, t, r) {
    this._controller = e;
    this._assetSource = r;
    this._windowManager = t;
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
  getView(e) {
    return this._viewsByName.get(e) ?? null;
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
  disableNonTradingTabs(e) {
    let t = this._mainWindow?.findChildByName("tabs");
    if (t != null)
      for (let r = 0; r < t.numTabItems; r++) {
        let a = t.getTabItemAt(r);
        if (a != null && a.name !== InventoryCategory.COLLECTIBLES && a.name !== InventoryCategory.FURNITURE) {
          InventoryUtil.disableSection(a, e);
        }
      }
  }
  showCollectiblesTab(e) {
    if (this._mainWindow == null) {
      this._collectiblesTabVisible = e;
      return;
    }
    let t = this._mainWindow.findChildByName("tabs");
    if (t == null || this._collectiblesTabItem == null) {
      this._collectiblesTabVisible = e;
      return;
    }
    if (this._collectiblesTabVisible && !e) {
      t.removeTabItem(this._collectiblesTabItem);
    } else {
      if (!this._collectiblesTabVisible && e) {
        t.addTabItemAt(this._collectiblesTabItem, this._collectiblesTabIndex);
      }
    }
    this._collectiblesTabVisible = e;
  }
  hideInventory() {
    this._controller?.closingInventoryView();
    let e = this.getWindow(false);
    if (e != null) {
      e.visible = false;
    }
  }
  showInventory() {
    let e = this.getWindow();
    if (e != null) {
      e.visible = true;
      this._controller?.inventoryViewOpened(
        this._subCategoryViewId != null && this._subCategoryViewId.length > 0
          ? this._subCategoryViewId
          : (this._categoryViewId ?? ""),
      );
    }
  }
  toggleCategoryView(e, t = true, r = false) {
    if (e === InventoryCategory.FURNI_BY_ROOM && !this._controller?.furniByRoomEnabled) return false;
    let a = this.getWindow();
    if (a == null) return false;
    if (a.visible) {
      if (this._categoryViewId === e) {
        if (t)
          if (WindowToggle.isHiddenByOtherWindows(a)) a.activate();
          else {
            this.hideInventory();
            return false;
          }
      } else this.setViewToCategory(e);
    } else {
      if (r && this._categoryViewId != null && this._categoryViewId !== e) {
        this.setViewToCategory(e);
      }
      a.visible = true;
      a.activate();
      if (e !== this._categoryViewId || !(this._controller?.isInventoryCategoryInit(e) ?? false)) {
        this.setViewToCategory(e);
      }
      this._controller?.inventoryViewOpened(e);
    }
    return true;
  }
  activate() {
    this.getWindow()?.activate();
  }
  toggleSubCategoryView(e, t = true) {
    let r = this.getWindow();
    if (r != null) {
      if (r.visible) {
        if (this._subCategoryViewId === e) {
          if (t) {
            r.visible = false;
          }
        } else {
          this.setSubViewToCategory(e);
        }
      } else {
        r.visible = true;
        if (e !== this._subCategoryViewId) {
          this.setSubViewToCategory(e);
        }
      }
    }
  }
  updateSubCategoryView() {
    if (this._subCategoryViewId != null) {
      this.setSubViewToCategory(this._subCategoryViewId);
    }
  }
  setToolbar(e) {
    if (this._toolbar?.events != null) {
      this._toolbar.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
    }
    this._toolbar = e;
    this._toolbar.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
  }
  updateUnseenFurniCount(e) {
    if (this._mainWindow != null) {
      if (this._furniCounter == null) {
        this._furniCounter = this.createCounter(InventoryCategory.FURNITURE);
      }
      this.updateCounter(this._furniCounter, e);
    }
  }
  updateUnseenRentedFurniCount(e) {
    if (this._mainWindow != null) {
      if (this._rentablesCounter == null) {
        this._rentablesCounter = this.createCounter(InventoryCategory.RENTABLES);
      }
      this.updateCounter(this._rentablesCounter, e);
    }
  }
  updateUnseenPetsCount(e) {
    if (this._mainWindow != null) {
      if (this._petsCounter == null) {
        this._petsCounter = this.createCounter(InventoryCategory.PETS);
      }
      this.updateCounter(this._petsCounter, e);
      this._controller?.petsModel?.updateView();
    }
  }
  updateUnseenBadgeCount(e) {
    if (this._mainWindow != null) {
      if (this._badgesCounter == null) {
        this._badgesCounter = this.createCounter(InventoryCategory.BADGES);
      }
      this.updateCounter(this._badgesCounter, e);
      this._controller?.badgesModel?.updateView();
    }
  }
  updateUnseenBotCount(e) {
    if (this._mainWindow != null) {
      if (this._botsCounter == null) {
        this._botsCounter = this.createCounter(InventoryCategory.BOTS);
      }
      this.updateCounter(this._botsCounter, e);
      this._controller?.botsModel?.updateView();
    }
  }
  updateUnseenCollectiblesCount(e) {
    if (this._mainWindow != null) {
      if (this._collectiblesCounter == null) {
        this._collectiblesCounter = this.createCounter(InventoryCategory.COLLECTIBLES);
      }
      this.updateCounter(this._collectiblesCounter, e);
      this._controller?.collectiblesModel?.updateView();
    }
  }
  resizeToFitContents() {
    let e = this._mainWindow;
    let t = e?.findChildByName("subContentArea");
    if (!(e == null || t == null)) {
      if (t.visible) {
        t.height = InventoryUtil.getLowestPoint(t);
      } else {
        t.height = 0;
      }
      e.resizeToFitContent();
    }
  }
  onHabboToolbarEvent = __name((...e) => {
    let t = e[0];
    if (t?.iconId === HabboToolbarIconEnum.INVENTORY && t.type === HabboToolbarEvent.TOOLBAR_CLICK)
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
  getWindow(e = true) {
    if (this._mainWindow == null && e) {
      let a = this._assetSource?.getAssetByName("inventory_xml")?.content;
      this._viewsByName.clear();
      if (a != null) {
        this._mainWindow = this._windowManager?.buildFromXML(a);
      }
      if (this._mainWindow != null) {
        this._mainWindow.position = InventoryMainView.DEFAULT_WINDOW_LOCATION.clone();
        this._mainWindow.visible = false;
        this._mainWindow.procedure = (...o) => this.windowEventProc(o[0], o[1]);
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
        let s = this._mainWindow.findChildByName("tabs");
        if (s != null) {
          let o = [];
          for (; s.numTabItems > 0;) {
            let d = s.getTabItemAt(0);
            if (d == null) break;
            o.push(d);
            s.removeTabItem(d);
          }
          for (let d of o)
            switch (d.name) {
              case InventoryCategory.COLLECTIBLES:
                if (this._controller?.web3tradeEnabled) {
                  this._collectiblesTabItem = d;
                  this._collectiblesTabIndex = s.numTabItems;
                  if (this._collectiblesTabVisible) {
                    s.addTabItem(d);
                  }
                }
                break;
              case InventoryCategory.FURNI_BY_ROOM: {
                if (!this._controller?.furniByRoomEnabled) break;
                let c =
                  this._controller?.localization?.getLocalization("inventory.furnibyroom.title", "By Room") ??
                  "By Room";
                d.caption = c;
                let f = d.findChildByName("furni_by_room_tab_caption");
                if (f != null) {
                  f.caption = c;
                }
                s.addTabItem(d);
                break;
              }
              case InventoryCategory.BOTS:
                if (this._controller?.getBoolean("inventory.bots.enabled")) {
                  s.addTabItem(d);
                }
                break;
              case InventoryCategory.RENTABLES:
                if (
                  !(this._controller?.mergeRentFurni ?? false) &&
                  (this._controller?.getBoolean("duckets.enabled") ?? false)
                ) {
                  s.addTabItem(d);
                }
                break;
              default:
                s.addTabItem(d);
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
  windowEventProc(e, t) {
    if (!(e == null || t == null))
      if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
        let s = t.selector?.getSelected()?.name;
        if (s != null && s !== this._categoryViewId) {
          this.resetUnseenCounters(this._categoryViewId);
          this._controller?.toggleInventoryPage(s);
        }
      } else if (e.type === WindowMouseEvent.CLICK) {
        if (t.name === "header_button_close") {
          this.hideInventory();
        }
        if (t.name === "open_catalog_btn") {
          this._controller?.catalog.openCatalog();
        }
      } else {
        if (e.type === WindowMouseEvent.DOUBLE_CLICK && t.name === "titlebar" && this._mainWindow != null) {
          this._mainWindow.height = this._mainWindow.limits.minHeight;
        }
      }
  }
  extractWindow(e) {
    let t = this.mainContainer;
    let r = t?.getChildByName(e);
    if (t != null && r != null) {
      this._viewsByName.set(e, t.removeChild(r));
    }
  }
  resetUnseenCounters(e) {
    switch (e) {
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
  setViewToCategory(e) {
    if (e.length === 0) return;
    if (this.emptyContainer != null) {
      this.emptyContainer.visible = false;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = false;
    }
    this._controller?.checkCategoryInitilization(e);
    let t = this.mainContainer;
    if (t == null) return;
    if (this._categoryViewContainer != null) {
      t.removeChild(this._categoryViewContainer);
    }
    t.invalidate();
    let r = this._controller?.getCategoryWindowContainer(e) ?? null;
    if (r == null) return;
    r.visible = true;
    t.addChild(r);
    r.height = t.height;
    this._controller?.updateView(e);
    this._categoryViewContainer = r;
    this._categoryViewId = e;
    let a = this._mainWindow?.findChildByName("tabs");
    let s = a?.selector?.getSelectableByName(e);
    if (a?.selector != null && s != null) {
      a.selector.setSelected(s);
    }
    this.emptyFurnimaticSlots();
  }
  emptyFurnimaticSlots() {
    let e = this._controller?.catalog.getRecycler();
    if (e != null)
      for (let t = 0; t < e.numberOfSlots; t++)
        if (e.getSlotContent(t) != null) {
          e.releaseSlot(t);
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
  setSubViewToCategory(e) {
    if (e.length === 0 || this._mainWindow == null) return;
    this._controller?.checkCategoryInitilization(e);
    let t = this._mainWindow.findChildByName("subContentArea");
    if (t == null) return;
    for (; t.numChildren > 0;) t.removeChildAt(0);
    let r = this._controller?.getCategorySubWindowContainer(e) ?? null;
    if (r != null) {
      this.disableScaling();
      t.visible = true;
      r.visible = true;
      t.addChild(r);
    } else {
      this.enableScaling();
      t.visible = false;
    }
    let a = this._mainWindow.findChildByName("top_content");
    if (a != null) {
      t.y = a.rectangle.bottom + 5;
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
    this._subCategoryViewContainer = r;
    this._subCategoryViewId = e;
  }
  createCounter(e) {
    let t = this._windowManager?.createUnseenItemCounter() ?? null;
    let r = this._mainWindow?.findChildByName(e);
    if (t != null && r != null) {
      r.addChild(t);
      t.x = r.width - t.width - InventoryMainView.COUNTER_MARGIN;
      t.y = InventoryMainView.COUNTER_MARGIN;
    }
    return t;
  }
  updateCounter(e, t) {
    if (e == null || this._mainWindow == null) return;
    let r = e.findChildByName("count");
    if (r != null) {
      r.caption = String(t);
    }
    e.visible = t > 0;
    let a = "";
    switch (e) {
      case this._botsCounter:
        a = InventoryCategory.BOTS;
        break;
      case this._collectiblesCounter:
        a = InventoryCategory.COLLECTIBLES;
        break;
      case this._petsCounter:
        a = InventoryCategory.PETS;
        break;
      case this._badgesCounter:
        a = InventoryCategory.BADGES;
        break;
      case this._furniCounter:
        a = InventoryCategory.FURNITURE;
        break;
      case this._rentablesCounter:
        a = InventoryCategory.RENTABLES;
        break;
    }
    let s = this._mainWindow.findChildByName(a);
    let o = s?.getChildByTag("TITLE");
    if (s != null && o != null) {
      if (e.visible) {
        o.margins.right = e.width + 2 * InventoryMainView.COUNTER_MARGIN;
      } else {
        o.margins.right = o.margins.left;
      }
      s.width = o.width;
      e.x = s.width - e.width - InventoryMainView.COUNTER_MARGIN;
    }
  }
};
