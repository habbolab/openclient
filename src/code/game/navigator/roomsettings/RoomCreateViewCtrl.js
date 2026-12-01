var RoomCreateViewCtrl = class RoomCreateViewCtrl {
  constructor(e) {
    this._navigator = e;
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
    let t = this._selectedLayout?.view?.findChildByName("select_arrow");
    if (t == null) return;
    let r = 0;
    let a = 15;
    let s = Math.abs(t.y - r) < 2 || Math.abs(t.y - a) < 2 ? 1 : 2;
    t.y += this._arrowMovingDown ? s : -s;
    if (t.y < r) {
      this._arrowMovingDown = true;
      t.y = r + 1;
    } else {
      if (t.y > a) {
        this._arrowMovingDown = false;
        t.y = a - 1;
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
  static addMouseClickListener(e, t) {
    if (e != null) {
      e.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      e.addEventListener(WindowMouseEvent.CLICK, t);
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
    for (let r = 10; r <= e; r += 5) t.push(`${r}`);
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
      let r = e.view.findChildByName("tile_size_txt");
      if (r != null) {
        r.textColor = t ? 4294967295 : 4278190080;
        r.color = t ? 4285432196 : 4291546059;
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
    for (let a = 0; a < this._layouts.length; a++) {
      let s = this._layouts[a];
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
      let a = this._navigator.getXmlWindow(r);
      if (a != null) {
        let s = a.findChildByName("link");
        RoomCreateViewCtrl.addMouseClickListener(s, this.onHcMoreClick);
        this._list.addListItem(a);
      }
    }
  }
  addThumbnail(e, t, r) {
    let a = this._navigator?.getXmlWindow("roc_room_thumbnail");
    if (a == null) throw new Error("Failed to build roc_room_thumbnail");
    a.tags.push(t.name);
    if (!r) {
      a.x = a.width;
    }
    RoomCreateViewCtrl.addMouseClickListener(a, this.onContPicClick);
    let s = a.findChildByName("bg_pic");
    if (s != null) {
      s.assetUri = `\${image.library.url}newroom/model_${t.name}.png`;
    }
    e.addChild(a);
    e.width = 2 * a.width;
    e.height = a.height;
    t.view = a;
    let o = a.findChildByName("tile_size_txt");
    if (o != null) {
      o.text = `${t.tileSize} ${this._navigator?.getText("navigator.createroom.tilesize") ?? ""}`;
    }
    let d = a.findChildByName("club_icon");
    if (d != null) {
      d.visible = t.requiredClubLevel === HabboClubLevelEnum.CLUB || t.requiredClubLevel === HabboClubLevelEnum.VIP;
    }
  }
  isAllowed(e, t = true) {
    switch (e.requiredClubLevel) {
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
    let e = this._navigator?.windowManager.createWindow(
      "",
      "",
      HabboWindowType.CONTAINER,
      HabboWindowStyle.DEFAULT,
      HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT,
      new FlashRectangle(0, 0, 100, 300),
      null,
      0,
    );
    if (e == null) throw new Error("Failed to create room create row");
    return e;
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
  onChooseLayout(e, t) {
    let r = this.getLayout(t);
    if (this.isAllowed(r, true)) {
      this._selectedLayout = r;
      this.refreshSelection();
    } else {
      this._navigator?.openCatalogClubPage("RoomCreateViewCtrl");
    }
  }
  getLayout(e) {
    return this.findLayout(e.tags[0] ?? "");
  }
  findLayout(e) {
    return this._layouts.find((t) => t.name === e) ?? this._layouts[0];
  }
  onContPicClick = __name((e) => {
    let t = e.target;
    if (t != null) {
      this.onChooseLayout(e, t);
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
    let t = this._roomNameInput?.getText() ?? "";
    let r = this._roomDescInput?.getText() ?? "";
    let a = `model_${this._selectedLayout.name}`;
    let s = this._maxVisitors.enumerateSelection()[this._maxVisitors.selection];
    let o = parseInt(typeof s == "string" ? s : "10", 10);
    let d = 0;
    for (let f = 0; f < this._selectableAndVisibleCategories.length; f++) {
      let l = this._selectableAndVisibleCategories[f];
      if (this._categoriesList.selection === f) {
        d = l.nodeId;
        break;
      }
    }
    let c = this._tradeSettings.selection;
    this._navigator.send(new CreateFlatMessageComposer(t, r, a, d, o, c));
  }, "onCreateButtonClick");
  close() {
    if (this._content != null) {
      this._content.visible = false;
    }
    this._arrowTimer?.reset();
  }
};
