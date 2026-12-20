var CollectionsTab = class CollectionsTab {
  constructor(collectiblesView, collectiblesController) {
    this._collectiblesView = collectiblesView;
    this._collectiblesController = collectiblesController;
    this._previewWidgetWindow = this._collectiblesView.window.findChildByName("collectionsContainer");
    this._navigationList = this._previewWidgetWindow?.findChildByName("navigationList");
    this._navigationItemTemplate =
      this._navigationList?.removeListItem(this._navigationList.getListItemByName("item_template")) ?? null;
    let itemgridCollection = this._previewWidgetWindow?.findChildByName("itemgrid_collection");
    this._gridItemTemplate = itemgridCollection?.getGridItemAt(0);
    itemgridCollection?.removeGridItems();
    let productInfoList = this._previewWidgetWindow?.findChildByName("product_info_list");
    this._productInfoEntryTemplate = productInfoList?.getListItemAt(0);
    productInfoList?.removeListItems();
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
  set activeWallet(walletAddress) {
    let walletAddresses = this._collectiblesView.walletAddresses ?? [];
    let walletIndex = walletAddress != null ? walletAddresses.indexOf(walletAddress) : -1;
    if (!(walletIndex === -1 && walletAddress != null)) {
      this._ignoreWalletSelectionEvents = true;
      if (this.walletSelection != null) {
        this.walletSelection.selection = walletIndex;
        let selectedAddress = this.walletSelection.enumerateSelection()[walletIndex] ?? "";
        if (selectedAddress.length > 19) {
          this.walletSelection.caption = `${selectedAddress.substring(0, 19)}...`;
        }
      }
      this._ignoreWalletSelectionEvents = false;
      this.setReady(false);
      this.requestCollections(walletAddress);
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
  update(deltaTime) {
    if (!this._disposed) {
      if (this._isReady) {
        let rotationDelta = CollectionsTab.BG_STAR_ROTATE_SPEED * (deltaTime / 1e3);
        if (this._rotatingStar != null) {
          this._rotatingStar.rotation += rotationDelta;
          this._rotatingStar.rotation %= 360;
          this._rotatingStar.invalidate();
        }
        this._collectionView?.updateBonusProgressBar(false, deltaTime);
      } else if (this._loadingIcon != null) {
        let rotationDelta = CollectionsTab.LOADING_ICON_ROTATION_SPEED * (deltaTime / 1e3);
        this._loadingIcon.rotation += rotationDelta;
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
    for (let messageEvent of this._messageEvents) this._collectiblesController.addMessageEvent(messageEvent);
  }
  initializeWallets(walletAddresses) {
    let walletSelection = this.walletSelection;
    if (walletSelection != null) {
      if (walletAddresses == null || walletAddresses.length === 0) {
        walletSelection.color = 13421772;
        walletSelection.disable();
        return;
      }
      walletSelection.color = 16777215;
      walletSelection.enable();
      walletSelection.populate(
        walletAddresses.map((address) =>
          address === this._collectiblesView.stardustWallet ? CollectiblesView.STARDUST_WALLET_DISPLAY_NAME : address,
        ),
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
  onSortSelectAction = __name((event) => {
    this.populateNavigationList();
  }, "onSortSelectAction");
  populateNavigationList() {
    this.clearNavigationList();
    let collections = [...this._collectionList];
    if (this.sortSelection?.selection === 1) {
      collections = this.sortCollectionsByProgress(collections);
    } else {
      if (this.sortSelection?.selection === 2) {
        collections = this.sortCollectionsByScore(collections);
      } else {
        collections = this.sortCollectionsByClaimable(collections);
      }
    }
    for (let collection of collections) {
      let collectionsNavigationNodeRenderer = new CollectionsNavigationNodeRenderer(this, collection);
      if (collectionsNavigationNodeRenderer.window != null) {
        this._navigationList?.addListItem(collectionsNavigationNodeRenderer.window);
      }
      this._renderableItems.push(collectionsNavigationNodeRenderer);
    }
    this.filterSearchResults();
  }
  onFilterChangeAction = __name((event) => {
    this.filterSearchResults();
  }, "onFilterChangeAction");
  filterSearchResults() {
    if (this._navigationList == null) return;
    let searchText = (this.searchInput?.text ?? "").toLowerCase();
    this._navigationList.autoArrangeItems = false;
    for (let renderableItem of this._renderableItems)
      if (renderableItem.window != null) {
        renderableItem.window.visible =
          searchText.length === 0 || renderableItem.nftCollection.collectionName.toLowerCase().includes(searchText);
      }
    this._navigationList.autoArrangeItems = true;
    this.setSearchState(searchText.length > 0);
  }
  setSearchState(hasSearchText) {
    if (this.searchIcon != null) {
      this.searchIcon.visible = hasSearchText;
    }
    if (this.searchPlaceholder != null) {
      this.searchPlaceholder.visible = !hasSearchText;
    }
  }
  onClearSearchAction = __name((event) => {
    if (this.searchInput != null) {
      this.searchInput.text = "";
    }
    this.filterSearchResults();
  }, "onClearSearchAction");
  onWalletSelectAction = __name((event) => {
    if (!this._ignoreWalletSelectionEvents) {
      this._collectiblesView.setActiveWalletIndex(this.walletSelection?.selection ?? -1);
    }
  }, "onWalletSelectAction");
  onNftCollectionsMessage = __name((event) => {
    if (!this._pendingNavigationRefresh || (this._navigationList?.numListItems ?? 0) !== 0) return;
    this._pendingNavigationRefresh = false;
    let parser = ClassUtils.getParserAs(event, NftCollectionsMessageEventParser);
    if (parser != null) {
      this._collectionList = parser?.nftCollections ?? [];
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
  sortCollectionsByScore(collections) {
    let scoredCollections = collections.filter((collection) => collection.collectionScore > 0);
    let unscoredCollections = collections.filter((collection) => collection.collectionScore <= 0);
    scoredCollections.sort((left, right) => right.collectionScore - left.collectionScore);
    return scoredCollections.concat(unscoredCollections);
  }
  sortCollectionsByClaimable(collections) {
    let claimableCollections = collections.filter((collection) => collection.canClaimBonus);
    let pendingBonusCollections = collections.filter(
      (collection) => collection.hasBonusItem && !collection.canClaimBonus && !collection.isBonusSnapshotPassed(),
    );
    let otherCollections = collections.filter(
      (collection) => !claimableCollections.includes(collection) && !pendingBonusCollections.includes(collection),
    );
    return claimableCollections.concat(pendingBonusCollections, otherCollections);
  }
  sortCollectionsByProgress(collections) {
    let progressedCollections = collections.filter((collection) => collection.progressPercentage > 0);
    let unprogressedCollections = collections.filter((collection) => collection.progressPercentage <= 0);
    progressedCollections.sort((left, right) => right.progressPercentage - left.progressPercentage);
    return progressedCollections.concat(unprogressedCollections);
  }
  sendClaimNotification(success) {
    this.controller.catalog.events.dispatchEvent?.(
      new CatalogEvent(success ? CatalogEvent.COLLECTIBLES_CLAIM_SUCCESS : CatalogEvent.COLLECTIBLES_CLAIM_FAIL),
    );
  }
  onBonusClaimResult = __name((event) => {
    let parser = ClassUtils.getParserAs(event, NftBonusItemClaimResultMessageEventParser);
    if (
      parser == null ||
      (this.sendClaimNotification(parser.success ?? false),
      this._collectiblesView.activeWallet !== parser.walletAddress)
    )
      return;
    let collectionById = this.getCollectionById(parser.collectionId ?? "");
    if (collectionById != null) {
      collectionById.claimBonusFinished(parser.success ?? false);
      if (this._collectionView?.nftCollection.collectionId === parser.collectionId) {
        this._collectionView?.claimingFinished(true, parser.success ?? false);
      }
    }
  }, "onBonusClaimResult");
  onRewardClaimResult = __name((event) => {
    let parser = ClassUtils.getParserAs(event, NftRewardItemClaimResultMessageEventParser);
    if (
      parser == null ||
      (this.sendClaimNotification(parser.success ?? false),
      this._collectiblesView.activeWallet !== parser.walletAddress)
    )
      return;
    let collectionById = this.getCollectionById(parser.collectionId ?? "");
    if (collectionById != null) {
      collectionById.claimRewardFinished(parser.success ?? false);
      if (this._collectionView?.nftCollection.collectionId === parser.collectionId) {
        this._collectionView?.claimingFinished(false, parser.success ?? false);
      }
    }
  }, "onRewardClaimResult");
  getCollectionById(collectionId) {
    for (let renderableItem of this._renderableItems)
      if (renderableItem.nftCollection.collectionId === collectionId) return renderableItem.nftCollection;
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
  requestCollections(walletAddress) {
    this.clearNavigationList();
    this._pendingNavigationRefresh = true;
    this._collectiblesController.send(new GetNftCollectionsMessageComposer(walletAddress ?? ""));
  }
  clearNavigationList() {
    this._activeNavigationNode = null;
    this._navigationList?.removeListItems();
    for (let renderableItem of this._renderableItems) renderableItem.dispose();
    this._renderableItems = [];
    this._collectionView?.dispose();
    this._collectionView = null;
  }
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let messageEvent of this._messageEvents) {
        this._collectiblesController.removeMessageEvent(messageEvent);
        messageEvent.dispose();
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
