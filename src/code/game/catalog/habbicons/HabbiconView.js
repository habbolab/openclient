var HabbiconView = class HabbiconView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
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
    this._tabView = new HabbiconTabView(this._window, (event) => this.onTabChanged(event));
    this._setRailView = new HabbiconSetRailView(this.allSetsContainer, (event) => this.onSetSelected(event));
    this._setPageView = new HabbiconSetPageView(
      this._controller,
      this.setPageContainer,
      this._tileTemplate,
      this._emptyTileTemplate,
      (event) => this.onTileClicked(event),
    );
    this._collectionTrayView = new HabbiconCollectionTrayView(
      this._controller,
      this.trayContainer,
      this._trayGroupTemplate,
      this._trayTileTemplate,
      (event) => this.onTileClicked(event),
    );
    this._popupController = new HabbiconPopupController(
      this._window,
      (e, t) => this.onPopupActionClicked(e, t),
      (event) => this.handlePopupBuyClicked(event),
      () => this.onPopupHidden(),
      (e) => this.isPointInsideAnyTile(e),
      this._controller.configuration,
      this._controller.localizationManager,
    );
  }
  addEventListeners() {
    this.headerButtonClose.addEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    this._controller.addEventListener(HabbiconControllerEvent.HABBICON_STATUS_CHANGED, this._rdce53354f5b907);
    this._controller.addEventListener(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, this._rdce53354f5b907);
    this._controller.addEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this._rdce53354f5b907);
  }
  removeEventListeners() {
    if (this._window != null) {
      this.headerButtonClose.removeEventListener(WindowMouseEvent.CLICK, this.onCloseOrCancelClick);
    }
    if (this._controller != null) {
      this._controller.removeEventListener(HabbiconControllerEvent.HABBICON_STATUS_CHANGED, this._rdce53354f5b907);
      this._controller.removeEventListener(HabbiconControllerEvent.OWNED_HABBICONS_UPDATED, this._rdce53354f5b907);
      this._controller.removeEventListener(HabbiconControllerEvent.SHOP_DATA_UPDATED, this._rdce53354f5b907);
    }
  }
  _rdce53354f5b907 = __name((e) => {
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
  }, "_rdce53354f5b907");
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
    let entryByHabbiconId = d.findEntryByHabbiconId(e);
    let f = t > 0 ? d.findSetByCollectionId(t) : null;
    if (f == null && entryByHabbiconId != null) {
      f = d.findSetByCollectionId(entryByHabbiconId.collectionId);
    }
    if (this._albumModel == null || f == null) {
      this.refreshWholeAlbum(true);
      return;
    }
    let setByCollectionId = this._albumModel.findSetByCollectionId(f.collectionId);
    if (setByCollectionId == null) {
      this.refreshWholeAlbum(true);
      return;
    }
    this._albumModel.stats = d.stats;
    this._albumModel._roomVariablesList = d._roomVariablesList;
    this._albumModel.favouriteGroups = d.favouriteGroups;
    this.copySetState(setByCollectionId, f);
    let b = setByCollectionId;
    this._headerView.refresh(this._albumModel.stats, r);
    this._setRailView.setActiveSet(this._selectedSet);
    if (b != null) {
      this._setRailView.refreshSet(b, a);
    }
    if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
      this.refreshActiveSetChange(b, entryByHabbiconId, a);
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
      this._albumModel._roomVariablesList = t._roomVariablesList;
      this._albumModel.favouriteGroups = t.favouriteGroups;
      for (let a of t.sets) {
        let setByCollectionId = this._albumModel.findSetByCollectionId(a.collectionId);
        if (setByCollectionId == null) continue;
        let o = setByCollectionId.completed !== a.completed || setByCollectionId.total !== a.total;
        let d = this.setRewardPanelChanged(setByCollectionId, a);
        this.copySetState(setByCollectionId, a);
        if (o) {
          this._setRailView.refreshSet(setByCollectionId, r);
          if (this._selectedSet != null && this._selectedSet.collectionId === setByCollectionId.collectionId) {
            this._setPageView.refreshProgress(this._selectedSet, r);
          }
        }
        if (
          (o || d) &&
          this._selectedSet != null &&
          this._selectedSet.collectionId === setByCollectionId.collectionId
        ) {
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
  refreshActiveSetChange(habbiconSetModel, habbiconEntryModel, r) {
    if (!(
      this._selectedSet == null ||
      habbiconSetModel == null ||
      this._selectedSet.collectionId !== habbiconSetModel.collectionId
    )) {
      this._setPageView.refreshProgress(this._selectedSet, r);
      this._setPageView.refreshReward(this._selectedSet, r);
      if (habbiconEntryModel != null && !habbiconEntryModel.isReward) {
        this._setPageView.refreshEntry(habbiconEntryModel);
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
          this._collectionTrayView.refresh(this._activeTabMode, this._albumModel._roomVariablesList);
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
  selectSet(selectedSet) {
    this._selectedSet = selectedSet;
    this.hidePopupAndClearActiveTile();
    this._setRailView.setActiveSet(this._selectedSet);
    if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
      this._setPageView.refresh(this._selectedSet, false);
    }
  }
  onTabChanged(activeTabMode) {
    this._activeTabMode = activeTabMode;
    this.hidePopupAndClearActiveTile();
    this.allSetsContainer.visible = activeTabMode === HabbiconTabMode.ALL_SETS;
    this.trayContainer.visible = activeTabMode !== HabbiconTabMode.ALL_SETS;
    if (activeTabMode === HabbiconTabMode.OWNED) {
      this._collectionTrayView.refresh(activeTabMode, this._albumModel._roomVariablesList);
    } else {
      if (activeTabMode === HabbiconTabMode.FAVOURITES) {
        this._collectionTrayView.refresh(activeTabMode, this._albumModel.favouriteGroups);
      } else {
        this._setPageView.refresh(this._selectedSet, false);
      }
    }
  }
  onSetSelected(habbiconSetModel) {
    this.selectSet(habbiconSetModel);
  }
  onTileClicked(activeTile) {
    if (!(activeTile == null || activeTile.item == null)) {
      if (this._activeTile != null && this._activeTile !== activeTile) {
        this._activeTile.setActive(false);
      }
      this._activeTile = activeTile;
      this._activeTile.setActive(true);
      if (!activeTile.item.isReward && !activeTile.item.owned && !activeTile.item.claimable) {
        this._controller.getHabbiconInfo(activeTile.item.habbiconId);
      }
      this._popupController.showForTile(activeTile);
    }
  }
  onPopupActionClicked(habbiconTileView, t) {
    if (!(habbiconTileView == null || habbiconTileView.item == null))
      switch (t) {
        case HabbiconPopupMode.CLAIM:
          if (habbiconTileView.item.claimable) {
            this._controller.claimHabbicon(habbiconTileView.item.habbiconId);
          }
          break;
        case HabbiconPopupMode.ADD_FAVORITE:
          if (habbiconTileView.item.owned) {
            this._controller.favoriteHabbicon(habbiconTileView.item.habbiconId);
          }
          break;
        case HabbiconPopupMode.REMOVE_FAVORITE:
          if (habbiconTileView.item.favorite) {
            this._controller.unfavoriteHabbicon(habbiconTileView.item.habbiconId);
          }
          break;
      }
  }
  handlePopupBuyClicked(event) {
    if (!(event == null || event.item == null)) {
      if (event.item.purchasable && this.hasHabbiconPrice(event.item)) {
        this._controller.openHabbiconPurchaseConfirmation(event.item);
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
    let habbiconAlbumModel = new HabbiconAlbumModel();
    let shopCollections = this._controller.shopCollections;
    if (shopCollections == null || shopCollections.length === 0) return habbiconAlbumModel;
    for (let r of shopCollections) {
      if (r == null) continue;
      let habbiconSetModel = new HabbiconSetModel();
      habbiconSetModel.collectionId = r.collectionId;
      habbiconSetModel.id = "collection_" + r.collectionId;
      habbiconSetModel.name = r.name;
      habbiconSetModel.title = this.resolveCollectionTitle(r);
      habbiconSetModel.description = this.resolveCollectionDescription(r);
      habbiconSetModel.priceCredits = r.priceCredits;
      habbiconSetModel.priceActivityPoints = r.priceActivityPoints;
      habbiconSetModel.activityPointType = r.activityPointType;
      habbiconSetModel.collectionImage = HabbiconAssetManager.getCollectionIconBitmap(r.collectionId);
      if (r.habbicons != null)
        for (let s of r.habbicons) {
          let entryFromData = this.createEntryFromData(s, habbiconSetModel);
          if (entryFromData != null) {
            habbiconSetModel.habbicons.push(entryFromData);
          }
        }
      habbiconSetModel.rewardHabbicon = this.createRewardEntry(r, habbiconSetModel);
      habbiconSetModel.canBuy = (r.priceCredits > 0 || r.priceActivityPoints > 0) && !r.completed;
      this.updateSetProgress(habbiconSetModel);
      habbiconAlbumModel.sets.push(habbiconSetModel);
    }
    this.updateAlbumStats(habbiconAlbumModel);
    habbiconAlbumModel._roomVariablesList = this.createTrayGroups(habbiconAlbumModel, false);
    habbiconAlbumModel.favouriteGroups = this.createFavouriteTrayGroups(habbiconAlbumModel);
    return habbiconAlbumModel;
  }
  createEntryFromData(unknownHabboCommunicationMessagesParserHabbicons2, habbiconSetModel) {
    if (unknownHabboCommunicationMessagesParserHabbicons2 == null) return null;
    let habbiconEntryModel = new HabbiconEntryModel();
    habbiconEntryModel.id = String(unknownHabboCommunicationMessagesParserHabbicons2.habbiconId);
    habbiconEntryModel.habbiconId = unknownHabboCommunicationMessagesParserHabbicons2.habbiconId;
    habbiconEntryModel.collectionId = unknownHabboCommunicationMessagesParserHabbicons2.collectionId;
    habbiconEntryModel.collectionName = habbiconSetModel.name;
    habbiconEntryModel.collectionTitle = habbiconSetModel.title;
    habbiconEntryModel.name = this.resolveHabbiconDisplayName(
      unknownHabboCommunicationMessagesParserHabbicons2.habbiconId,
      unknownHabboCommunicationMessagesParserHabbicons2.name,
    );
    habbiconEntryModel.description = "Server-driven habbicon state and price.";
    habbiconEntryModel.collectionHabbiconCount = habbiconSetModel.habbicons.length;
    habbiconEntryModel.state = unknownHabboCommunicationMessagesParserHabbicons2.state;
    habbiconEntryModel.favorite = habbiconEntryModel.state === HabbiconState.FAVORITED;
    habbiconEntryModel.owned = habbiconEntryModel.favorite || habbiconEntryModel.state === HabbiconState.OWNED;
    habbiconEntryModel.claimable = habbiconEntryModel.state === HabbiconState.CLAIMABLE;
    habbiconEntryModel.isReward = false;
    habbiconEntryModel.priceCredits = unknownHabboCommunicationMessagesParserHabbicons2.priceCredits;
    habbiconEntryModel.priceActivityPoints = unknownHabboCommunicationMessagesParserHabbicons2.priceActivityPoints;
    habbiconEntryModel.activityPointType = unknownHabboCommunicationMessagesParserHabbicons2.activityPointType;
    habbiconEntryModel.purchasable =
      habbiconEntryModel.state === HabbiconState.NOT_OWNED && this.hasHabbiconPrice(habbiconEntryModel);
    habbiconEntryModel.color = this.seededColor(
      (habbiconEntryModel.habbiconId * 37 + habbiconEntryModel.collectionId * 11) | 0,
    );
    return habbiconEntryModel;
  }
  createRewardEntry(unknownHabboCommunicationMessagesParserHabbicons3, habbiconSetModel) {
    if (unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId <= 0) return null;
    let rewardState = unknownHabboCommunicationMessagesParserHabbicons3.rewardState;
    let habbiconEntryModel = new HabbiconEntryModel();
    habbiconEntryModel.id = "reward_" + unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId;
    habbiconEntryModel.habbiconId = unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId;
    habbiconEntryModel.collectionId = unknownHabboCommunicationMessagesParserHabbicons3.collectionId;
    habbiconEntryModel.collectionName = habbiconSetModel.name;
    habbiconEntryModel.collectionTitle = habbiconSetModel.title;
    habbiconEntryModel.name = this.resolveHabbiconDisplayName(
      unknownHabboCommunicationMessagesParserHabbicons3.rewardHabbiconId,
    );
    habbiconEntryModel.description = "Collection reward habbicon.";
    habbiconEntryModel.collectionHabbiconCount = habbiconSetModel.habbicons.length;
    habbiconEntryModel.state = rewardState;
    habbiconEntryModel.favorite = rewardState === HabbiconState.FAVORITED;
    habbiconEntryModel.owned = habbiconEntryModel.favorite || rewardState === HabbiconState.OWNED;
    habbiconEntryModel.claimable = rewardState === HabbiconState.CLAIMABLE;
    habbiconEntryModel.purchasable = false;
    habbiconEntryModel.isReward = true;
    habbiconEntryModel.priceCredits = 0;
    habbiconEntryModel.priceActivityPoints = 0;
    habbiconEntryModel.activityPointType = unknownHabboCommunicationMessagesParserHabbicons3.activityPointType;
    habbiconEntryModel.color = this.seededColor(
      (habbiconEntryModel.habbiconId * 37 + habbiconEntryModel.collectionId * 11) | 0,
    );
    return habbiconEntryModel;
  }
  createTrayGroups(habbiconAlbumModel, t) {
    let r = [];
    for (let a of habbiconAlbumModel.sets) {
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
  createFavouriteTrayGroups(habbiconAlbumModel) {
    let t = [];
    let r = [];
    for (let a of habbiconAlbumModel.sets) {
      for (let s of a.habbicons)
        if (s.favorite) {
          r.push(s);
        }
      if (a.rewardHabbicon != null && a.rewardHabbicon.favorite) {
        r.push(a.rewardHabbicon);
      }
    }
    if (r.length > 0) {
      let habbiconSetModel = new HabbiconSetModel();
      habbiconSetModel.id = "favourited";
      habbiconSetModel.name = "favourited";
      habbiconSetModel.title = "${habbicons.favourites.title}";
      habbiconSetModel.habbicons = r;
      t.push(habbiconSetModel);
    }
    return t;
  }
  createTrayGroup(habbiconSetModel, t) {
    let habbiconSetModel2 = new HabbiconSetModel();
    habbiconSetModel2.id = habbiconSetModel.id;
    habbiconSetModel2.collectionId = habbiconSetModel.collectionId;
    habbiconSetModel2.name = habbiconSetModel.name;
    habbiconSetModel2.title = habbiconSetModel.title;
    habbiconSetModel2.description = habbiconSetModel.description;
    habbiconSetModel2.collectionImage = habbiconSetModel.collectionImage;
    habbiconSetModel2.habbicons = t;
    habbiconSetModel2.rewardHabbicon = null;
    habbiconSetModel2.completed = habbiconSetModel.completed;
    habbiconSetModel2.total = habbiconSetModel.total;
    habbiconSetModel2.priceCredits = habbiconSetModel.priceCredits;
    habbiconSetModel2.priceActivityPoints = habbiconSetModel.priceActivityPoints;
    habbiconSetModel2.activityPointType = habbiconSetModel.activityPointType;
    habbiconSetModel2.canBuy = habbiconSetModel.canBuy;
    return habbiconSetModel2;
  }
  updateSetProgress(habbiconSetModel) {
    habbiconSetModel.completed = 0;
    habbiconSetModel.total = 0;
    for (let t of habbiconSetModel.habbicons)
      if (!t.isReward) {
        habbiconSetModel.total++;
        if (t.owned || t.claimable) {
          habbiconSetModel.completed++;
        }
      }
  }
  updateAlbumStats(habbiconAlbumModel) {
    habbiconAlbumModel.stats = new HabbiconAlbumStats();
    for (let t of habbiconAlbumModel.sets) {
      habbiconAlbumModel.stats.total += t.total;
      habbiconAlbumModel.stats.collected += t.completed;
      if (t.complete) {
        habbiconAlbumModel.stats.completedSets++;
      }
      for (let r of t.habbicons)
        if (r.owned) {
          habbiconAlbumModel.stats.ownedHabbicons++;
        }
      if (t.rewardHabbicon != null) {
        habbiconAlbumModel.stats.total++;
        if (t.rewardHabbicon.owned) {
          habbiconAlbumModel.stats.collected++;
          habbiconAlbumModel.stats.ownedHabbicons++;
        }
      }
    }
  }
  resolveCollectionTitle(unknownHabboCommunicationMessagesParserHabbicons3) {
    return unknownHabboCommunicationMessagesParserHabbicons3 == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.name == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.name.length === 0
      ? "Habbicon Collection"
      : this.localize(
          "habbicon_collection_" + unknownHabboCommunicationMessagesParserHabbicons3.name.toLowerCase() + "_name",
          unknownHabboCommunicationMessagesParserHabbicons3.name,
        );
  }
  resolveCollectionDescription(unknownHabboCommunicationMessagesParserHabbicons3) {
    return unknownHabboCommunicationMessagesParserHabbicons3 == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.name == null ||
      unknownHabboCommunicationMessagesParserHabbicons3.name.length === 0
      ? ""
      : this.localize(
          "habbicon_collection_" +
            unknownHabboCommunicationMessagesParserHabbicons3.name.toLowerCase() +
            "_description",
          unknownHabboCommunicationMessagesParserHabbicons3.name + " set description",
        );
  }
  resolveHabbiconDisplayName(e, t = null) {
    let r = this.resolveHabbiconKey(e, t);
    return r == null || r.length === 0
      ? "Habbicon"
      : this.localize("habbicon_" + r.toLowerCase() + "_name", t != null && t.length > 0 ? t : "Habbicon");
  }
  resolveHabbiconKey(e, t = null) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(e);
    return habbiconNameKey != null && habbiconNameKey.length > 0 ? habbiconNameKey : (t ?? "");
  }
  localize(e, t) {
    let r = this._controller != null ? this._controller.localizationManager : null;
    let a = r != null ? r.getLocalization(e, t) : t;
    return a != null && a.length > 0 ? a : t;
  }
  formatPrice(e, t) {
    return e > 0 && t > 0 ? e + "c + " + t : e > 0 ? e.toString() : Math.max(0, t).toString();
  }
  hasHabbiconPrice(habbiconEntryModel) {
    return (
      habbiconEntryModel != null && (habbiconEntryModel.priceCredits > 0 || habbiconEntryModel.priceActivityPoints > 0)
    );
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
  isPointInsideWindow(windowModel, t) {
    if (!windowModel || !t) return false;
    let flashRectangle = new FlashRectangle();
    windowModel.getGlobalRectangle(flashRectangle);
    return flashRectangle.containsPoint(t);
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
