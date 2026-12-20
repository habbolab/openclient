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
  constructor(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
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
  update(roomWidgetRentableBotInfoUpdateEvent) {
    this._botId = roomWidgetRentableBotInfoUpdateEvent.webID;
    this._userRoomId = roomWidgetRentableBotInfoUpdateEvent.userRoomId;
    this.setFieldText(InfoStandRentableBotView.FIELD_NAME, true, roomWidgetRentableBotInfoUpdateEvent.name);
    this.setFieldText(InfoStandRentableBotView.FIELD_DESCRIPTION, true, roomWidgetRentableBotInfoUpdateEvent.motto);
    if (roomWidgetRentableBotInfoUpdateEvent.ownerId > -1) {
      this._widget?.localizations?.registerParameter(
        "infostand.text.botowner",
        "name",
        roomWidgetRentableBotInfoUpdateEvent.ownerName,
      );
      this.setFieldText(
        InfoStandRentableBotView.FIELD_OWNER,
        true,
        this._widget?.localizations?.getLocalization("infostand.text.botowner") ?? "",
      );
    } else {
      this.setFieldText(InfoStandRentableBotView.FIELD_OWNER, false, "");
    }
    this.updateRentExpireField();
    this.setCarryItem(roomWidgetRentableBotInfoUpdateEvent.carryItem);
    let badge =
      Array.isArray(roomWidgetRentableBotInfoUpdateEvent.badges) &&
      typeof roomWidgetRentableBotInfoUpdateEvent.badges[0] == "string"
        ? roomWidgetRentableBotInfoUpdateEvent.badges[0]
        : "";
    this.setBadge(badge);
    this.setFigure(roomWidgetRentableBotInfoUpdateEvent.figure);
    let playTestMode = (this._widget?.handlerContainer?.roomSession ?? null)?.playTestMode ?? false;
    let canPick =
      roomWidgetRentableBotInfoUpdateEvent.ownerId > -1 &&
      (roomWidgetRentableBotInfoUpdateEvent.amIOwner || roomWidgetRentableBotInfoUpdateEvent.amIAnyRoomController);
    let canMove =
      roomWidgetRentableBotInfoUpdateEvent.ownerId > -1 &&
      !playTestMode &&
      (roomWidgetRentableBotInfoUpdateEvent.myRoomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
        roomWidgetRentableBotInfoUpdateEvent.amIOwner ||
        roomWidgetRentableBotInfoUpdateEvent.amIAnyRoomController);
    this.showButton("whisper", false);
    this.showButton("ignore", false);
    this.showButton("unignore", false);
    this.showButton("move", canMove);
    this.showButton("rotate", canMove);
    this.showButton("pick", canPick);
    this.updateWindow();
  }
  setCarryItem(carryItemId) {
    let handItemField = this._infostandElementList?.getListItemByName(InfoStandRentableBotView.FIELD_HAND_ITEM);
    let handItemSpacer = this._infostandElementList?.getListItemByName(InfoStandRentableBotView.ELEM_HANDITEM_SPACER);
    if (handItemField == null || handItemSpacer == null || this._widget == null) return;
    if (carryItemId > 0 && carryItemId < 999999) {
      let localization =
        this._widget.localizations?.getLocalization(`handitem${carryItemId}`, `handitem${carryItemId}`) ??
        `handitem${carryItemId}`;
      this._widget.localizations?.registerParameter("infostand.text.handitem", "item", localization);
      handItemField.text = this._widget.localizations?.getLocalization("infostand.text.handitem") ?? "";
    }
    handItemField.height = handItemField.textHeight + 5;
    let visible = handItemField.visible;
    let hasCarryItem = carryItemId > 0 && carryItemId < 999999;
    handItemField.visible = hasCarryItem;
    handItemSpacer.visible = hasCarryItem;
    if (hasCarryItem !== visible) {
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
  createWindow(windowName) {
    let rentableBotView = this._widget?.assets?.getAssetByName("rentable_bot_view");
    this._window = this._widget?.windowManager?.buildFromXML(rentableBotView?.content);
    if (this._window == null) throw new Error("Failed to construct window from XML!");
    this._border = this._window.getListItemByName("info_border");
    this._infostandElementList = this._border?.findChildByName("infostand_element_list");
    this._window.name = windowName;
    this._widget?.mainContainer.addChild(this._window);
    this._border?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this._buttonsContainer = this._window.getListItemByName("button_list");
    if (this._buttonsContainer == null) return;
    let commandButtons = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON", commandButtons, -1);
    for (let commandButton of commandButtons)
      commandButton.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
    for (let commandButton of commandButtons) {
      if (commandButton.parent != null) {
        commandButton.parent.width = commandButton.width;
      }
      commandButton.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onButtonResized);
    }
  }
  setFieldText(fieldName, visible, text) {
    let field = this._infostandElementList?.getListItemByName(fieldName);
    if (field == null) {
      field = this._infostandElementList?.getListItemByName("description_container")?.findChildByName(fieldName);
    }
    if (field != null) {
      field.text = text;
      field.visible = visible;
    }
  }
  setFigure(figure) {
    let widget = this._border?.findChildByName("avatar_image")?.widget;
    if (widget != null) {
      widget.figure = figure;
    }
  }
  setBadge(badgeId) {
    let widget = this._border?.findChildByName("badge")?.widget;
    if (widget != null) {
      widget.badgeId = badgeId;
    }
  }
  showButton(name, visible) {
    let button = this._buttonsContainer?.getChildByName(name);
    if (button != null) {
      button.visible = visible;
      this.arrangeButtons();
    }
  }
  arrangeButtons() {
    if (this._buttonsContainer == null) return;
    this._buttonsContainer.width = InfoStandRentableBotView.BUTTONS_MAX_WIDTH;
    let buttonRegions = [];
    this._buttonsContainer.groupChildrenWithTag("CMD_BUTTON_REGION", buttonRegions, -1);
    buttonRegions.reverse();
    let offsetX = InfoStandRentableBotView.BUTTONS_MAX_WIDTH;
    let offsetY = 0;
    for (let region of buttonRegions)
      if (region.visible) {
        if (offsetX - region.width < 0) {
          offsetX = InfoStandRentableBotView.BUTTONS_MAX_WIDTH;
          offsetY += InfoStandRentableBotView.BUTTON_HEIGHT + InfoStandRentableBotView.BUTTON_MARGIN;
        }
        region.x = offsetX - region.width;
        region.y = offsetY;
        offsetX = region.x - InfoStandRentableBotView.BUTTON_MARGIN;
      }
    this._buttonsContainer.height = offsetY + InfoStandRentableBotView.BUTTON_HEIGHT;
    this.updateWindow();
  }
  onButtonClicked = __name((event) => {
    let target = event.target;
    if (target == null) return;
    let message = null;
    switch (target.name) {
      case "move":
        message = new RoomWidgetFurniActionMessage(
          RoomWidgetFurniActionMessage.MOVE,
          this._userRoomId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
        );
        break;
      case "rotate":
        message = new RoomWidgetFurniActionMessage(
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
    if (message != null) {
      this._widget?.messageListener?.processWidgetMessage(message);
    }
  }, "onButtonClicked");
  onButtonResized = __name((event) => {
    let parent = event.window?.parent;
    if (parent != null && parent.tags.indexOf("CMD_BUTTON_REGION") > -1 && event.window != null) {
      parent.width = event.window.width;
    }
  }, "onButtonResized");
  onClose = __name((event) => {
    this._widget?.close();
  }, "onClose");
};
