var RoomCreateViewCtrl = class RoomCreateViewCtrl {
  constructor(navigator) {
    this._navigator = navigator;
    this._arrowTimer = new Timer(100);
    this._arrowTimer.addEventListener(TimerEvent.TIMER, this.updateArrowPos);
    this.initLayouts();
  }
  static {
    __name(this, "RoomCreateViewCtrl");
  }
  static ROOM_LIMIT_HC = 75;
  static ROOM_LIMIT_NON_SUBSCRIBER = 50;
  _content = null;
  _list = null;
  _layouts = [];
  _selectedLayout = null;
  _arrowTimer = null;
  _arrowMovingDown = true;
  _roomNameInput = null;
  _roomDescInput = null;
  _categoriesList = null;
  _maxVisitors = null;
  _tradeSettings = null;
  _selectableAndVisibleCategories = [];
  dispose() {
    if (this._arrowTimer != null) {
      this._arrowTimer.removeEventListener(TimerEvent.TIMER, this.updateArrowPos);
      this._arrowTimer.reset();
      this._arrowTimer = null;
    }
  }
  hide() {
    if (this._content != null) {
      this._content.visible = false;
    }
  }
  show() {
    this.prepare();
    if (this._content != null) {
      this._content.visible = true;
      this.refresh();
      this._content.activate();
      this._arrowTimer?.start();
    }
  }
  refresh() {
    this._roomNameInput?.goBackToInitialState();
    if (this._roomNameInput?.input != null) {
      this._roomNameInput.input.textBackgroundColor = 4294967295;
    }
    this._roomDescInput?.goBackToInitialState();
    if (this._roomDescInput?.input != null) {
      this._roomDescInput.input.textBackgroundColor = 4294967295;
    }
    if (this._tradeSettings != null) {
      this._tradeSettings.selection = 0;
    }
    if (this._categoriesList != null) {
      this._categoriesList.selection = 0;
    }
    this._selectedLayout = this._layouts[0] ?? null;
    this.refreshRoomThumbnails();
    if (this._navigator?.sessionData.hasVip) {
      this.refreshMaxVisitors(RoomCreateViewCtrl.ROOM_LIMIT_HC);
    } else {
      this.refreshMaxVisitors(RoomCreateViewCtrl.ROOM_LIMIT_NON_SUBSCRIBER);
    }
    this.refreshSelection();
  }
  initLayouts() {
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 104, "a"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 94, "b"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 36, "c"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 84, "d"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 80, "e"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 80, "f"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 416, "i"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 320, "j"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 448, "k"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 352, "l"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 384, "m"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.NO_CLUB, 372, "n"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 80, "g"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 74, "h"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 416, "o"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 352, "p"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 304, "q"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 336, "r"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 748, "u"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.CLUB, 438, "v"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 540, "t"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 512, "w"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 396, "x"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 440, "y"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 456, "z"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 208, "0"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 1009, "1"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 1044, "2"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 183, "3"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 254, "4"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 1024, "5"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 801, "6"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 354, "7"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 888, "8"));
    this._layouts.push(new RoomLayout(HabboClubLevelEnum.VIP, 926, "9"));
    this._layouts.push(new RoomLayout(-1, 2500, "snowwar1"));
    this._layouts.push(new RoomLayout(-1, 2500, "snowwar2"));
  }
  updateArrowPos = __name((event) => {
    let selectArrow = this._selectedLayout?.view?.findChildByName("select_arrow");
    if (selectArrow == null) return;
    let minY = 0;
    let maxY = 15;
    let step = Math.abs(selectArrow.y - minY) < 2 || Math.abs(selectArrow.y - maxY) < 2 ? 1 : 2;
    selectArrow.y += this._arrowMovingDown ? step : -step;
    if (selectArrow.y < minY) {
      this._arrowMovingDown = true;
      selectArrow.y = minY + 1;
    } else {
      if (selectArrow.y > maxY) {
        this._arrowMovingDown = false;
        selectArrow.y = maxY - 1;
      }
    }
  }, "updateArrowPos");
  prepare() {
    if (this._content != null || this._navigator == null) return;
    this._content = this._navigator.getXmlWindow("roc_create_room");
    this._list = this._content?.findChildByName("layout_item_list");
    if (this._content == null || this._list == null) throw new Error("Failed to build roc_create_room");
    this.refreshRoomThumbnails();
    RoomCreateViewCtrl.addMouseClickListener(this.getCreateButton(), this.onCreateButtonClick);
    RoomCreateViewCtrl.addMouseClickListener(this.getCancelButton(), this.onCancelButtonClick);
    RoomCreateViewCtrl.addMouseClickListener(this._content.findChildByTag("close"), this.onCancelButtonClick);
    this._roomNameInput = new TextFieldManager(
      this._navigator,
      this._content.findChildByName("room_name_input"),
      25,
      null,
      this._navigator.getText("navigator.createroom.roomnameinfo"),
    );
    this._roomDescInput = new TextFieldManager(
      this._navigator,
      this._content.findChildByName("room_desc_input"),
      128,
      null,
      this._navigator.getText("navigator.createroom.roomdescinfo"),
    );
    this.prepareCategorySelection();
    this.prepareTradeModeSelection();
    this.refreshMaxVisitors(50);
    let location = NavigatorUtil.getLocationRelativeTo(
      this._content.desktop,
      this._content.width,
      this._content.height,
    );
    this._content.x = location.x;
    this._content.y = location.y;
  }
  static addMouseClickListener(windowModel, callback) {
    if (windowModel != null) {
      windowModel.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      windowModel.addEventListener(WindowMouseEvent.CLICK, callback);
    }
  }
  prepareCategorySelection() {
    this._categoriesList = this._content?.findChildByName("categories_list");
    let categoryNames = [];
    this._selectableAndVisibleCategories = [];
    for (let category of this._navigator?.data.visibleCategories ?? [])
      if (
        !category.automatic &&
        (!category.staffOnly || this._navigator?.sessionData.hasSecurity(SecurityLevelEnum.COMMUNITY))
      ) {
        this._selectableAndVisibleCategories.push(category);
        categoryNames.push(category.visibleName);
      }
    this._categoriesList?.populate(categoryNames);
    if (this._categoriesList != null) {
      this._categoriesList.selection = 0;
    }
  }
  prepareTradeModeSelection() {
    this._tradeSettings = this._content?.findChildByName("trade_settings_list");
    this._tradeSettings?.populate([
      "${navigator.roomsettings.trade_not_allowed}",
      "${navigator.roomsettings.trade_not_with_Controller}",
      "${navigator.roomsettings.trade_allowed}",
    ]);
    if (this._tradeSettings != null) {
      this._tradeSettings.selection = 0;
    }
  }
  refreshMaxVisitors(visitorLimit) {
    this._maxVisitors = this._content?.findChildByName("visitors_list");
    let visitorOptions = [];
    for (let i = 10; i <= visitorLimit; i += 5) visitorOptions.push(`${i}`);
    this._maxVisitors?.populate(visitorOptions);
    if (this._maxVisitors != null) {
      this._maxVisitors.selection = 0;
    }
  }
  refreshSelection() {
    for (let layout of this._layouts) {
      if (layout.view == null) continue;
      let isSelected = layout === this._selectedLayout;
      layout.view.findChildByName("bg_sel").visible = isSelected;
      layout.view.findChildByName("bg_unsel").visible = !isSelected;
      let tileSizeText = layout.view.findChildByName("tile_size_txt");
      if (tileSizeText != null) {
        tileSizeText.textColor = isSelected ? 4294967295 : 4278190080;
        tileSizeText.color = isSelected ? 4285432196 : 4291546059;
      }
      this._navigator?.refreshButton(layout.view, "tile_icon_black", !isSelected, null, 0);
      this._navigator?.refreshButton(layout.view, "tile_icon_white", isSelected, null, 0);
      this._navigator?.refreshButton(layout.view, "select_arrow", isSelected, null, 0);
    }
  }
  refreshRoomThumbnails() {
    if (this._list == null || this._navigator == null) return;
    for (; this._list.numListItems > 0;) this._list.removeListItemAt(0)?.destroy();
    for (let layout of this._layouts) {
      layout.view?.destroy();
      layout.view = null;
    }
    let columnIndex = 0;
    let row = null;
    for (let i = 0; i < this._layouts.length; i++) {
      let roomLayout = this._layouts[i];
      if (this.isAllowed(roomLayout, false)) {
        if (columnIndex === 0) {
          row = this.getRow();
          this._list.addListItem(row);
        }
        if (row != null) {
          this.addThumbnail(row, roomLayout, columnIndex % 2 === 0);
        }
        columnIndex = columnIndex === 0 ? 1 : 0;
      }
    }
    this.refreshSelection();
    let promoWindowName = null;
    if (
      this._navigator.sessionData.clubLevel < HabboClubLevelEnum.VIP &&
      !this._navigator.getBoolean("habbo_club_buy_disabled")
    ) {
      promoWindowName = "roc_vip_promo";
    }
    if (promoWindowName != null) {
      let xmlWindow = this._navigator.getXmlWindow(promoWindowName);
      if (xmlWindow != null) {
        let link = xmlWindow.findChildByName("link");
        RoomCreateViewCtrl.addMouseClickListener(link, this.onHcMoreClick);
        this._list.addListItem(xmlWindow);
      }
    }
  }
  addThumbnail(row, roomLayout, isLeftColumn) {
    let xmlWindow = this._navigator?.getXmlWindow("roc_room_thumbnail");
    if (xmlWindow == null) throw new Error("Failed to build roc_room_thumbnail");
    xmlWindow.tags.push(roomLayout.name);
    if (!isLeftColumn) {
      xmlWindow.x = xmlWindow.width;
    }
    RoomCreateViewCtrl.addMouseClickListener(xmlWindow, this.onContPicClick);
    let backgroundPic = xmlWindow.findChildByName("bg_pic");
    if (backgroundPic != null) {
      backgroundPic.assetUri = `\${image.library.url}newroom/model_${roomLayout.name}.png`;
    }
    row.addChild(xmlWindow);
    row.width = 2 * xmlWindow.width;
    row.height = xmlWindow.height;
    roomLayout.view = xmlWindow;
    let tileSizeText = xmlWindow.findChildByName("tile_size_txt");
    if (tileSizeText != null) {
      tileSizeText.text = `${roomLayout.tileSize} ${this._navigator?.getText("navigator.createroom.tilesize") ?? ""}`;
    }
    let clubIcon = xmlWindow.findChildByName("club_icon");
    if (clubIcon != null) {
      clubIcon.visible =
        roomLayout.requiredClubLevel === HabboClubLevelEnum.CLUB ||
        roomLayout.requiredClubLevel === HabboClubLevelEnum.VIP;
    }
  }
  isAllowed(roomLayout, enforceMembership = true) {
    switch (roomLayout.requiredClubLevel) {
      case HabboClubLevelEnum.NO_CLUB:
        return true;
      case HabboClubLevelEnum.CLUB:
        return !enforceMembership || !!this._navigator?.sessionData.hasClub;
      case HabboClubLevelEnum.VIP:
        return !enforceMembership || !!this._navigator?.sessionData.hasVip;
      default:
        return !!this._navigator?.sessionData.hasSecurity(SecurityLevelEnum.EMPLOYEE);
    }
  }
  getRow() {
    let window = this._navigator?.windowManager.createWindow(
      "",
      "",
      HabboWindowType.CONTAINER,
      HabboWindowStyle.DEFAULT,
      HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(0, 0, 100, 300),
      null,
      0,
    );
    if (window == null) throw new Error("Failed to create room create row");
    return window;
  }
  isMandatoryFieldsFilled() {
    return this._roomNameInput?.checkMandatory(this._navigator?.getText("navigator.createroom.nameerr") ?? "") ?? false;
  }
  getCreateButton() {
    return this._content?.findChildByName("create_button");
  }
  getCancelButton() {
    return this._content?.findChildByName("back_button");
  }
  onChooseLayout(windowEvent, windowModel) {
    let layout = this.getLayout(windowModel);
    if (this.isAllowed(layout, true)) {
      this._selectedLayout = layout;
      this.refreshSelection();
    } else {
      this._navigator?.openCatalogClubPage("RoomCreateViewCtrl");
    }
  }
  getLayout(windowModel) {
    return this.findLayout(windowModel.tags[0] ?? "");
  }
  findLayout(name) {
    return this._layouts.find((layout) => layout.name === name) ?? this._layouts[0];
  }
  onContPicClick = __name((event) => {
    let target = event.target;
    if (target != null) {
      this.onChooseLayout(event, target);
    }
  }, "onContPicClick");
  onCancelButtonClick = __name((event) => {
    this.close();
  }, "onCancelButtonClick");
  onHcMoreClick = __name((event) => {
    this._navigator?.openCatalogClubPage("RoomCreateViewCtrl");
  }, "onHcMoreClick");
  onCreateButtonClick = __name((event) => {
    if (
      this._navigator == null ||
      this._selectedLayout == null ||
      this._maxVisitors == null ||
      this._tradeSettings == null ||
      this._categoriesList == null ||
      !this.isMandatoryFieldsFilled()
    )
      return;
    let text = this._roomNameInput?.getText() ?? "";
    let description = this._roomDescInput?.getText() ?? "";
    let modelName = `model_${this._selectedLayout.name}`;
    let selectedVisitors = this._maxVisitors.enumerateSelection()[this._maxVisitors.selection];
    let maxVisitorCount = parseInt(typeof selectedVisitors == "string" ? selectedVisitors : "10", 10);
    let categoryId = 0;
    for (let i = 0; i < this._selectableAndVisibleCategories.length; i++) {
      let category = this._selectableAndVisibleCategories[i];
      if (this._categoriesList.selection === i) {
        categoryId = category.nodeId;
        break;
      }
    }
    let selection = this._tradeSettings.selection;
    this._navigator.send(
      new CreateFlatMessageComposer(text, description, modelName, categoryId, maxVisitorCount, selection),
    );
  }, "onCreateButtonClick");
  close() {
    if (this._content != null) {
      this._content.visible = false;
    }
    this._arrowTimer?.reset();
  }
};
