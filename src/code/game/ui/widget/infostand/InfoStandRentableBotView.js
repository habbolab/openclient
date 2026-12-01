var InfoStandRentableBotView = class InfoStandRentableBotView {
  static {
    __name(this, "InfoStandRentableBotView");
  }
  static BUTTONS_MAX_WIDTH = 250;
  static BUTTON_HEIGHT = 25;
  static BUTTON_MARGIN = 5;
  static FIELD_NAME = "name_text";
  static FIELD_DESCRIPTION = "description_text";
  static FIELD_HAND_ITEM = "handitem_text";
  static FIELD_OWNER = "owner_text";
  static FIELD_EXPIRE_TIME = "expire_time_left";
  static FIELD_EXPIRE_HEADER = "expire_time_info";
  static ELEM_HANDITEM_SPACER = "handitem_spacer";
  _widget;
  _window = null;
  _border = null;
  _buttonsContainer = null;
  _infostandElementList = null;
  _botId = 0;
  _userRoomId = 0;
  constructor(e, t) {
    this._widget = e;
    this.createWindow(t);
  }
  dispose() {
    this._widget = null;
    this._border = null;
    this._buttonsContainer = null;
    this._infostandElementList = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  update(e) {
    this._botId = e.webID;
    this._userRoomId = e.userRoomId;
    this.setFieldText(InfoStandRentableBotView.FIELD_NAME, true, e.name);
    this.setFieldText(InfoStandRentableBotView.FIELD_DESCRIPTION, true, e.motto);
    if (e.ownerId > -1) {
      this._widget?.localizations?.registerParameter("infostand.text.botowner", "name", e.ownerName);
      this.setFieldText(
        InfoStandRentableBotView.FIELD_OWNER,
        true,
        this._widget?.localizations?.getLocalization("infostand.text.botowner") ?? "",
      );
    } else {
      this.setFieldText(InfoStandRentableBotView.FIELD_OWNER, false, "");
    }
    this.updateRentExpireField();
    this.setCarryItem(e.carryItem);
    let t = Array.isArray(e.badges) && typeof e.badges[0] == "string" ? e.badges[0] : "";
    this.setBadge(t);
    this.setFigure(e.figure);
    let a = (this._widget?.handlerContainer?.roomSession ?? null)?.playTestMode ?? false;
    let s = e.ownerId > -1 && (e.amIOwner || e.amIAnyRoomController);
    let o =
      e.ownerId > -1 &&
      !a &&
      (e.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER || e.amIOwner || e.amIAnyRoomController);
    this.showButton("whisper", false);
    this.showButton("ignore", false);
    this.showButton("unignore", false);
    this.showButton("move", o);
    this.showButton("rotate", o);
    this.showButton("pick", s);
    this.updateWindow();
  }
  setCarryItem(e) {
    let t = this._infostandElementList?.getListItemByName(InfoStandRentableBotView.FIELD_HAND_ITEM);
    let r = this._infostandElementList?.getListItemByName(InfoStandRentableBotView.ELEM_HANDITEM_SPACER);
    if (t == null || r == null || this._widget == null) return;
    if (e > 0 && e < 999999) {
      let o = this._widget.localizations?.getLocalization(`handitem${e}`, `handitem${e}`) ?? `handitem${e}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", o);
      t.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    t.height = t.textHeight + 5;
    let a = t.visible;
    let s = e > 0 && e < 999999;
    t.visible = s;
    r.visible = s;
    if (s !== a) {
      this._infostandElementList?.arrangeListItems();
    }
    this.updateWindow();
  }
  updateWindow() {
    if (!(
      this._infostandElementList == null ||
      this._border == null ||
      this._buttonsContainer == null ||
      this._window == null
    )) {
      this._buttonsContainer.width = this._buttonsContainer.width;
      this._buttonsContainer.visible = this._buttonsContainer.width > 0;
      this._infostandElementList.height = this._infostandElementList.scrollableRegion.height;
      this._border.height = this._infostandElementList.height + 20;
      this._window.width = Math.max(this._border.width, this._buttonsContainer.width);
      this._window.height = this._window.scrollableRegion.height;
      if (this._border.width < this._buttonsContainer.width) {
        this._border.x = this._window.width - this._border.width;
        this._buttonsContainer.x = 0;
      } else {
        this._buttonsContainer.x = this._window.width - this._buttonsContainer.width;
        this._border.x = 0;
      }
      this._widget?.refreshContainer();
    }
  }
  updateRentExpireField() {
    this.setFieldText(InfoStandRentableBotView.FIELD_EXPIRE_TIME, false, "N/A");
    this.setFieldText(InfoStandRentableBotView.FIELD_EXPIRE_HEADER, false, "");
  }
  createWindow(e) {
    let t = this._widget?.assets?.getAssetByName("rentable_bot_view");
    this._window = this._widget?.windowManager?.buildFromXML(t?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = e;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._buttonsContainer = this._window.getListItemByName("button_list");
    if (this._buttonsContainer == null) return;
    let a = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON", a, -1);
    for (let s of a) s.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    for (let s of a) {
      if (s.parent != null) {
        s.parent.width = s.width;
      }
      s.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onButtonResized);
    }
  }
  setFieldText(e, t, r) {
    let a = this._infostandElementList?.getListItemByName(e);
    if (a == null) {
      a = this._infostandElementList?.getListItemByName("description_container")?.findChildByName(e);
    }
    if (a != null) {
      a.text = r;
      a.visible = t;
    }
  }
  setFigure(e) {
    let r = this._border?.findChildByName("avatar_image")?.widget;
    if (r != null) {
      r.figure = e;
    }
  }
  setBadge(e) {
    let r = this._border?.findChildByName("badge")?.widget;
    if (r != null) {
      r.badgeId = e;
    }
  }
  showButton(e, t) {
    let r = this._buttonsContainer?.getChildByName(e);
    if (r != null) {
      r.visible = t;
      this.arrangeButtons();
    }
  }
  arrangeButtons() {
    if (this._buttonsContainer == null) return;
    this._buttonsContainer.width = InfoStandRentableBotView.BUTTONS_MAX_WIDTH;
    let e = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON_REGION", e, -1);
    e.reverse();
    let t = InfoStandRentableBotView.BUTTONS_MAX_WIDTH;
    let r = 0;
    for (let a of e)
      if (a.visible) {
        if (t - a.width < 0) {
          t = InfoStandRentableBotView.BUTTONS_MAX_WIDTH;
          r += InfoStandRentableBotView.BUTTON_HEIGHT + InfoStandRentableBotView.BUTTON_MARGIN;
        }
        a.x = t - a.width;
        a.y = r;
        t = a.x - InfoStandRentableBotView.BUTTON_MARGIN;
      }
    this._buttonsContainer.height = r + InfoStandRentableBotView.BUTTON_HEIGHT;
    this.updateWindow();
  }
  onButtonClicked = __name((e) => {
    let t = e.target;
    if (t == null) return;
    let r = null;
    switch (t.name) {
      case "move":
        r = new RoomWidgetFurniActionMessage(
          RoomWidgetFurniActionMessage.MOVE,
          this._userRoomId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        break;
      case "rotate":
        r = new RoomWidgetFurniActionMessage(
          RoomWidgetFurniActionMessage.ROTATE,
          this._userRoomId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        break;
      case "pick":
        this._widget?.handlerContainer?.connection?.send(new RemoveBotFromFlatMessageComposer(this._botId));
        break;
      default:
        return;
    }
    if (r != null) {
      this._widget?.messageListener?.processWidgetMessage(r);
    }
  }, "onButtonClicked");
  onButtonResized = __name((e) => {
    let t = e.window?.parent;
    if (t != null && t.tags.indexOf("CMD_BUTTON_REGION") > -1 && e.window != null) {
      t.width = e.window.width;
    }
  }, "onButtonResized");
  onClose = __name((e) => {
    this._widget?.close();
  }, "onClose");
};
