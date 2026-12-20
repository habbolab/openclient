var CollectiblesView = class CollectiblesView {
  constructor(controller, windowManager) {
    this._controller = controller;
    this._windowManager = windowManager;
    let content = this._controller.assets.getAssetByName("collectible_view_xml")?.content;
    this._window =
      content != null ? this._windowManager?.buildFromXML(content, CollectiblesView.DESKTOP_WINDOW_LAYER) : null;
    this.initTabButton(CollectiblesView.TAB_COLLECTOR_PROFILE);
    this.initTabButton(CollectiblesView.TAB_COLLECTIONS);
    this.initTabButton(CollectiblesView.TAB_LEVELS);
    this.initTabButton(CollectiblesView.TAB_MINT);
    this.initTabButton(CollectiblesView.TAB_INFO);
    this.initTabButton(CollectiblesView.TAB_TRANSFER);
    this.initTabButton(CollectiblesView.TAB_SHOP);
    this.initTabButton(CollectiblesView.TAB_REWARDS);
    this.setTabCaption(CollectiblesView.TAB_COLLECTIONS, "${collectibles.collections.title}");
    this.setTabCaption(CollectiblesView.TAB_SHOP, "${collectibles.shop.title}");
    this.setTabCaption(CollectiblesView.TAB_MINT, "${shop.minting.title}");
    this.setTabCaption(CollectiblesView.TAB_TRANSFER, "${collectibles.transfer}");
    this.setTabCaption(CollectiblesView.TAB_INFO, "${collectibles.info.title}");
    this.setTabCaption(CollectiblesView.TAB_REWARDS, "${collectibles.claim.title}");
    this.addMessageEvents();
    this.refresh();
    this.requestWalletAddresses();
    this.showWindow();
    let childByName = this.window.findChildByName(CollectiblesView.TAB_MINT);
    let childByName2 = this.window.findChildByName(CollectiblesView.TAB_TRANSFER);
    let childByName3 = this.window.findChildByName(CollectiblesView.TAB_SHOP);
    if (childByName != null) {
      childByName.visible = this._controller.context.configuration?.getBoolean("nft.minting.enabled") ?? false;
    }
    if (childByName2 != null) {
      childByName2.visible =
        this._controller.context.configuration?.getBoolean("collectibles.transfer.enabled") ?? false;
    }
    if (childByName3 != null) {
      childByName3.visible = this._controller.context.configuration?.getBoolean("nft.shop.enabled") ?? false;
    }
    if (this.levelTitle != null) {
      this.levelTitle.caption = this._controller.localizationManager
        .getLocalization("collectibles.level")
        .toUpperCase();
    }
    this.centerTabLayout();
    this.initWidgets();
    this.closeButton?.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
    this.infoLink?.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
    this.infoLink?.initializeLinkStyle();
    this.transferLink?.addEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
    this.transferLink?.initializeLinkStyle();
  }
  static {
    __name(this, "CollectiblesView");
  }
  static DESKTOP_WINDOW_LAYER = 1;
  static STARDUST_WALLET_DISPLAY_NAME = "Collector Wallet";
  static LOADING_ICON_ROTATION_SPEED = 90;
  static TAB_COLLECTIONS = "top_view_collections_button";
  static TAB_MINT = "top_view_minting_button";
  static TAB_INFO = "top_view_info_button";
  static TAB_TRANSFER = "top_view_transfer_button";
  static TAB_SHOP = "top_view_shop_button";
  static TAB_REWARDS = "top_view_rewards_button";
  static TAB_COLLECTOR_PROFILE = "top_view_profile_button";
  static TAB_LEVELS = "top_view_levels_button";
  _window;
  _currentTab = CollectiblesView.TAB_REWARDS;
  _mintInventoryListWidget = null;
  _collectionsWidget = null;
  _shopWidget = null;
  _transferWidget = null;
  _rewardClaimsWidget = null;
  _walletsLoading = false;
  _walletAddresses = null;
  _messageEvents = null;
  _activeWallet = null;
  _stardustWallet = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get window() {
    if (this._window == null) throw new Error("CollectiblesView window is not available.");
    return this._window;
  }
  get walletAddresses() {
    return this._walletAddresses;
  }
  get nonStardustWallets() {
    return this._walletAddresses == null
      ? null
      : this._walletAddresses.filter((walletAddress) => walletAddress !== this._stardustWallet);
  }
  get activeWallet() {
    return this._activeWallet;
  }
  get stardustWallet() {
    return this._stardustWallet;
  }
  walletsLoaded() {
    return !this._walletsLoading && this._walletAddresses != null;
  }
  get mintInventoryListWidget() {
    return this._mintInventoryListWidget;
  }
  get transferWidget() {
    return this._transferWidget;
  }
  showWindow() {
    if (this._windowManager == null || this._window == null || this._window.parent != null) return;
    this._windowManager.getDesktop(CollectiblesView.DESKTOP_WINDOW_LAYER)?.addChild(this._window);
  }
  updateBalances(purse) {
    let emeraldCurrencyValue = this._window?.findChildByName("emerald_currency_value");
    if (emeraldCurrencyValue != null) {
      emeraldCurrencyValue.caption = String(purse.emeraldBalance);
    }
    let silverCurrencyValue = this._window?.findChildByName("silver_currency_value");
    if (silverCurrencyValue != null) {
      silverCurrencyValue.caption = String(purse.silverBalance);
    }
    this._transferWidget?.onSilverBalanceUpdated();
  }
  setActiveWalletIndex(walletIndex) {
    if (this._walletAddresses != null) {
      if (!(
        this._walletAddresses.length > 0 &&
        (walletIndex < 0 ||
          walletIndex >= this._walletAddresses.length ||
          this._walletAddresses[walletIndex] === this._activeWallet)
      )) {
        this._activeWallet = this._walletAddresses.length > 0 ? (this._walletAddresses[walletIndex] ?? null) : null;
        if (this._mintInventoryListWidget != null) {
          this._mintInventoryListWidget.activeWallet = this._activeWallet;
        }
        if (this._collectionsWidget != null) {
          this._collectionsWidget.activeWallet = this._activeWallet;
        }
        if (this._activeWallet != null) {
          this._controller.send(new GetCollectorScoreMessageComposer(this._activeWallet));
        }
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.removeMessageEvents();
      this._rewardClaimsWidget?.dispose();
      this._rewardClaimsWidget = null;
      this._shopWidget?.dispose();
      this._shopWidget = null;
      this._collectionsWidget?.dispose();
      this._collectionsWidget = null;
      this._transferWidget?.dispose();
      this._transferWidget = null;
      this._mintInventoryListWidget?.dispose();
      this._mintInventoryListWidget = null;
      this.closeButton?.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
      this.infoLink?.removeEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
      this.transferLink?.removeEventListener(WindowLinkEvent.WINDOW_EVENT_LINK, this.onClickHtmlLink);
      this._window?.dispose();
      this._window = null;
    }
  }
  initTabButton(tabName) {
    let childByName = this._window?.findChildByName(tabName);
    if (childByName != null) {
      childByName.procedure = this.onTab;
    }
  }
  setTabCaption(tabName, caption) {
    let childByName = this._window?.findChildByName(tabName);
    if (childByName != null) {
      childByName.caption = caption;
    }
  }
  onWindowClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hideWindow();
    }
  }, "onWindowClose");
  hideWindow() {
    if (this._windowManager == null || this._window == null || this._window.parent == null) return;
    this._windowManager.getDesktop(CollectiblesView.DESKTOP_WINDOW_LAYER)?.removeChild(this._window);
  }
  centerTabLayout() {
    let selector = this._window?.findChildByName("top_view_select_tab_context")?.selector;
    if (selector == null || this._window == null) return;
    let totalWidth = 0;
    for (let i = 0; i < selector.numSelectables; i++) {
      let selectable = selector.getSelectableAt(i);
      if (selectable?.visible) {
        totalWidth += selectable.width;
      } else {
        if (selectable != null) {
          selectable.width = 0;
        }
      }
    }
    selector.x = this._window.width / 2 - totalWidth / 2;
    let tabBackground = this.window.findChildByName("tab_bg");
    if (tabBackground != null) {
      tabBackground.visible = totalWidth > 350;
    }
  }
  addMessageEvents() {
    this._messageEvents = [
      new CollectibleWalletAddressesMessageEvent(this.onCollectableWalletAddressMessage),
      new NftCollectionsScoreMessageEvent(this.onCollectionsScoreMessage),
    ];
    for (let messageEvent of this._messageEvents) this._controller.addMessageEvent(messageEvent);
  }
  onCollectionsScoreMessage = __name((event) => {
    let parser = ClassUtils.getParserAs(event, NftCollectionsScoreMessageEventParser);
    if (parser == null) return;
    if (this.levelValue != null) {
      this.levelValue.caption = String(parser?.level ?? 0);
    }
    if (this.scoreValue != null) {
      this.scoreValue.caption = String(parser?.score ?? 0);
    }
    if (this.hiscoreValue != null) {
      this.hiscoreValue.caption = String(parser?.highestScore ?? 0);
    }
    let levelColor = 8162450;
    let level = parser?.level ?? 0;
    let levelTier = Math.max(0, Math.floor((level - 1) / 5));
    switch (levelTier) {
      case 1:
        levelColor = 2529547;
        break;
      case 2:
        levelColor = 32234;
        break;
      case 3:
        levelColor = 13828339;
        break;
      default:
        if (levelTier > 3) {
          levelColor = 15571457;
        }
        break;
    }
    if (this.collectorLevelBg != null) {
      this.collectorLevelBg.color = levelColor;
    }
    if (this.collectorLevelBg2 != null) {
      this.collectorLevelBg2.color = levelColor;
    }
  }, "onCollectionsScoreMessage");
  onCollectableWalletAddressMessage = __name((event) => {
    this._walletsLoading = false;
    let parser = ClassUtils.getParserAs(event, CollectibleWalletAddressesMessageEventParser);
    if (parser != null) {
      this._walletAddresses = parser?.walletAddresses ?? [];
      this._stardustWallet = parser?.stardustWalletAddress ?? null;
      this._collectionsWidget?.onWalletsAddressesUpdated(this._walletAddresses);
      this._transferWidget?.onWalletsAddressesUpdated(this.nonStardustWallets);
      this._rewardClaimsWidget?.onWalletsAddressesUpdated(this._walletAddresses);
      this.setActiveWalletIndex(0);
    }
  }, "onCollectableWalletAddressMessage");
  requestWalletAddresses() {
    if (!this._walletsLoading) {
      this._walletsLoading = true;
      this._controller.send(new GetCollectibleWalletAddressesMessageComposer());
    }
  }
  refresh() {
    switch (
      (this._window
        ?.findChildByName("top_view_select_tab_context")
        ?.selector?.setSelected(this._window?.findChildByName(this._currentTab)),
      this.hideAllTabContainers(),
      this._currentTab)
    ) {
      case CollectiblesView.TAB_COLLECTOR_PROFILE:
        this.window.findChildByName("collectorProfileContainer").visible = true;
        break;
      case CollectiblesView.TAB_COLLECTIONS:
        this.window.findChildByName("collectionsContainer").visible = true;
        if (this._collectionsWidget == null) {
          this._collectionsWidget = new CollectionsTab(this, this._controller);
        }
        break;
      case CollectiblesView.TAB_LEVELS:
        this.window.findChildByName("levelsContainer").visible = true;
        break;
      case CollectiblesView.TAB_MINT:
        this.window.findChildByName("mintingContainer").visible = true;
        if (this._mintInventoryListWidget == null) {
          this._mintInventoryListWidget = new MintInventoryListTab(this, this._controller);
        }
        break;
      case CollectiblesView.TAB_TRANSFER:
        this.window.findChildByName("transferContainer").visible = true;
        if (this._transferWidget == null) {
          this._transferWidget = new TransferNftsTab(this, this._controller);
        }
        break;
      case CollectiblesView.TAB_INFO:
        this.window.findChildByName("infoContainer").visible = true;
        break;
      case CollectiblesView.TAB_SHOP:
        this.window.findChildByName("shopContainer").visible = true;
        if (this._shopWidget == null) {
          this._shopWidget = new ShopTab(this, this._controller);
        }
        break;
      case CollectiblesView.TAB_REWARDS:
      default:
        this.window.findChildByName("rewardsContainer").visible = true;
        if (this._rewardClaimsWidget == null) {
          this._rewardClaimsWidget = new RewardClaimsTab(this, this._controller);
        }
        break;
    }
  }
  initWidgets() {
    if (this._collectionsWidget == null) {
      this._collectionsWidget = new CollectionsTab(this, this._controller);
    }
    if (this._mintInventoryListWidget == null) {
      this._mintInventoryListWidget = new MintInventoryListTab(this, this._controller);
    }
    if (this._shopWidget == null) {
      this._shopWidget = new ShopTab(this, this._controller);
    }
    if (this._rewardClaimsWidget == null) {
      this._rewardClaimsWidget = new RewardClaimsTab(this, this._controller);
    }
    if (this._transferWidget == null) {
      this._transferWidget = new TransferNftsTab(this, this._controller);
    }
  }
  hideAllTabContainers() {
    for (let containerName of [
      "collectorProfileContainer",
      "collectionsContainer",
      "levelsContainer",
      "mintingContainer",
      "transferContainer",
      "infoContainer",
      "shopContainer",
      "rewardsContainer",
    ]) {
      let childByName = this._window?.findChildByName(containerName);
      if (childByName != null) {
        childByName.visible = false;
      }
    }
  }
  onTab = __name((event, tabButton) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._currentTab = tabButton.name;
      this.refresh();
    }
  }, "onTab");
  onClickHtmlLink = __name((event) => {
    let linkEvent = event;
    if (linkEvent != null) {
      HabboWebTools.openWebPageAndMinimizeClient(linkEvent.link);
    }
  }, "onClickHtmlLink");
  removeMessageEvents() {
    if (this._messageEvents != null) {
      for (let messageEvent of this._messageEvents) {
        this._controller.removeMessageEvent(messageEvent);
        messageEvent.dispose();
      }
      this._messageEvents = null;
    }
  }
  get scoreValue() {
    return this._window?.findChildByName("current_score_value");
  }
  get hiscoreValue() {
    return this._window?.findChildByName("current_hiscore_value");
  }
  get levelValue() {
    return this._window?.findChildByName("collector_level");
  }
  get levelTitle() {
    return this._window?.findChildByName("level_title");
  }
  get collectorLevelBg() {
    return this._window?.findChildByName("collector_level_bg");
  }
  get collectorLevelBg2() {
    return this._window?.findChildByName("collector_level_bg2");
  }
  get infoLink() {
    return this._window?.findChildByName("info_desc");
  }
  get transferLink() {
    return this._window?.findChildByName("transfer_desc");
  }
  get closeButton() {
    return this._window?.findChildByName("header_button_close");
  }
};
