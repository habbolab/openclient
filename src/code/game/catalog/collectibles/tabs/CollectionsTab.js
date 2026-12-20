var CollectionsTab = class CollectionsTab {
  constructor(collectiblesView, collectiblesController) {
    this._collectiblesView = collectiblesView;
    this._collectiblesController = collectiblesController;
    this._previewWidgetWindow = this._collectiblesView.window.findChildByName("collectionsContainer");
    this._navigationList = this._previewWidgetWindow?.findChildByName("navigationList");
    this._navigationItemTemplate =
      this._navigationList?.removeListItem(this._navigationList.getListItemByName("item_template")) ?? null;
    let childByName = this._previewWidgetWindow?.findChildByName("itemgrid_collection");
    this._gridItemTemplate = childByName?.getGridItemAt(0);
    childByName?.removeGridItems();
    let childByName2 = this._previewWidgetWindow?.findChildByName("product_info_list");
    this._productInfoEntryTemplate = childByName2?.getListItemAt(0);
    childByName2?.removeListItems();
    this.setReady(false);
    this.addMessageEvents();
    if (this._collectiblesView.walletAddresses != null) {
      this.initializeWallets(this._collectiblesView.walletAddresses);
    }
    this.walletSelection?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onWalletSelectAction);
    this.populateSortOptions();
    this.sortSelection?.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSortSelectAction);
    this.searchInput?.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onFilterChangeAction);
    this.clearSearchButton?.addEventListener(WindowMouseEvent.CLICK, this.onClearSearchAction);
    this._rotatingStar = this._previewWidgetWindow?.findChildByName("bg_star");
    this._loadingIcon = this._previewWidgetWindow?.findChildByName("loading_icon");
    this.controller.registerUpdateReceiver(this, 1);
  }
  static {
    __name(this, "CollectionsTab");
  }
  static BG_STAR_ROTATE_SPEED = 20;
  static LOADING_ICON_ROTATION_SPEED = 90;
  _previewWidgetWindow = null;
  _navigationList = null;
  _renderableItems = [];
  _navigationItemTemplate = null;
  _pendingNavigationRefresh = false;
  _messageEvents = null;
  _activeNavigationNode = null;
  _collectionView = null;
  _rotatingStar = null;
  _loadingIcon = null;
  _isReady = false;
  _gridItemTemplate = null;
  _productInfoEntryTemplate = null;
  _ignoreWalletSelectionEvents = false;
  _collectionList = [];
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get controller() {
    return this._collectiblesController;
  }
  get activeWallet() {
    return this._collectiblesView.activeWallet;
  }
  get navigationItemTemplate() {
    return this._navigationItemTemplate;
  }
  get gridItemTemplate() {
    return this._gridItemTemplate;
  }
  get productInfoEntryTemplate() {
    return this._productInfoEntryTemplate;
  }
  onWalletsAddressesUpdated(event) {
    this.initializeWallets(event);
  }
  set activeWallet(e) {
    let walletAddresses = this._collectiblesView.walletAddresses ?? [];
    let r = e != null ? walletAddresses.indexOf(e) : -1;
    if (!(r === -1 && e != null)) {
      this._ignoreWalletSelectionEvents = true;
      if (this.walletSelection != null) {
        this.walletSelection.selection = r;
        let s = this.walletSelection.enumerateSelection()[r] ?? "";
        if (s.length > 19) {
          this.walletSelection.caption = `${s.substring(0, 19)}...`;
        }
      }
      this._ignoreWalletSelectionEvents = false;
      this.setReady(false);
      this.requestCollections(e);
    }
  }
  activateCollection(activeNavigationNode) {
    if (this._activeNavigationNode !== activeNavigationNode) {
      this._activeNavigationNode?.deactivate();
      this._collectionView?.dispose();
      this._activeNavigationNode = activeNavigationNode;
      if (this.collectionContainer != null) {
        this._collectionView = new CollectionView(
          this,
          this.collectionContainer,
          this._activeNavigationNode.nftCollection,
        );
      }
      this._activeNavigationNode.activate();
    }
  }
  sendClaimWaitNotification() {
    this.controller.catalog.events.dispatchEvent?.(new CatalogEvent(CatalogEvent.COLLECTIBLES_CLAIM_WAIT));
  }
  update(e) {
    if (!this._disposed) {
      if (this._isReady) {
        let t = CollectionsTab.BG_STAR_ROTATE_SPEED * (e / 1e3);
        if (this._rotatingStar != null) {
          this._rotatingStar.rotation += t;
          this._rotatingStar.rotation %= 360;
          this._rotatingStar.invalidate();
        }
        this._collectionView?.updateBonusProgressBar(false, e);
      } else if (this._loadingIcon != null) {
        let t = CollectionsTab.LOADING_ICON_ROTATION_SPEED * (e / 1e3);
        this._loadingIcon.rotation += t;
        this._loadingIcon.rotation %= 360;
        this._loadingIcon.invalidate();
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.controller.removeUpdateReceiver(this);
      this.walletSelection?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onWalletSelectAction);
      this.sortSelection?.removeEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSortSelectAction);
      this.searchInput?.removeEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onFilterChangeAction);
      this.clearSearchButton?.removeEventListener(WindowMouseEvent.CLICK, this.onClearSearchAction);
      this._collectionView?.dispose();
      this._collectionView = null;
      this.clearNavigationList();
      this.removeMessageEvents();
    }
  }
  addMessageEvents() {
    this._messageEvents = [
      new NftCollectionsMessageEvent(this.onNftCollectionsMessage),
      new NftBonusItemClaimResultMessageEvent(this.onBonusClaimResult),
      new NftRewardItemClaimResultMessageEvent(this.onRewardClaimResult),
    ];
    for (let e of this._messageEvents) this._collectiblesController.addMessageEvent(e);
  }
  initializeWallets(e) {
    let walletSelection = this.walletSelection;
    if (walletSelection != null) {
      if (e == null || e.length === 0) {
        walletSelection.color = 13421772;
        walletSelection.disable();
        return;
      }
      walletSelection.color = 16777215;
      walletSelection.enable();
      walletSelection.populate(
        e.map((r) => (r === this._collectiblesView.stardustWallet ? CollectiblesView.STARDUST_WALLET_DISPLAY_NAME : r)),
      );
    }
  }
  populateSortOptions() {
    this.sortSelection?.populate([
      this.controller.localizationManager.getLocalization("collectibles.sort.default", "Default"),
      this.controller.localizationManager.getLocalization("collectibles.sort.progress", "Progress"),
      this.controller.localizationManager.getLocalization("collectibles.sort.score", "Score"),
    ]);
  }
  onSortSelectAction = __name((e) => {
    this.populateNavigationList();
  }, "onSortSelectAction");
  populateNavigationList() {
    this.clearNavigationList();
    let e = [...this._collectionList];
    if (this.sortSelection?.selection === 1) {
      e = this.sortCollectionsByProgress(e);
    } else {
      if (this.sortSelection?.selection === 2) {
        e = this.sortCollectionsByScore(e);
      } else {
        e = this.sortCollectionsByClaimable(e);
      }
    }
    for (let t of e) {
      let collectionsNavigationNodeRenderer = new CollectionsNavigationNodeRenderer(this, t);
      if (collectionsNavigationNodeRenderer.window != null) {
        this._navigationList?.addListItem(collectionsNavigationNodeRenderer.window);
      }
      this._renderableItems.push(collectionsNavigationNodeRenderer);
    }
    this.filterSearchResults();
  }
  onFilterChangeAction = __name((e) => {
    this.filterSearchResults();
  }, "onFilterChangeAction");
  filterSearchResults() {
    if (this._navigationList == null) return;
    let e = (this.searchInput?.text ?? "").toLowerCase();
    this._navigationList.autoArrangeItems = false;
    for (let t of this._renderableItems)
      if (t.window != null) {
        t.window.visible = e.length === 0 || t.nftCollection.collectionName.toLowerCase().includes(e);
      }
    this._navigationList.autoArrangeItems = true;
    this.setSearchState(e.length > 0);
  }
  setSearchState(e) {
    if (this.searchIcon != null) {
      this.searchIcon.visible = e;
    }
    if (this.searchPlaceholder != null) {
      this.searchPlaceholder.visible = !e;
    }
  }
  onClearSearchAction = __name((e) => {
    if (this.searchInput != null) {
      this.searchInput.text = "";
    }
    this.filterSearchResults();
  }, "onClearSearchAction");
  onWalletSelectAction = __name((e) => {
    if (!this._ignoreWalletSelectionEvents) {
      this._collectiblesView.setActiveWalletIndex(this.walletSelection?.selection ?? -1);
    }
  }, "onWalletSelectAction");
  onNftCollectionsMessage = __name((e) => {
    if (!this._pendingNavigationRefresh || (this._navigationList?.numListItems ?? 0) !== 0) return;
    this._pendingNavigationRefresh = false;
    let t = ClassUtils.getParserAs(e, NftCollectionsMessageEventParser);
    if (t != null) {
      this._collectionList = t?.nftCollections ?? [];
      if (this.sortSelection != null) {
        this.sortSelection.selection = 0;
      }
      this.populateNavigationList();
      if (this._renderableItems.length > 0) {
        this.activateCollection(this._renderableItems[0]);
      }
      this.setReady(true);
      if (this.collectionContainer != null) {
        this.collectionContainer.visible = this._renderableItems.length > 0;
      }
    }
  }, "onNftCollectionsMessage");
  sortCollectionsByScore(e) {
    let t = e.filter((a) => a.collectionScore > 0);
    let r = e.filter((a) => a.collectionScore <= 0);
    t.sort((a, s) => s.collectionScore - a.collectionScore);
    return t.concat(r);
  }
  sortCollectionsByClaimable(e) {
    let t = e.filter((s) => s.canClaimBonus);
    let r = e.filter((s) => s.hasBonusItem && !s.canClaimBonus && !s.isBonusSnapshotPassed());
    let a = e.filter((s) => !t.includes(s) && !r.includes(s));
    return t.concat(r, a);
  }
  sortCollectionsByProgress(e) {
    let t = e.filter((a) => a.progressPercentage > 0);
    let r = e.filter((a) => a.progressPercentage <= 0);
    t.sort((a, s) => s.progressPercentage - a.progressPercentage);
    return t.concat(r);
  }
  sendClaimNotification(e) {
    this.controller.catalog.events.dispatchEvent?.(
      new CatalogEvent(e ? CatalogEvent.COLLECTIBLES_CLAIM_SUCCESS : CatalogEvent.COLLECTIBLES_CLAIM_FAIL),
    );
  }
  onBonusClaimResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, NftBonusItemClaimResultMessageEventParser);
    if (
      t == null ||
      (this.sendClaimNotification(t.success ?? false), this._collectiblesView.activeWallet !== t.walletAddress)
    )
      return;
    let collectionById = this.getCollectionById(t.collectionId ?? "");
    if (collectionById != null) {
      collectionById.claimBonusFinished(t.success ?? false);
      if (this._collectionView?.nftCollection.collectionId === t.collectionId) {
        this._collectionView?.claimingFinished(true, t.success ?? false);
      }
    }
  }, "onBonusClaimResult");
  onRewardClaimResult = __name((e) => {
    let t = ClassUtils.getParserAs(e, NftRewardItemClaimResultMessageEventParser);
    if (
      t == null ||
      (this.sendClaimNotification(t.success ?? false), this._collectiblesView.activeWallet !== t.walletAddress)
    )
      return;
    let collectionById = this.getCollectionById(t.collectionId ?? "");
    if (collectionById != null) {
      collectionById.claimRewardFinished(t.success ?? false);
      if (this._collectionView?.nftCollection.collectionId === t.collectionId) {
        this._collectionView?.claimingFinished(false, t.success ?? false);
      }
    }
  }, "onRewardClaimResult");
  getCollectionById(e) {
    for (let t of this._renderableItems) if (t.nftCollection.collectionId === e) return t.nftCollection;
    return null;
  }
  setReady(isReady) {
    if (this.loadedContainer != null) {
      this.loadedContainer.visible = isReady;
    }
    if (this.loadingContainer != null) {
      this.loadingContainer.visible = !isReady;
    }
    this._isReady = isReady;
  }
  requestCollections(e) {
    this.clearNavigationList();
    this._pendingNavigationRefresh = true;
    this._collectiblesController.send(new GetNftCollectionsMessageComposer(e ?? ""));
  }
  clearNavigationList() {
    this._activeNavigationNode = null;
    this._navigationList?.removeListItems();
    for (let e of this._renderableItems) e.dispose();
    this._renderableItems = [];
    this._collectionView?.dispose();
    this._collectionView = null;
  }
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let e of this._messageEvents) {
        this._collectiblesController.removeMessageEvent(e);
        e.dispose();
      }
      this._messageEvents = null;
    }
  }
  get collectionContainer() {
    return this._previewWidgetWindow?.findChildByName("collection_content");
  }
  get loadingContainer() {
    return this._previewWidgetWindow?.findChildByName("loading_contents");
  }
  get loadedContainer() {
    return this._previewWidgetWindow?.findChildByName("loaded_content");
  }
  get walletSelection() {
    return this._previewWidgetWindow?.findChildByName("wallet_selection");
  }
  get sortSelection() {
    return this._previewWidgetWindow?.findChildByName("sort_selection");
  }
  get searchInput() {
    return this._previewWidgetWindow?.findChildByName("search_input");
  }
  get searchPlaceholder() {
    return this._previewWidgetWindow?.findChildByName("search_placeholder");
  }
  get searchIcon() {
    return this._previewWidgetWindow?.findChildByName("search_icon");
  }
  get clearSearchButton() {
    return this._previewWidgetWindow?.findChildByName("search_clear_button");
  }
};
