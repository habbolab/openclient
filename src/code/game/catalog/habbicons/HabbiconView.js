var HabbiconView = class HabbiconView {
  constructor(e, t) {
    this._controller = e;
    this._windowManager = t;
    this._window = this._windowManager.buildFromXML(
      this._controller.assets.getAssetByName("habbicon_view_xml").content,
      HabbiconView.DESKTOP_WINDOW_LAYER,
    );
    this._window.center();
    this.extractTemplates();
    this.createChildViews();
    this.addEventListeners();
    this._controller.registerUpdateReceiver(this, 1);
    this.refreshWholeAlbum(false);
  }
  static {
    __name(this, "HabbiconView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  _window;
  _headerView;
  _tabView;
  _setRailView;
  _setPageView;
  _collectionTrayView;
  _popupController;
  _tileTemplate;
  _emptyTileTemplate;
  _trayGroupTemplate;
  _trayTileTemplate;
  _albumModel = null;
  _activeTabMode = HabbiconTabMode.ALL_SETS;
  _selectedSet = null;
  _activeTile = null;
  _initialTabSelected = false;
  _disposed = false;
  extractTemplates() {
    this._tileTemplate = this.setGrid.getGridItemByName("tile_template");
    this.setGrid.removeGridItem(this._tileTemplate);
    this._emptyTileTemplate = this.setGrid.getGridItemByName("empty_tile_template");
    this.setGrid.removeGridItem(this._emptyTileTemplate);
    this._trayGroupTemplate = this.trayGroupList.getListItemByName("tray_group_template");
    this._trayTileTemplate = this._trayGroupTemplate
      .findChildByName("tray_group_grid")
      .getGridItemByName("tray_tile_template");
  }
  createChildViews() {
    this._headerView = new HabbiconAlbumHeaderView(this._controller, this.albumHeader);
    this._tabView = new HabbiconTabView(this._window, (e) => this.onTabChanged(e));
    this._setRailView = new HabbiconSetRailView(this.allSetsContainer, (e) => this.onSetSelected(e));
    this._setPageView = new HabbiconSetPageView(
      this._controller,
      this.setPageContainer,
      this._tileTemplate,
      this._emptyTileTemplate,
      (e) => this.onTileClicked(e),
    );
    this._collectionTrayView = new HabbiconCollectionTrayView(
      this._controller,
      this.trayContainer,
      this._trayGroupTemplate,
      this._trayTileTemplate,
      (e) => this.onTileClicked(e),
    );
    this._popupController = new HabbiconPopupController(
      this._window,
      (e, t) => this.onPopupActionClicked(e, t),
      (e) => this.handlePopupBuyClicked(e),
      () => this.onPopupHidden(),
      (e) => this.isPointInsideAnyTile(e),
      this._controller.configuration,
      this._controller.localizationManager,
    );
  }
  addEventListeners() {
    this.headerButtonClose.addEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    this._controller.addEventListener(HabbiconControllerEvent.HABBICON_STATUS_CHANGED, this.onControllerDataUpdated);
    this._controller.addEventListener(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, this.onControllerDataUpdated);
    this._controller.addEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this.onControllerDataUpdated);
  }
  removeEventListeners() {
    if (this._window != null) {
      this.headerButtonClose.removeEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    }
    if (this._controller != null) {
      this._controller.removeEventListener(
        HabbiconControllerEvent.HABBICON_STATUS_CHANGED,
        this.onControllerDataUpdated,
      );
      this._controller.removeEventListener(
        HabbiconControllerEvent.OWNED_HABBICONS_UPDATED,
        this.onControllerDataUpdated,
      );
      this._controller.removeEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this.onControllerDataUpdated);
    }
  }
  onControllerDataUpdated = __name((e) => {
    if (e.habbiconId > 0) {
      this.refreshChangedHabbicon(e.habbiconId, e.collectionId, this.shouldAnimateProgress());
      return;
    }
    if (
      e.type === HabbiconControllerEvent.OWNED_HABBICONS_UPDATED ||
      e.type === HabbiconControllerEvent.SHOP_DATA_UPDATED
    ) {
      if (this._albumModel == null || this._albumModel.sets.length === 0) {
        this.refreshWholeAlbum(true);
      } else {
        this.refreshProgressFromController(this.shouldAnimateProgress());
      }
    }
  }, "onControllerDataUpdated");
  rebuildAlbum(e) {
    let t = e && this._selectedSet != null ? this._selectedSet.collectionId : 0;
    this._albumModel = this.buildAlbumFromController();
    this._selectedSet = t > 0 ? this._albumModel.findSetByCollectionId(t) : null;
    if (this._selectedSet == null && this._albumModel.sets.length > 0) {
      this._selectedSet = this._albumModel.sets[0];
    }
  }
  refreshWholeAlbum(e) {
    this.hidePopupAndClearActiveTile();
    this.rebuildAlbum(e);
    this._headerView.refresh(this._albumModel.stats, false);
    this._setRailView.setSets(this._albumModel.sets);
    this._setRailView.setActiveSet(this._selectedSet);
    this.refreshActiveTabContent();
  }
  refreshChangedHabbicon(e, t, r) {
    let a = r && this._activeTabMode === HabbiconTabMode.ALL_SETS;
    let s =
      this._popupController.visible &&
      this._popupController.activeTile != null &&
      this._popupController.activeTile.item != null;
    let o = s ? this._popupController.activeTile.item.habbiconId : 0;
    let d = this.buildAlbumFromController();
    let c = d.findEntryByHabbiconId(e);
    let f = t > 0 ? d.findSetByCollectionId(t) : null;
    if (f == null && c != null) {
      f = d.findSetByCollectionId(c.collectionId);
    }
    if (this._albumModel == null || f == null) {
      this.refreshWholeAlbum(true);
      return;
    }
    let l = this._albumModel.findSetByCollectionId(f.collectionId);
    if (l == null) {
      this.refreshWholeAlbum(true);
      return;
    }
    this._albumModel.stats = d.stats;
    this._albumModel.trayGroups = d.trayGroups;
    this._albumModel.favouriteGroups = d.favouriteGroups;
    this.copySetState(l, f);
    let b = l;
    this._headerView.refresh(this._albumModel.stats, r);
    this._setRailView.setActiveSet(this._selectedSet);
    if (b != null) {
      this._setRailView.refreshSet(b, a);
    }
    if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
      this.refreshActiveSetChange(b, c, a);
      if (s && o === e && this._popupController.activeTile != null && this._popupController.activeTile.item != null) {
        this._popupController.showForTile(this._popupController.activeTile);
      }
      return;
    }
    this.hidePopupAndClearActiveTile();
    this.refreshActiveTabContent();
  }
  refreshProgressFromController(e) {
    let t = this.buildAlbumFromController();
    let r = e && this._activeTabMode === HabbiconTabMode.ALL_SETS;
    if (t.sets.length !== 0) {
      if (this.albumStatsChanged(this._albumModel.stats, t.stats)) {
        this._albumModel.stats = t.stats;
        this._headerView.refresh(this._albumModel.stats, e);
      } else {
        this._albumModel.stats = t.stats;
      }
      this._albumModel.trayGroups = t.trayGroups;
      this._albumModel.favouriteGroups = t.favouriteGroups;
      for (let a of t.sets) {
        let s = this._albumModel.findSetByCollectionId(a.collectionId);
        if (s == null) continue;
        let o = s.completed !== a.completed || s.total !== a.total;
        let d = this.setRewardPanelChanged(s, a);
        this.copySetState(s, a);
        if (o) {
          this._setRailView.refreshSet(s, r);
          if (this._selectedSet != null && this._selectedSet.collectionId === s.collectionId) {
            this._setPageView.refreshProgress(this._selectedSet, r);
          }
        }
        if ((o || d) && this._selectedSet != null && this._selectedSet.collectionId === s.collectionId) {
          this._setPageView.refreshReward(this._selectedSet, r);
        }
      }
    }
  }
  albumStatsChanged(e, t) {
    return (
      e == null ||
      t == null ||
      e.ownedHabbicons !== t.ownedHabbicons ||
      e.completedSets !== t.completedSets ||
      e.collected !== t.collected ||
      e.total !== t.total
    );
  }
  setRewardPanelChanged(e, t) {
    return (
      e == null ||
      t == null ||
      e.canBuy !== t.canBuy ||
      e.priceCredits !== t.priceCredits ||
      e.priceActivityPoints !== t.priceActivityPoints ||
      e.activityPointType !== t.activityPointType ||
      this.rewardHabbiconChanged(e.rewardHabbicon, t.rewardHabbicon)
    );
  }
  rewardHabbiconChanged(e, t) {
    return e == null || t == null
      ? e !== t
      : e.habbiconId !== t.habbiconId ||
          e.state !== t.state ||
          e.owned !== t.owned ||
          e.favorite !== t.favorite ||
          e.claimable !== t.claimable;
  }
  copySetState(e, t) {
    e.id = t.id;
    e.collectionId = t.collectionId;
    e.name = t.name;
    e.title = t.title;
    e.description = t.description;
    e.collectionImage = t.collectionImage;
    e.habbicons = t.habbicons;
    e.rewardHabbicon = t.rewardHabbicon;
    e.completed = t.completed;
    e.total = t.total;
    e.priceCredits = t.priceCredits;
    e.priceActivityPoints = t.priceActivityPoints;
    e.activityPointType = t.activityPointType;
    e.canBuy = t.canBuy;
  }
  refreshActiveSetChange(e, t, r) {
    if (!(this._selectedSet == null || e == null || this._selectedSet.collectionId !== e.collectionId)) {
      this._setPageView.refreshProgress(this._selectedSet, r);
      this._setPageView.refreshReward(this._selectedSet, r);
      if (t != null && !t.isReward) {
        this._setPageView.refreshEntry(t);
      }
    }
  }
  refreshActiveTabContent() {
    if (this._albumModel != null) {
      if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
        this.allSetsContainer.visible = true;
        this.trayContainer.visible = false;
        this._setPageView.refresh(this._selectedSet, false);
      } else {
        if (this._activeTabMode === HabbiconTabMode.OWNED) {
          this.allSetsContainer.visible = false;
          this.trayContainer.visible = true;
          this._collectionTrayView.refresh(this._activeTabMode, this._albumModel.trayGroups);
        } else {
          if (this._activeTabMode === HabbiconTabMode.FAVOURITES) {
            this.allSetsContainer.visible = false;
            this.trayContainer.visible = true;
            this._collectionTrayView.refresh(this._activeTabMode, this._albumModel.favouriteGroups);
          }
        }
      }
    }
  }
  selectSet(e) {
    this._selectedSet = e;
    this.hidePopupAndClearActiveTile();
    this._setRailView.setActiveSet(this._selectedSet);
    if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
      this._setPageView.refresh(this._selectedSet, false);
    }
  }
  onTabChanged(e) {
    this._activeTabMode = e;
    this.hidePopupAndClearActiveTile();
    this.allSetsContainer.visible = e === HabbiconTabMode.ALL_SETS;
    this.trayContainer.visible = e !== HabbiconTabMode.ALL_SETS;
    if (e === HabbiconTabMode.OWNED) {
      this._collectionTrayView.refresh(e, this._albumModel.trayGroups);
    } else {
      if (e === HabbiconTabMode.FAVOURITES) {
        this._collectionTrayView.refresh(e, this._albumModel.favouriteGroups);
      } else {
        this._setPageView.refresh(this._selectedSet, false);
      }
    }
  }
  onSetSelected(e) {
    this.selectSet(e);
  }
  onTileClicked(e) {
    if (!(e == null || e.item == null)) {
      if (this._activeTile != null && this._activeTile !== e) {
        this._activeTile.setActive(false);
      }
      this._activeTile = e;
      this._activeTile.setActive(true);
      if (!e.item.isReward && !e.item.owned && !e.item.claimable) {
        this._controller.getHabbiconInfo(e.item.habbiconId);
      }
      this._popupController.showForTile(e);
    }
  }
  onPopupActionClicked(e, t) {
    if (!(e == null || e.item == null))
      switch (t) {
        case HabbiconPopupMode.CLAIM:
          if (e.item.claimable) {
            this._controller.claimHabbicon(e.item.habbiconId);
          }
          break;
        case HabbiconPopupMode.ADD_FAVORITE:
          if (e.item.owned) {
            this._controller.favoriteHabbicon(e.item.habbiconId);
          }
          break;
        case HabbiconPopupMode.REMOVE_FAVORITE:
          if (e.item.favorite) {
            this._controller.unfavoriteHabbicon(e.item.habbiconId);
          }
          break;
      }
  }
  handlePopupBuyClicked(e) {
    if (!(e == null || e.item == null)) {
      if (e.item.purchasable && this.hasHabbiconPrice(e.item)) {
        this._controller.openHabbiconPurchaseConfirmation(e.item);
        this.hidePopupAndClearActiveTile();
      }
    }
  }
  onPopupHidden() {
    this.clearActiveTile();
  }
  hidePopupAndClearActiveTile() {
    this._popupController?.hide(false);
    this.clearActiveTile();
  }
  clearActiveTile() {
    if (this._activeTile != null) {
      this._activeTile.setActive(false);
      this._activeTile = null;
    }
  }
  buildAlbumFromController() {
    let e = new HabbiconAlbumModel();
    let t = this._controller.shopCollections;
    if (t == null || t.length === 0) return e;
    for (let r of t) {
      if (r == null) continue;
      let a = new HabbiconSetModel();
      a.collectionId = r.collectionId;
      a.id = "collection_" + r.collectionId;
      a.name = r.name;
      a.title = this.resolveCollectionTitle(r);
      a.description = this.resolveCollectionDescription(r);
      a.priceCredits = r.priceCredits;
      a.priceActivityPoints = r.priceActivityPoints;
      a.activityPointType = r.activityPointType;
      a.collectionImage = HabbiconAssetManager.getCollectionIconBitmap(r.collectionId);
      if (r.habbicons != null)
        for (let s of r.habbicons) {
          let o = this.createEntryFromData(s, a);
          if (o != null) {
            a.habbicons.push(o);
          }
        }
      a.rewardHabbicon = this.createRewardEntry(r, a);
      a.canBuy = (r.priceCredits > 0 || r.priceActivityPoints > 0) && !r.completed;
      this.updateSetProgress(a);
      e.sets.push(a);
    }
    this.updateAlbumStats(e);
    e.trayGroups = this.createTrayGroups(e, false);
    e.favouriteGroups = this.createFavouriteTrayGroups(e);
    return e;
  }
  createEntryFromData(e, t) {
    if (e == null) return null;
    let r = new HabbiconEntryModel();
    r.id = String(e.habbiconId);
    r.habbiconId = e.habbiconId;
    r.collectionId = e.collectionId;
    r.collectionName = t.name;
    r.collectionTitle = t.title;
    r.name = this.resolveHabbiconDisplayName(e.habbiconId, e.name);
    r.description = "Server-driven habbicon state and price.";
    r.collectionHabbiconCount = t.habbicons.length;
    r.state = e.state;
    r.favorite = r.state === HabbiconState.FAVOURITED;
    r.owned = r.favorite || r.state === HabbiconState.OWNED;
    r.claimable = r.state === HabbiconState.CLAIMABLE;
    r.isReward = false;
    r.priceCredits = e.priceCredits;
    r.priceActivityPoints = e.priceActivityPoints;
    r.activityPointType = e.activityPointType;
    r.purchasable = r.state === HabbiconState.NOT_OWNED && this.hasHabbiconPrice(r);
    r.color = this.seededColor((r.habbiconId * 37 + r.collectionId * 11) | 0);
    return r;
  }
  createRewardEntry(e, t) {
    if (e.rewardHabbiconId <= 0) return null;
    let r = e.rewardState;
    let a = new HabbiconEntryModel();
    a.id = "reward_" + e.rewardHabbiconId;
    a.habbiconId = e.rewardHabbiconId;
    a.collectionId = e.collectionId;
    a.collectionName = t.name;
    a.collectionTitle = t.title;
    a.name = this.resolveHabbiconDisplayName(e.rewardHabbiconId);
    a.description = "Collection reward habbicon.";
    a.collectionHabbiconCount = t.habbicons.length;
    a.state = r;
    a.favorite = r === HabbiconState.FAVOURITED;
    a.owned = a.favorite || r === HabbiconState.OWNED;
    a.claimable = r === HabbiconState.CLAIMABLE;
    a.purchasable = false;
    a.isReward = true;
    a.priceCredits = 0;
    a.priceActivityPoints = 0;
    a.activityPointType = e.activityPointType;
    a.color = this.seededColor((a.habbiconId * 37 + a.collectionId * 11) | 0);
    return a;
  }
  createTrayGroups(e, t) {
    let r = [];
    for (let a of e.sets) {
      let s = [];
      for (let o of a.habbicons)
        if (t ? o.favorite : o.owned) {
          s.push(o);
        }
      if (a.rewardHabbicon != null && (t ? a.rewardHabbicon.favorite : a.rewardHabbicon.owned)) {
        s.push(a.rewardHabbicon);
      }
      if (s.length > 0) {
        r.push(this.createTrayGroup(a, s));
      }
    }
    return r;
  }
  createFavouriteTrayGroups(e) {
    let t = [];
    let r = [];
    for (let a of e.sets) {
      for (let s of a.habbicons)
        if (s.favorite) {
          r.push(s);
        }
      if (a.rewardHabbicon != null && a.rewardHabbicon.favorite) {
        r.push(a.rewardHabbicon);
      }
    }
    if (r.length > 0) {
      let a = new HabbiconSetModel();
      a.id = "favourited";
      a.name = "favourited";
      a.title = "${habbicons.favourites.title}";
      a.habbicons = r;
      t.push(a);
    }
    return t;
  }
  createTrayGroup(e, t) {
    let r = new HabbiconSetModel();
    r.id = e.id;
    r.collectionId = e.collectionId;
    r.name = e.name;
    r.title = e.title;
    r.description = e.description;
    r.collectionImage = e.collectionImage;
    r.habbicons = t;
    r.rewardHabbicon = null;
    r.completed = e.completed;
    r.total = e.total;
    r.priceCredits = e.priceCredits;
    r.priceActivityPoints = e.priceActivityPoints;
    r.activityPointType = e.activityPointType;
    r.canBuy = e.canBuy;
    return r;
  }
  updateSetProgress(e) {
    e.completed = 0;
    e.total = 0;
    for (let t of e.habbicons)
      if (!t.isReward) {
        e.total++;
        if (t.owned || t.claimable) {
          e.completed++;
        }
      }
  }
  updateAlbumStats(e) {
    e.stats = new HabbiconAlbumStats();
    for (let t of e.sets) {
      e.stats.total += t.total;
      e.stats.collected += t.completed;
      if (t.complete) {
        e.stats.completedSets++;
      }
      for (let r of t.habbicons)
        if (r.owned) {
          e.stats.ownedHabbicons++;
        }
      if (t.rewardHabbicon != null) {
        e.stats.total++;
        if (t.rewardHabbicon.owned) {
          e.stats.collected++;
          e.stats.ownedHabbicons++;
        }
      }
    }
  }
  resolveCollectionTitle(e) {
    return e == null || e.name == null || e.name.length === 0
      ? "Habbicon Collection"
      : this.localize("habbicon_collection_" + e.name.toLowerCase() + "_name", e.name);
  }
  resolveCollectionDescription(e) {
    return e == null || e.name == null || e.name.length === 0
      ? ""
      : this.localize("habbicon_collection_" + e.name.toLowerCase() + "_description", e.name + " set description");
  }
  resolveHabbiconDisplayName(e, t = null) {
    let r = this.resolveHabbiconKey(e, t);
    return r == null || r.length === 0
      ? "Habbicon"
      : this.localize("habbicon_" + r.toLowerCase() + "_name", t != null && t.length > 0 ? t : "Habbicon");
  }
  resolveHabbiconKey(e, t = null) {
    let r = HabbiconAssetManager.getHabbiconNameKey(e);
    return r != null && r.length > 0 ? r : (t ?? "");
  }
  localize(e, t) {
    let r = this._controller != null ? this._controller.localizationManager : null;
    let a = r != null ? r.getLocalization(e, t) : t;
    return a != null && a.length > 0 ? a : t;
  }
  formatPrice(e, t) {
    return e > 0 && t > 0 ? e + "c + " + t : e > 0 ? e.toString() : Math.max(0, t).toString();
  }
  hasHabbiconPrice(e) {
    return e != null && (e.priceCredits > 0 || e.priceActivityPoints > 0);
  }
  getPriceIconStyle(e, t, r) {
    return ActivityPointTypeEnum.getIconStyleFor(
      t > 0 ? r : ActivityPointTypeEnum.CREDITS,
      this._controller.configuration,
      false,
    );
  }
  seededColor(e) {
    switch (e % 6) {
      case 0:
        return 16371247;
      case 1:
        return 15964719;
      case 2:
        return 15695663;
      case 3:
        return 9358143;
      case 4:
        return 5095656;
      default:
        return 12813557;
    }
  }
  onCloseOrCancelClick = __name((e) => {
    this.hideWindow();
  }, "onCloseOrCancelClick");
  hideWindow() {
    if (this._popupController != null) {
      this._popupController.hide();
      this._popupController.detachFromStage();
    }
    if (this._windowManager != null && this._window != null && this._window.parent != null) {
      this._windowManager.getDesktop(HabbiconView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
    }
  }
  showWindow() {
    let e = this._windowManager != null ? this._windowManager.getDesktop(HabbiconView.DESKTOP_WINDOW_LAYER) : null;
    if (this._windowManager != null && this._window != null && this._window.parent == null && e != null) {
      e.addChild(this._window);
    }
    if (this._popupController != null && e != null) {
      this._popupController.attachToDesktop(e);
    }
    if (!this._initialTabSelected) {
      this._tabView.select(HabbiconTabMode.ALL_SETS);
      this.onTabChanged(HabbiconTabMode.ALL_SETS);
      this._initialTabSelected = true;
    }
    if (this._window != null) {
      this._window.activate();
    }
  }
  update(e) {
    if (this.shouldAnimateProgress()) {
      this._headerView.update(e);
      if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
        this._setRailView.update(e);
        this._setPageView.update(e);
      }
    }
  }
  shouldAnimateProgress() {
    return this._window != null && this._window.parent != null;
  }
  isPointInsideAnyTile(e) {
    return (
      this._activeTile != null &&
      this._activeTile.window != null &&
      this._activeTile.window.visible &&
      this.isPointInsideWindow(this._activeTile.window, e)
    );
  }
  isPointInsideWindow(e, t) {
    if (!e || !t) return false;
    let r = new FlashRectangle();
    e.getGlobalRectangle(r);
    return r.containsPoint(t);
  }
  dispose() {
    if (!this._disposed) {
      this.hideWindow();
      this.removeEventListeners();
      this._controller.removeUpdateReceiver(this);
      if (this._headerView != null) {
        this._headerView.dispose();
        this._headerView = null;
      }
      if (this._tabView != null) {
        this._tabView.dispose();
        this._tabView = null;
      }
      if (this._setRailView != null) {
        this._setRailView.dispose();
        this._setRailView = null;
      }
      if (this._setPageView != null) {
        this._setPageView.dispose();
        this._setPageView = null;
      }
      if (this._collectionTrayView != null) {
        this._collectionTrayView.dispose();
        this._collectionTrayView = null;
      }
      if (this._popupController != null) {
        this._popupController.dispose();
        this._popupController = null;
      }
      this.disposeTemplate(this._tileTemplate);
      this.disposeTemplate(this._emptyTileTemplate);
      this.disposeTemplate(this._trayTileTemplate);
      this.disposeTemplate(this._trayGroupTemplate);
      this._tileTemplate = null;
      this._emptyTileTemplate = null;
      this._trayTileTemplate = null;
      this._trayGroupTemplate = null;
      if (this._window != null) {
        this._window.dispose();
        this._window = null;
      }
      this._albumModel = null;
      this._selectedSet = null;
      this._activeTile = null;
      this._controller = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  disposeTemplate(e) {
    if (e != null && !e.disposed) {
      e.dispose();
    }
  }
  get disposed() {
    return this._disposed;
  }
  get headerButtonClose() {
    return this._window.findChildByName("header_button_close");
  }
  get albumHeader() {
    return this._window.findChildByName("album_header");
  }
  get allSetsContainer() {
    return this._window.findChildByName("all_sets_container");
  }
  get setPageContainer() {
    return this._window.findChildByName("set_page_container");
  }
  get setGrid() {
    return this._window.findChildByName("set_grid");
  }
  get trayContainer() {
    return this._window.findChildByName("tray_container");
  }
  get trayGroupList() {
    return this._window.findChildByName("tray_group_list");
  }
};
