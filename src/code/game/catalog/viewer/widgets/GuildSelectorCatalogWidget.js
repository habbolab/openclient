var GuildSelectorCatalogWidget = class GuildSelectorCatalogWidget extends CatalogWidget {
  constructor(t, guildMembershipsController) {
    super(t);
    this._guildMembershipsController = guildMembershipsController;
  }
  static {
    __name(this, "GuildSelectorCatalogWidget");
  }
  static CATALOG_PAGE_LAYOUT_WIDGET_NAME = "guild_selector";
  static GUILD_SELECTOR_WIDGET_ITEM = "guild_selector_widget_item";
  static GUILD_COLORS_BMP_BORDER_COLOR = 0;
  static GUILD_COLORS_BMP_BORDER_WIDTH = 1;
  static GUILD_COLORS_BMP_HEIGHT = 14;
  static GUILD_COLORS_BMP_WIDTH = 21;
  _guildDropMenu = null;
  _groupMemberships = [];
  _guildSelector = null;
  _membersOnlyInfo = null;
  _selection = -1;
  dispose() {
    if (!this.disposed) {
      this.events?.removeEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
      this.page?.dispatchWidgetEvent?.(
        new CatalogWidgetGuildSelectedEvent(CatalogWidgetGuildSelectedEvent.NO_GUILD_SELECTED, "", "", ""),
      );
      if (this._guildDropMenu != null) {
        this._guildDropMenu.procedure = null;
        this._guildDropMenu = null;
      }
      this._guildSelector = null;
      this._membersOnlyInfo = null;
      if (this._guildMembershipsController != null) {
        this._guildMembershipsController.unregisterGuildSelectorWidget(this);
        this._guildMembershipsController = null;
      }
    }
    super.dispose();
  }
  init() {
    return super.init()
      ? (this.events?.addEventListener?.(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized),
        this.attachWidgetView(CatalogWidgetEnum.GUILD_SELECTOR),
        (this._guildSelector = this.window?.findChildByName("guild_selector") ?? null),
        (this._membersOnlyInfo = this.window?.findChildByName("members_only") ?? null),
        (this.window?.findChildByName("find_groups_button") ?? null)?.addEventListener?.(
          WindowMouseEvent.CLICK,
          this.onFindGroups,
        ),
        (this._guildDropMenu = this._window?.findChildByName(
          GuildSelectorCatalogWidget.CATALOG_PAGE_LAYOUT_WIDGET_NAME,
        )),
        this._guildDropMenu != null && (this._guildDropMenu.procedure = this.dropMenuEventProc),
        this._guildSelector != null && (this._guildSelector.visible = false),
        this._membersOnlyInfo != null && (this._membersOnlyInfo.visible = false),
        true)
      : false;
  }
  populateAndSelectFavorite(groupMemberships) {
    let favouriteIndex = -1;
    this._groupMemberships = this.filterGroupMemberships(groupMemberships);
    let hasGroups = groupMemberships.length > 0;
    this.events?.dispatchEvent?.(new CatalogWidgetToggleEvent(CatalogWidgetEnum.PURCHASE, hasGroups));
    if (this._guildSelector != null) {
      this._guildSelector.visible = hasGroups;
    }
    if (this._membersOnlyInfo != null) {
      this._membersOnlyInfo.visible = !hasGroups;
    }
    let numMenuItems = this._guildDropMenu?.numMenuItems ?? 0;
    for (let i = 0; i < numMenuItems; i++) this._guildDropMenu?.removeMenuItemAt(0);
    for (let i = 0; i < this._groupMemberships.length; i++) {
      let groupEntryData = this._groupMemberships[i];
      this._guildDropMenu?.addMenuItem(this.createDropmenuItemWindow(groupEntryData));
      if (groupEntryData.favourite) {
        favouriteIndex = i;
      }
    }
    if (this._guildDropMenu != null) {
      if (this._selection === -1) {
        if (favouriteIndex !== -1) {
          this._guildDropMenu.selection = favouriteIndex;
        } else {
          if (this._guildDropMenu.numMenuItems > 0) {
            this._guildDropMenu.selection = 0;
          }
        }
      } else {
        this._guildDropMenu.selection = this._selection;
      }
    }
  }
  selectFirstOffer() {
    if (this.page != null && this.page.offers.length > 0) {
      this.page.selectOffer(this.page.offers[0].offerId);
    }
  }
  filterGroupMemberships(groupMemberships) {
    return groupMemberships;
  }
  selectGroup(groupEntryData) {
    this.page?.dispatchWidgetEvent?.(
      new CatalogWidgetGuildSelectedEvent(
        groupEntryData.groupId,
        groupEntryData.primaryColor,
        groupEntryData.secondaryColor,
        groupEntryData.badgeCode,
      ),
    );
    this.page?.dispatchWidgetEvent?.(
      new SetRoomPreviewerStuffDataEvent(
        this.getPreviewerStuffData(
          groupEntryData.groupId,
          groupEntryData.primaryColor,
          groupEntryData.secondaryColor,
          groupEntryData.badgeCode,
        ),
      ),
    );
    this.events?.dispatchEvent?.(new SetExtraPurchaseParameterEvent(groupEntryData.groupId.toString()));
  }
  onWidgetsInitialized = __name((event) => {
    this._guildMembershipsController?.registerGuildSelectorWidget(this);
    this.events?.dispatchEvent?.(new CatalogWidgetEvent(CatalogWidgetEventEnum.EXTRA_PARAM_REQUIRED_FOR_BUY));
  }, "onWidgetsInitialized");
  dropMenuEventProc = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_SELECTED && this._guildDropMenu != null) {
      this.selectFromDropList(this._guildDropMenu.selection);
      this._selection = this._guildDropMenu.selection;
    }
  }, "dropMenuEventProc");
  selectFromDropList(index) {
    if (index > -1) {
      let groupEntryData = this._groupMemberships[index];
      if (groupEntryData != null) {
        this.selectGroup(groupEntryData);
      }
    }
  }
  createGuildColorsBitmap(primaryColor, secondaryColor) {
    let bitmapData = new BitmapData(
      GuildSelectorCatalogWidget.GUILD_COLORS_BMP_WIDTH,
      GuildSelectorCatalogWidget.GUILD_COLORS_BMP_HEIGHT,
      false,
      GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_COLOR,
    );
    let middleX = Math.floor(bitmapData.width / 2) + 1;
    let flashRectangle = new FlashRectangle();
    flashRectangle.left = GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    flashRectangle.top = GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    flashRectangle.right = middleX;
    flashRectangle.bottom = bitmapData.height - GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    let flashRectangle2 = new FlashRectangle();
    flashRectangle2.left = middleX;
    flashRectangle2.top = GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    flashRectangle2.right = bitmapData.width - GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    flashRectangle2.bottom = bitmapData.height - GuildSelectorCatalogWidget.GUILD_COLORS_BMP_BORDER_WIDTH;
    bitmapData.fillRect(flashRectangle, primaryColor);
    bitmapData.fillRect(flashRectangle2, secondaryColor);
    return bitmapData;
  }
  createDropmenuItemWindow(groupEntryData) {
    let catalog = this.page?.viewer.catalog;
    let guildColorsBitmap = this.createGuildColorsBitmap(
      parseInt(groupEntryData.primaryColor, 16),
      parseInt(groupEntryData.secondaryColor, 16),
    );
    let content =
      catalog?.assets.getAssetByName(GuildSelectorCatalogWidget.GUILD_SELECTOR_WIDGET_ITEM)?.content ?? null;
    let itemWindow = content != null ? catalog?.windowManager.buildFromXML(content) : null;
    if (itemWindow == null) throw new Error("Guild selector item template is missing.");
    let childByName = itemWindow.findChildByName("guild_colors");
    let childByName2 = itemWindow.findChildByName("guild_name");
    if (childByName != null) {
      childByName.bitmap = guildColorsBitmap;
    }
    if (childByName2 != null) {
      childByName2.caption = groupEntryData.groupName;
    }
    return itemWindow;
  }
  onFindGroups = __name((event) => {
    this.page?.viewer.catalog?.navigator?.performGuildBaseSearch();
  }, "onFindGroups");
  getPreviewerStuffData(groupId, primaryColor, secondaryColor, badgeCode) {
    let stuffArray = ["0", groupId.toString(), badgeCode, primaryColor, secondaryColor];
    let stringArrayStuffData = new StringArrayStuffData();
    stringArrayStuffData.setArray(stuffArray);
    return stringArrayStuffData;
  }
};
