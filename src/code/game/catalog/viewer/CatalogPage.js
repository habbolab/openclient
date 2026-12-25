var CatalogPage = class CatalogPage {
  constructor(viewer, pageId, layoutCode, localization, offers, catalog, acceptSeasonCurrencyAsCredits, mode = -1) {
    this._viewer = viewer;
    this._pageId = pageId;
    this._layoutCode = layoutCode;
    this._localization = localization;
    this._offers = offers;
    this._catalog = catalog;
    this._acceptSeasonCurrencyAsCredits = acceptSeasonCurrencyAsCredits;
    for (let offer of this._offers) offer.page = this;
    this._mode = mode === -1 ? CatalogPage.MODE_NORMAL : mode;
    this.init();
  }
  static {
    __name(this, "CatalogPage");
  }
  static LAYOUT_MAGIC_PREFIX = "layout_";
  static MODE_NORMAL = 0;
  static MODE_SEARCH = 1;
  _layout = null;
  _window = null;
  _widgets = [];
  _widgetEvents = new EventDispatcher(this);
  _searchPageId = 0;
  _itemGridCatalogWidget = null;
  _mode;
  get window() {
    return this._window;
  }
  get viewer() {
    return this._viewer;
  }
  get pageId() {
    return this._mode === CatalogPage.MODE_SEARCH ? CatalogNavigator.DUMMY_PAGE_ID_FOR_OFFER_SEARCH : this._pageId;
  }
  get layoutCode() {
    return this._layoutCode;
  }
  get offers() {
    return this._offers;
  }
  get localization() {
    return this._localization;
  }
  get links() {
    return this._localization.getLinks(this._layoutCode);
  }
  get hasLinks() {
    return this._localization.hasLinks(this._layoutCode);
  }
  get acceptSeasonCurrencyAsCredits() {
    return this._acceptSeasonCurrencyAsCredits;
  }
  get allowDragging() {
    return this._layoutCode !== "sold_ltd_items";
  }
  set searchPageId(searchPageId) {
    this._searchPageId = searchPageId;
  }
  get mode() {
    return this._mode;
  }
  get isBuilderPage() {
    return this._viewer.catalogType === CatalogType.BUILDER;
  }
  get selectedOffer() {
    return this._itemGridCatalogWidget?.selectedOffer ?? null;
  }
  selectOfferGridItem(offer) {
    if (offer.gridItem != null) {
      this._itemGridCatalogWidget?.select(offer.gridItem, true);
    }
  }
  refreshProductNames() {
    for (let widget of this._widgets)
      if (widget instanceof ProductViewCatalogWidget) {
        widget.refreshName();
      }
  }
  selectOffer(offerId) {
    if (this._itemGridCatalogWidget != null && offerId > -1)
      for (let offer of this._offers)
        if (offer.offerId === offerId) {
          this.selectOfferGridItem(offer);
        }
    if (this._window?.findChildByName(CatalogWidgetEnum.TROPHY) != null) {
      let inputText = this._window.findChildByName("input_text");
      inputText?.focus();
      inputText?.activate();
    }
  }
  dispose() {
    for (let widget of this._widgets) widget.dispose();
    this._widgets = [];
    this._itemGridCatalogWidget = null;
    this._localization.dispose();
    for (let offer of this._offers) offer.dispose();
    this._offers = [];
    this._window?.dispose();
    this._window = null;
    this._widgetEvents = new EventDispatcher(this);
    this._viewer = null;
    this._layout = null;
    this._pageId = 0;
    this._layoutCode = "";
    this._acceptSeasonCurrencyAsCredits = false;
  }
  init() {
    if (this.createWindow(this.layoutCode)) {
      this.createWidgets();
    }
  }
  closed() {
    for (let widget of this._widgets) widget.closed();
  }
  dispatchWidgetEvent(event) {
    return this._widgetEvents.dispatchEvent(event);
  }
  replaceOffers(offers, disposeOld = false) {
    if (disposeOld) for (let oldOffer of this._offers) oldOffer.dispose();
    this._offers = offers;
  }
  updateLimitedItemsLeft(offerId, itemsLeft) {
    for (let offer of this._offers)
      if (offer.offerId === offerId && offer.product != null) {
        offer.product.uniqueLimitedItemsLeft = itemsLeft;
        this._widgetEvents.dispatchEvent(new ProductOfferUpdatedEvent(offer));
        return;
      }
  }
  createWindow(layoutCode) {
    let catalog = this._viewer.catalog;
    if (layoutCode === "frontpage4") {
      layoutCode = "frontpage_featured";
    }
    let assetName = `${CatalogPage.LAYOUT_MAGIC_PREFIX}${layoutCode}`;
    if (this._viewer.viewerTags.indexOf("UBUNTU") > -1) {
      if (!catalog.assets.hasAsset(assetName)) {
        assetName = `old_${assetName}`;
      }
    } else {
      assetName = `old_${assetName}`;
    }
    let layoutAsset = catalog.assets.getAssetByName(assetName) ?? null;
    if (!(layoutAsset instanceof XmlAsset)) return false;
    let content = layoutAsset.content;
    return content instanceof xmlFactory
      ? ((this._layout = content),
        (this._window = catalog.windowManager.buildFromXML(this._layout)),
        this._window != null)
      : false;
  }
  createWidgets() {
    this.createWidgetsRecursion(this._window);
    this.initializeWidgets();
  }
  createWidgetsRecursion(parentWindow) {
    if (parentWindow != null)
      for (let i = 0; i < parentWindow.numChildren; i++) {
        let childWindow = parentWindow.getChildAt(i);
        if (childWindow != null) {
          this.createWidget(childWindow);
          this.createWidgetsRecursion(childWindow);
        }
      }
  }
  createWidget(widgetWindow) {
    switch (widgetWindow.name) {
      case CatalogWidgetEnum.ACTIVITY_POINT_DISPLAY:
        this._widgets.push(new ActivityPointDisplayCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.ADDON_BADGE_VIEW:
        this._widgets.push(new AddOnBadgeViewCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.BUILDER:
        this._widgets.push(new BuilderCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.BUILDER_ADDONS:
        this._widgets.push(new BuilderAddonsCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.BUILDER_LOYALTY:
        this._widgets.push(new BuilderLoyaltyCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.BUILDER_SUBSCRIPTION:
        this._widgets.push(new BuilderSubscriptionCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.BUNDLE_GRID_SCROLL:
        this._widgets.push(new BundleGridViewCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.BUNDLE_PURCHASE_EXTRA_INFO:
        this._widgets.push(new BundlePurchaseExtraInfoWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.ITEM_GRID:
        if (this._itemGridCatalogWidget == null) {
          this._itemGridCatalogWidget = new ItemGridCatalogWidget(
            widgetWindow,
            this._catalog.sessionDataManager,
            this._viewer.catalogType,
          );
          this._widgets.push(this._itemGridCatalogWidget);
        }
        break;
      case CatalogWidgetEnum.FIRST_PRODUCT_AUTO_SELECTOR:
        this._widgets.push(new FirstProductSelectorCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.CLUB_BUY:
        this._widgets.push(new ClubBuyCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.CLUB_GIFTS:
        if (this._catalog.clubGiftController != null) {
          this._widgets.push(new ClubGiftWidget(widgetWindow, this._catalog.clubGiftController, this._catalog));
        }
        break;
      case CatalogWidgetEnum.RECOLORABLE_FURNITURE:
        this._widgets.push(new RecolorableFurnitureCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.COLOUR_GRID:
        this._widgets.push(new ColourGridCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.FEATURED_ITEMS:
        this._widgets.push(new FeaturedItemsCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.BUY_GUILD:
        this._widgets.push(new BuyGuildWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.GUILD_BADGE_VIEW:
        if (this._catalog.groupMembershipsController != null) {
          this._widgets.push(new GuildBadgeViewCatalogWidget(widgetWindow, this._catalog.groupMembershipsController));
        }
        break;
      case CatalogWidgetEnum.GUILD_FORUM_SELECTOR:
        if (this._catalog.groupMembershipsController != null) {
          this._widgets.push(
            new GuildForumSelectorCatalogWidget(widgetWindow, this._catalog.groupMembershipsController),
          );
        }
        break;
      case CatalogWidgetEnum.GUILD_SELECTOR:
        if (this._catalog.groupMembershipsController != null) {
          this._widgets.push(new GuildSelectorCatalogWidget(widgetWindow, this._catalog.groupMembershipsController));
        }
        break;
      case CatalogWidgetEnum.MARKET_PLACE:
        this._widgets.push(new MarketPlaceCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.MARKET_PLACE_OWN_ITEMS:
        this._widgets.push(new MarketPlaceOwnItemsCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.MARKETPLACE_PRIVATE:
        this._widgets.push(new PrivateMarketPlaceOffersCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.LOYALTY_VIP_BUY:
        this._widgets.push(new LoyaltyVipBuyCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.MAD_MONEY:
        this._widgets.push(new MadMoneyCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.NEW_PETS:
        this._widgets.push(new NewPetsCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.PET_PREVIEW:
        this._widgets.push(new PetPreviewCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.PETS:
        this._widgets.push(new PetsCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.PURCHASE:
        this._widgets.push(new PurchaseCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.RECYCLER:
        this._widgets.push(new RecyclerCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.RECYCLER_PRIZES:
        this._widgets.push(new RecyclerPrizesCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.REDEEM_ITEM_CODE:
        this._widgets.push(new RedeemItemCodeCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.ROOMADS:
        this._widgets.push(new RoomAdsCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.ROOM_PREVIEW:
        this._widgets.push(new RoomPreviewCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.PRODUCT_VIEW:
        this._widgets.push(new ProductViewCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.SINGLE_VIEW:
        this._widgets.push(new SingleViewCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.SIMPLE_PRICE:
        this._widgets.push(new SimplePriceCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.SOLD_LIMITED_ITEMS:
        this._widgets.push(new SoldLtdItemsCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.SONG_DISK_PRODUCT_VIEW:
        this._widgets.push(new SongDiskProductViewCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.SPACES_NEW:
        this._widgets.push(
          new SpacesNewCatalogWidget(widgetWindow, this._catalog.sessionDataManager, this._viewer.catalogType),
        );
        break;
      case CatalogWidgetEnum.SPINNER:
        this._widgets.push(new SpinnerCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.SPECIAL_INFO:
        this._widgets.push(new SpecialInfoWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.TEXT_INPUT:
        this._widgets.push(new TextInputCatalogWidget(widgetWindow));
        break;
      case CatalogWidgetEnum.TOTAL_PRICE:
        this._widgets.push(new TotalPriceWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.TRAX_PREVIEW:
        this._widgets.push(new TraxPreviewCatalogWidget(widgetWindow, this._catalog.soundManager));
        break;
      case CatalogWidgetEnum.TROPHY:
        this._widgets.push(new TrophyCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.LIMITED_ITEM:
        this._widgets.push(new UniqueLimitedItemWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.USER_BADGE_SELECTOR:
        this._widgets.push(new UserBadgeSelectorCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.VIP_BUY:
        this._widgets.push(new VipBuyCatalogWidget(widgetWindow, this._catalog));
        break;
      case CatalogWidgetEnum.VIP_GIFT:
        this._widgets.push(new VipBuyCatalogWidget(widgetWindow, this._catalog, true));
        break;
      case CatalogWidgetEnum.WARNING:
        this._widgets.push(new WarningCatalogWidget(widgetWindow));
        break;
    }
  }
  initializeWidgets() {
    let failedWidgets = [];
    if (this._layoutCode === "default_3x3_color_grouping") {
      let itemGrid = this._window.findChildByName(CatalogWidgetEnum.ITEM_GRID);
      let gridGap = 3;
      itemGrid.height = 64 - gridGap;
      let colourGrid = this._window.findChildByName(CatalogWidgetEnum.COLOUR_GRID);
      colourGrid.visible = true;
      colourGrid.width = 360;
      colourGrid.x = itemGrid.x;
      colourGrid.y = itemGrid.y + itemGrid.height + gridGap;
      colourGrid.height = 91;
      this._widgets.push(new ColourGridCatalogWidget(colourGrid));
    }
    for (let widget of this._widgets) {
      widget.page = this;
      widget.events = this._widgetEvents;
      if (!widget.init()) {
        failedWidgets.push(widget);
      }
    }
    this.removeWidgets(failedWidgets);
    this.initializeLocalizations();
    this._widgetEvents.dispatchEvent(new CatalogWidgetEvent(CatalogWidgetEventEnum.WIDGETS_INITIALIZED));
  }
  initializeLocalizations() {
    if (this._window == null) return;
    let localizationCatalogWidget = new LocalizationCatalogWidget(this._window, this._catalog);
    this._widgets.push(localizationCatalogWidget);
    localizationCatalogWidget.page = this;
    localizationCatalogWidget.events = this._widgetEvents;
    localizationCatalogWidget.init();
  }
  removeWidgets(widgetsToRemove) {
    if (!(widgetsToRemove.length === 0 || this._window == null)) {
      for (let existingWidget of this._widgets)
        if (existingWidget.window != null) {
          for (let removedWidget of widgetsToRemove)
            if (removedWidget.window != null && removedWidget.window.getChildIndex(existingWidget.window) >= 0) {
              if (widgetsToRemove.indexOf(existingWidget) < 0) {
                widgetsToRemove.push(existingWidget);
              }
              break;
            }
        }
      for (let widget of widgetsToRemove) {
        if (widget.window != null) {
          this._window.removeChild(widget.window);
          widget.window.dispose();
        }
        let index = this._widgets.indexOf(widget);
        if (index >= 0) {
          this._widgets.splice(index, 1);
        }
        widget.dispose();
      }
    }
  }
};
