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
  updateArrowPos = __name((e) => {
    let childByName = this._selectedLayout?.view?.findChildByName("select_arrow");
    if (childByName == null) return;
    let r = 0;
    let a = 15;
    let s = Math.abs(childByName.y - r) < 2 || Math.abs(childByName.y - a) < 2 ? 1 : 2;
    childByName.y += this._arrowMovingDown ? s : -s;
    if (childByName.y < r) {
      this._arrowMovingDown = true;
      childByName.y = r + 1;
    } else {
      if (childByName.y > a) {
        this._arrowMovingDown = false;
        childByName.y = a - 1;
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
    let e = NavigatorUtil.getLocationRelativeTo(this._content.desktop, this._content.width, this._content.height);
    this._content.x = e.x;
    this._content.y = e.y;
  }
  static addMouseClickListener(windowModel, callback) {
    if (windowModel != null) {
      windowModel.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      windowModel.addEventListener(WindowMouseEvent.CLICK, callback);
    }
  }
  prepareCategorySelection() {
    this._categoriesList = this._content?.findChildByName("categories_list");
    let e = [];
    this._selectableAndVisibleCategories = [];
    for (let t of this._navigator?.data.visibleCategories ?? [])
      if (!t.automatic && (!t.staffOnly || this._navigator?.sessionData.hasSecurity(SecurityLevelEnum.COMMUNITY))) {
        this._selectableAndVisibleCategories.push(t);
        e.push(t.visibleName);
      }
    this._categoriesList?.populate(e);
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
  refreshMaxVisitors(e) {
    this._maxVisitors = this._content?.findChildByName("visitors_list");
    let t = [];
    for (let i = 10; i <= e; i += 5) t.push(`${i}`);
    this._maxVisitors?.populate(t);
    if (this._maxVisitors != null) {
      this._maxVisitors.selection = 0;
    }
  }
  refreshSelection() {
    for (let e of this._layouts) {
      if (e.view == null) continue;
      let t = e === this._selectedLayout;
      e.view.findChildByName("bg_sel").visible = t;
      e.view.findChildByName("bg_unsel").visible = !t;
      let childByName = e.view.findChildByName("tile_size_txt");
      if (childByName != null) {
        childByName.textColor = t ? 4294967295 : 4278190080;
        childByName.color = t ? 4285432196 : 4291546059;
      }
      this._navigator?.refreshButton(e.view, "tile_icon_black", !t, null, 0);
      this._navigator?.refreshButton(e.view, "tile_icon_white", t, null, 0);
      this._navigator?.refreshButton(e.view, "select_arrow", t, null, 0);
    }
  }
  refreshRoomThumbnails() {
    if (this._list == null || this._navigator == null) return;
    for (; this._list.numListItems > 0;) this._list.removeListItemAt(0)?.destroy();
    for (let a of this._layouts) {
      a.view?.destroy();
      a.view = null;
    }
    let e = 0;
    let t = null;
    for (let i = 0; i < this._layouts.length; i++) {
      let s = this._layouts[i];
      if (this.isAllowed(s, false)) {
        if (e === 0) {
          t = this.getRow();
          this._list.addListItem(t);
        }
        if (t != null) {
          this.addThumbnail(t, s, e % 2 === 0);
        }
        e = e === 0 ? 1 : 0;
      }
    }
    this.refreshSelection();
    let r = null;
    if (
      this._navigator.sessionData.clubLevel < HabboClubLevelEnum.VIP &&
      !this._navigator.getBoolean("habbo_club_buy_disabled")
    ) {
      r = "roc_vip_promo";
    }
    if (r != null) {
      let xmlWindow = this._navigator.getXmlWindow(r);
      if (xmlWindow != null) {
        let childByName = xmlWindow.findChildByName("link");
        RoomCreateViewCtrl.addMouseClickListener(childByName, this.onHcMoreClick);
        this._list.addListItem(xmlWindow);
      }
    }
  }
  addThumbnail(e, roomLayout, r) {
    let xmlWindow = this._navigator?.getXmlWindow("roc_room_thumbnail");
    if (xmlWindow == null) throw new Error("Failed to build roc_room_thumbnail");
    xmlWindow.tags.push(roomLayout.name);
    if (!r) {
      xmlWindow.x = xmlWindow.width;
    }
    RoomCreateViewCtrl.addMouseClickListener(xmlWindow, this.onContPicClick);
    let childByName = xmlWindow.findChildByName("bg_pic");
    if (childByName != null) {
      childByName.assetUri = `\${image.library.url}newroom/model_${roomLayout.name}.png`;
    }
    e.addChild(xmlWindow);
    e.width = 2 * xmlWindow.width;
    e.height = xmlWindow.height;
    roomLayout.view = xmlWindow;
    let childByName2 = xmlWindow.findChildByName("tile_size_txt");
    if (childByName2 != null) {
      childByName2.text = `${roomLayout.tileSize} ${this._navigator?.getText("navigator.createroom.tilesize") ?? ""}`;
    }
    let childByName3 = xmlWindow.findChildByName("club_icon");
    if (childByName3 != null) {
      childByName3.visible =
        roomLayout.requiredClubLevel === HabboClubLevelEnum.CLUB ||
        roomLayout.requiredClubLevel === HabboClubLevelEnum.VIP;
    }
  }
  isAllowed(roomLayout, t = true) {
    switch (roomLayout.requiredClubLevel) {
      case HabboClubLevelEnum.NO_CLUB:
        return true;
      case HabboClubLevelEnum.CLUB:
        return !t || !!this._navigator?.sessionData.hasClub;
      case HabboClubLevelEnum.VIP:
        return !t || !!this._navigator?.sessionData.hasVip;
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
  findLayout(e) {
    return this._layouts.find((t) => t.name === e) ?? this._layouts[0];
  }
  onContPicClick = __name((e) => {
    let target = e.target;
    if (target != null) {
      this.onChooseLayout(e, target);
    }
  }, "onContPicClick");
  onCancelButtonClick = __name((e) => {
    this.close();
  }, "onCancelButtonClick");
  onHcMoreClick = __name((e) => {
    this._navigator?.openCatalogClubPage("RoomCreateViewCtrl");
  }, "onHcMoreClick");
  onCreateButtonClick = __name((e) => {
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
    let text2 = this._roomDescInput?.getText() ?? "";
    let a = `model_${this._selectedLayout.name}`;
    let s = this._maxVisitors.enumerateSelection()[this._maxVisitors.selection];
    let o = parseInt(typeof s == "string" ? s : "10", 10);
    let d = 0;
    for (let i = 0; i < this._selectableAndVisibleCategories.length; i++) {
      let l = this._selectableAndVisibleCategories[i];
      if (this._categoriesList.selection === i) {
        d = l.nodeId;
        break;
      }
    }
    let selection = this._tradeSettings.selection;
    this._navigator.send(new CreateFlatMessageComposer(text, text2, a, d, o, selection));
  }, "onCreateButtonClick");
  close() {
    if (this._content != null) {
      this._content.visible = false;
    }
    this._arrowTimer?.reset();
  }
};
