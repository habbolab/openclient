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
      (habbiconTileView, popupMode) => this.onPopupActionClicked(habbiconTileView, popupMode),
      (event) => this.handlePopupBuyClicked(event),
      () => this.onPopupHidden(),
      (point) => this.isPointInsideAnyTile(point),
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
  _rdce53354f5b907 = __name((event) => {
    if (event.habbiconId > 0) {
      this.refreshChangedHabbicon(event.habbiconId, event.collectionId, this.shouldAnimateProgress());
      return;
    }
    if (
      event.type === HabbiconControllerEvent.OWNED_HABBICONS_UPDATED ||
      event.type === HabbiconControllerEvent.SHOP_DATA_UPDATED
    ) {
      if (this._albumModel == null || this._albumModel.sets.length === 0) {
        this.refreshWholeAlbum(true);
      } else {
        this.refreshProgressFromController(this.shouldAnimateProgress());
      }
    }
  }, "_rdce53354f5b907");
  rebuildAlbum(keepSelection) {
    let selectedCollectionId = keepSelection && this._selectedSet != null ? this._selectedSet.collectionId : 0;
    this._albumModel = this.buildAlbumFromController();
    this._selectedSet = selectedCollectionId > 0 ? this._albumModel.findSetByCollectionId(selectedCollectionId) : null;
    if (this._selectedSet == null && this._albumModel.sets.length > 0) {
      this._selectedSet = this._albumModel.sets[0];
    }
  }
  refreshWholeAlbum(keepSelection) {
    this.hidePopupAndClearActiveTile();
    this.rebuildAlbum(keepSelection);
    this._headerView.refresh(this._albumModel.stats, false);
    this._setRailView.setSets(this._albumModel.sets);
    this._setRailView.setActiveSet(this._selectedSet);
    this.refreshActiveTabContent();
  }
  refreshChangedHabbicon(habbiconId, collectionId, animate) {
    let animateSetProgress = animate && this._activeTabMode === HabbiconTabMode.ALL_SETS;
    let hasActiveTileItem =
      this._popupController.visible &&
      this._popupController.activeTile != null &&
      this._popupController.activeTile.item != null;
    let activeHabbiconId = hasActiveTileItem ? this._popupController.activeTile.item.habbiconId : 0;
    let newAlbumModel = this.buildAlbumFromController();
    let entryByHabbiconId = newAlbumModel.findEntryByHabbiconId(habbiconId);
    let newSetModel = collectionId > 0 ? newAlbumModel.findSetByCollectionId(collectionId) : null;
    if (newSetModel == null && entryByHabbiconId != null) {
      newSetModel = newAlbumModel.findSetByCollectionId(entryByHabbiconId.collectionId);
    }
    if (this._albumModel == null || newSetModel == null) {
      this.refreshWholeAlbum(true);
      return;
    }
    let setByCollectionId = this._albumModel.findSetByCollectionId(newSetModel.collectionId);
    if (setByCollectionId == null) {
      this.refreshWholeAlbum(true);
      return;
    }
    this._albumModel.stats = newAlbumModel.stats;
    this._albumModel._roomVariablesList = newAlbumModel._roomVariablesList;
    this._albumModel.favouriteGroups = newAlbumModel.favouriteGroups;
    this.copySetState(setByCollectionId, newSetModel);
    let updatedSetModel = setByCollectionId;
    this._headerView.refresh(this._albumModel.stats, animate);
    this._setRailView.setActiveSet(this._selectedSet);
    if (updatedSetModel != null) {
      this._setRailView.refreshSet(updatedSetModel, animateSetProgress);
    }
    if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
      this.refreshActiveSetChange(updatedSetModel, entryByHabbiconId, animateSetProgress);
      if (
        hasActiveTileItem &&
        activeHabbiconId === habbiconId &&
        this._popupController.activeTile != null &&
        this._popupController.activeTile.item != null
      ) {
        this._popupController.showForTile(this._popupController.activeTile);
      }
      return;
    }
    this.hidePopupAndClearActiveTile();
    this.refreshActiveTabContent();
  }
  refreshProgressFromController(animate) {
    let newAlbumModel = this.buildAlbumFromController();
    let animateSetProgress = animate && this._activeTabMode === HabbiconTabMode.ALL_SETS;
    if (newAlbumModel.sets.length !== 0) {
      if (this.albumStatsChanged(this._albumModel.stats, newAlbumModel.stats)) {
        this._albumModel.stats = newAlbumModel.stats;
        this._headerView.refresh(this._albumModel.stats, animate);
      } else {
        this._albumModel.stats = newAlbumModel.stats;
      }
      this._albumModel._roomVariablesList = newAlbumModel._roomVariablesList;
      this._albumModel.favouriteGroups = newAlbumModel.favouriteGroups;
      for (let newSetModel of newAlbumModel.sets) {
        let setByCollectionId = this._albumModel.findSetByCollectionId(newSetModel.collectionId);
        if (setByCollectionId == null) continue;
        let progressChanged =
          setByCollectionId.completed !== newSetModel.completed || setByCollectionId.total !== newSetModel.total;
        let rewardPanelChanged = this.setRewardPanelChanged(setByCollectionId, newSetModel);
        this.copySetState(setByCollectionId, newSetModel);
        if (progressChanged) {
          this._setRailView.refreshSet(setByCollectionId, animateSetProgress);
          if (this._selectedSet != null && this._selectedSet.collectionId === setByCollectionId.collectionId) {
            this._setPageView.refreshProgress(this._selectedSet, animateSetProgress);
          }
        }
        if (
          (progressChanged || rewardPanelChanged) &&
          this._selectedSet != null &&
          this._selectedSet.collectionId === setByCollectionId.collectionId
        ) {
          this._setPageView.refreshReward(this._selectedSet, animateSetProgress);
        }
      }
    }
  }
  albumStatsChanged(oldStats, newStats) {
    return (
      oldStats == null ||
      newStats == null ||
      oldStats.ownedHabbicons !== newStats.ownedHabbicons ||
      oldStats.completedSets !== newStats.completedSets ||
      oldStats.collected !== newStats.collected ||
      oldStats.total !== newStats.total
    );
  }
  setRewardPanelChanged(currentSetModel, newSetModel) {
    return (
      currentSetModel == null ||
      newSetModel == null ||
      currentSetModel.canBuy !== newSetModel.canBuy ||
      currentSetModel.priceCredits !== newSetModel.priceCredits ||
      currentSetModel.priceActivityPoints !== newSetModel.priceActivityPoints ||
      currentSetModel.activityPointType !== newSetModel.activityPointType ||
      this.rewardHabbiconChanged(currentSetModel.rewardHabbicon, newSetModel.rewardHabbicon)
    );
  }
  rewardHabbiconChanged(currentReward, newReward) {
    return currentReward == null || newReward == null
      ? currentReward !== newReward
      : currentReward.habbiconId !== newReward.habbiconId ||
          currentReward.state !== newReward.state ||
          currentReward.owned !== newReward.owned ||
          currentReward.favorite !== newReward.favorite ||
          currentReward.claimable !== newReward.claimable;
  }
  copySetState(targetSetModel, sourceSetModel) {
    targetSetModel.id = sourceSetModel.id;
    targetSetModel.collectionId = sourceSetModel.collectionId;
    targetSetModel.name = sourceSetModel.name;
    targetSetModel.title = sourceSetModel.title;
    targetSetModel.description = sourceSetModel.description;
    targetSetModel.collectionImage = sourceSetModel.collectionImage;
    targetSetModel.habbicons = sourceSetModel.habbicons;
    targetSetModel.rewardHabbicon = sourceSetModel.rewardHabbicon;
    targetSetModel.completed = sourceSetModel.completed;
    targetSetModel.total = sourceSetModel.total;
    targetSetModel.priceCredits = sourceSetModel.priceCredits;
    targetSetModel.priceActivityPoints = sourceSetModel.priceActivityPoints;
    targetSetModel.activityPointType = sourceSetModel.activityPointType;
    targetSetModel.canBuy = sourceSetModel.canBuy;
  }
  refreshActiveSetChange(habbiconSetModel, habbiconEntryModel, animate) {
    if (!(
      this._selectedSet == null ||
      habbiconSetModel == null ||
      this._selectedSet.collectionId !== habbiconSetModel.collectionId
    )) {
      this._setPageView.refreshProgress(this._selectedSet, animate);
      this._setPageView.refreshReward(this._selectedSet, animate);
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
  onPopupActionClicked(habbiconTileView, popupMode) {
    if (!(habbiconTileView == null || habbiconTileView.item == null))
      switch (popupMode) {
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
    for (let shopCollection of shopCollections) {
      if (shopCollection == null) continue;
      let habbiconSetModel = new HabbiconSetModel();
      habbiconSetModel.collectionId = shopCollection.collectionId;
      habbiconSetModel.id = "collection_" + shopCollection.collectionId;
      habbiconSetModel.name = shopCollection.name;
      habbiconSetModel.title = this.resolveCollectionTitle(shopCollection);
      habbiconSetModel.description = this.resolveCollectionDescription(shopCollection);
      habbiconSetModel.priceCredits = shopCollection.priceCredits;
      habbiconSetModel.priceActivityPoints = shopCollection.priceActivityPoints;
      habbiconSetModel.activityPointType = shopCollection.activityPointType;
      habbiconSetModel.collectionImage = HabbiconAssetManager.getCollectionIconBitmap(shopCollection.collectionId);
      if (shopCollection.habbicons != null)
        for (let shopHabbicon of shopCollection.habbicons) {
          let entryFromData = this.createEntryFromData(shopHabbicon, habbiconSetModel);
          if (entryFromData != null) {
            habbiconSetModel.habbicons.push(entryFromData);
          }
        }
      habbiconSetModel.rewardHabbicon = this.createRewardEntry(shopCollection, habbiconSetModel);
      habbiconSetModel.canBuy =
        (shopCollection.priceCredits > 0 || shopCollection.priceActivityPoints > 0) && !shopCollection.completed;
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
  createTrayGroups(habbiconAlbumModel, favouriteOnly) {
    let trayGroups = [];
    for (let habbiconSetModel of habbiconAlbumModel.sets) {
      let trayHabbicons = [];
      for (let habbiconEntryModel of habbiconSetModel.habbicons)
        if (favouriteOnly ? habbiconEntryModel.favorite : habbiconEntryModel.owned) {
          trayHabbicons.push(habbiconEntryModel);
        }
      if (
        habbiconSetModel.rewardHabbicon != null &&
        (favouriteOnly ? habbiconSetModel.rewardHabbicon.favorite : habbiconSetModel.rewardHabbicon.owned)
      ) {
        trayHabbicons.push(habbiconSetModel.rewardHabbicon);
      }
      if (trayHabbicons.length > 0) {
        trayGroups.push(this.createTrayGroup(habbiconSetModel, trayHabbicons));
      }
    }
    return trayGroups;
  }
  createFavouriteTrayGroups(habbiconAlbumModel) {
    let trayGroups = [];
    let favouriteHabbicons = [];
    for (let setModel of habbiconAlbumModel.sets) {
      for (let habbiconEntryModel of setModel.habbicons)
        if (habbiconEntryModel.favorite) {
          favouriteHabbicons.push(habbiconEntryModel);
        }
      if (setModel.rewardHabbicon != null && setModel.rewardHabbicon.favorite) {
        favouriteHabbicons.push(setModel.rewardHabbicon);
      }
    }
    if (favouriteHabbicons.length > 0) {
      let habbiconSetModel = new HabbiconSetModel();
      habbiconSetModel.id = "favourited";
      habbiconSetModel.name = "favourited";
      habbiconSetModel.title = "${habbicons.favourites.title}";
      habbiconSetModel.habbicons = favouriteHabbicons;
      trayGroups.push(habbiconSetModel);
    }
    return trayGroups;
  }
  createTrayGroup(habbiconSetModel, habbicons) {
    let habbiconSetModel2 = new HabbiconSetModel();
    habbiconSetModel2.id = habbiconSetModel.id;
    habbiconSetModel2.collectionId = habbiconSetModel.collectionId;
    habbiconSetModel2.name = habbiconSetModel.name;
    habbiconSetModel2.title = habbiconSetModel.title;
    habbiconSetModel2.description = habbiconSetModel.description;
    habbiconSetModel2.collectionImage = habbiconSetModel.collectionImage;
    habbiconSetModel2.habbicons = habbicons;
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
    for (let habbiconEntryModel of habbiconSetModel.habbicons)
      if (!habbiconEntryModel.isReward) {
        habbiconSetModel.total++;
        if (habbiconEntryModel.owned || habbiconEntryModel.claimable) {
          habbiconSetModel.completed++;
        }
      }
  }
  updateAlbumStats(habbiconAlbumModel) {
    habbiconAlbumModel.stats = new HabbiconAlbumStats();
    for (let habbiconSetModel of habbiconAlbumModel.sets) {
      habbiconAlbumModel.stats.total += habbiconSetModel.total;
      habbiconAlbumModel.stats.collected += habbiconSetModel.completed;
      if (habbiconSetModel.complete) {
        habbiconAlbumModel.stats.completedSets++;
      }
      for (let habbiconEntryModel of habbiconSetModel.habbicons)
        if (habbiconEntryModel.owned) {
          habbiconAlbumModel.stats.ownedHabbicons++;
        }
      if (habbiconSetModel.rewardHabbicon != null) {
        habbiconAlbumModel.stats.total++;
        if (habbiconSetModel.rewardHabbicon.owned) {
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
  resolveHabbiconDisplayName(habbiconId, fallbackName = null) {
    let nameKey = this.resolveHabbiconKey(habbiconId, fallbackName);
    return nameKey == null || nameKey.length === 0
      ? "Habbicon"
      : this.localize(
          "habbicon_" + nameKey.toLowerCase() + "_name",
          fallbackName != null && fallbackName.length > 0 ? fallbackName : "Habbicon",
        );
  }
  resolveHabbiconKey(habbiconId, fallbackName = null) {
    let habbiconNameKey = HabbiconAssetManager.getHabbiconNameKey(habbiconId);
    return habbiconNameKey != null && habbiconNameKey.length > 0 ? habbiconNameKey : (fallbackName ?? "");
  }
  localize(key, fallback) {
    let localizationManager = this._controller != null ? this._controller.localizationManager : null;
    let localized = localizationManager != null ? localizationManager.getLocalization(key, fallback) : fallback;
    return localized != null && localized.length > 0 ? localized : fallback;
  }
  formatPrice(priceCredits, priceActivityPoints) {
    return priceCredits > 0 && priceActivityPoints > 0
      ? priceCredits + "c + " + priceActivityPoints
      : priceCredits > 0
        ? priceCredits.toString()
        : Math.max(0, priceActivityPoints).toString();
  }
  hasHabbiconPrice(habbiconEntryModel) {
    return (
      habbiconEntryModel != null && (habbiconEntryModel.priceCredits > 0 || habbiconEntryModel.priceActivityPoints > 0)
    );
  }
  getPriceIconStyle(e, priceActivityPoints, activityPointType) {
    return ActivityPointTypeEnum.getIconStyleFor(
      priceActivityPoints > 0 ? activityPointType : ActivityPointTypeEnum.CREDITS,
      this._controller.configuration,
      false,
    );
  }
  seededColor(seed) {
    switch (seed % 6) {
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
  onCloseOrCancelClick = __name((event) => {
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
    let desktop =
      this._windowManager != null ? this._windowManager.getDesktop(HabbiconView.DESKTOP_WINDOW_LAYER) : null;
    if (this._windowManager != null && this._window != null && this._window.parent == null && desktop != null) {
      desktop.addChild(this._window);
    }
    if (this._popupController != null && desktop != null) {
      this._popupController.attachToDesktop(desktop);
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
  update(deltaTime) {
    if (this.shouldAnimateProgress()) {
      this._headerView.update(deltaTime);
      if (this._activeTabMode === HabbiconTabMode.ALL_SETS) {
        this._setRailView.update(deltaTime);
        this._setPageView.update(deltaTime);
      }
    }
  }
  shouldAnimateProgress() {
    return this._window != null && this._window.parent != null;
  }
  isPointInsideAnyTile(point) {
    return (
      this._activeTile != null &&
      this._activeTile.window != null &&
      this._activeTile.window.visible &&
      this.isPointInsideWindow(this._activeTile.window, point)
    );
  }
  isPointInsideWindow(windowModel, point) {
    if (!windowModel || !point) return false;
    let flashRectangle = new FlashRectangle();
    windowModel.getGlobalRectangle(flashRectangle);
    return flashRectangle.containsPoint(point);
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
  disposeTemplate(template) {
    if (template != null && !template.disposed) {
      template.dispose();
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
