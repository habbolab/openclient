var UserListWidget = class {
  constructor(landingView) {
    this._landingView = landingView;
  }
  static {
    __name(this, "UserListWidget");
  }
  _container = null;
  _popup = null;
  _startOffset = 150;
  _avatarOffsetsY = [0, 10, 5, 0, 5, 10, 0, 10, 5, 10];
  _avatarContainerWidths = [];
  _avatarDirections = [
    ImageDirectionEnum.SOUTH_EAST,
    ImageDirectionEnum.SOUTH_WEST,
    ImageDirectionEnum.SOUTH_EAST,
    ImageDirectionEnum.SOUTH_EAST,
    ImageDirectionEnum.SOUTH_WEST,
    ImageDirectionEnum.SOUTH_EAST,
    ImageDirectionEnum.SOUTH_EAST,
    ImageDirectionEnum.SOUTH_EAST,
    ImageDirectionEnum.SOUTH_WEST,
    ImageDirectionEnum.SOUTH_EAST,
  ];
  get container() {
    return this._container;
  }
  get disposed() {
    return this._landingView == null;
  }
  dispose() {
    this._landingView = null;
    this._container = null;
    this._popup?.dispose();
    this._popup = null;
  }
  initialize() {
    this._container = this._landingView?.getXmlWindow("user_list");
    this.registerMessageListeners();
  }
  refresh() {}
  refreshContent() {
    if (this.users == null || this._container == null) {
      if (this._container != null) {
        this._container.visible = false;
      }
      return;
    }
    this._container.visible = true;
    this.refreshList();
    this.backToDefaultPopup();
  }
  registerMessageListeners() {}
  get users() {
    return null;
  }
  refreshPopup(hallOfFameEntryData, popup) {}
  getPopupXml() {
    return "";
  }
  hasExtraLink() {
    return false;
  }
  extraLinkClicked(hallOfFameEntryData) {}
  get landingView() {
    return this._landingView;
  }
  getText(key) {
    return "${" + key + "}";
  }
  set avatarOffsetsY(avatarOffsetsY) {
    this._avatarOffsetsY = avatarOffsetsY;
  }
  set avatarContainerWidths(avatarContainerWidths) {
    this._avatarContainerWidths = avatarContainerWidths;
  }
  set startOffset(startOffset) {
    this._startOffset = startOffset;
  }
  refreshList() {
    let offsetX = this._startOffset;
    for (let i = 0; i < 10; i++) {
      let avatarContainer = this.getAvatarContainer(i);
      if (avatarContainer == null) {
        avatarContainer = this.createAvatarContainer(i);
        this._container?.addChild(avatarContainer);
        avatarContainer.x = offsetX;
        offsetX += avatarContainer.width;
      }
      let user = this.users?.[i] ?? null;
      avatarContainer.visible = user != null;
      if (user != null) {
        let widget = avatarContainer.findChildByName("avatar_image_widget")?.widget;
        if (widget != null) {
          widget.figure = user.figure;
        }
      }
    }
  }
  getAvatarContainer(index) {
    return this._container?.getChildByID(index);
  }
  createAvatarContainer(index) {
    let xmlWindow = this._landingView?.getXmlWindow("user_entry");
    this.setupVariation(xmlWindow, index);
    xmlWindow.procedure = this.onEntry;
    xmlWindow.id = index;
    if (this._avatarContainerWidths.length > index) {
      xmlWindow.width = this._avatarContainerWidths[index] ?? xmlWindow.width;
    }
    let extraLinkRegion = xmlWindow.findChildByName("extra_link_region");
    if (extraLinkRegion != null) {
      extraLinkRegion.visible = this.hasExtraLink();
      extraLinkRegion.procedure = this.onExtraLink;
      extraLinkRegion.id = index;
    }
    return xmlWindow;
  }
  setupVariation(entryWindow, index) {
    let widget = entryWindow.findChildByName("avatar_image_widget")?.widget;
    let offsetY = this._avatarOffsetsY[index] ?? 0;
    entryWindow.y += offsetY + 70;
    if (offsetY < 0) {
      entryWindow.height += -offsetY;
    }
    if (widget != null) {
      widget.direction = this._avatarDirections[index] ?? ImageDirectionEnum.SOUTH_EAST;
    }
    let extraLinkRegion = entryWindow.findChildByName("extra_link_region");
    if (extraLinkRegion != null) {
      extraLinkRegion.y -= offsetY;
    }
  }
  getEntry(windowModel) {
    let index = windowModel.id;
    return this.users?.[index] ?? null;
  }
  onEntry = __name((event, target) => {
    let entry = this.getEntry(target);
    if (entry != null)
      switch (event.type) {
        case WindowMouseEvent.CLICK:
          this._landingView?.send(new GetExtendedProfileMessageComposer(entry.userId));
          break;
        case WindowMouseEvent.OVER:
          this.showPopup(entry, target);
          break;
        case WindowMouseEvent.OUT:
          this.backToDefaultPopup();
          break;
      }
  }, "onEntry");
  onExtraLink = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      let entry = this.getEntry(target);
      if (entry != null) {
        this.extraLinkClicked(entry);
      }
      return;
    }
    let parent = target.parent;
    if (parent != null) {
      this.onEntry(event, parent);
    }
  }, "onExtraLink");
  showPopup(hallOfFameEntryData, windowModel) {
    if (this._popup == null) {
      this._popup = this._landingView?.getXmlWindow(this.getPopupXml());
      if (this._popup != null) {
        this._container?.addChild(this._popup);
      }
    }
    if (this._popup != null) {
      this.refreshPopup(hallOfFameEntryData, this._popup);
      this._popup.y = Math.max(0, 79 - this._popup.height);
      this._popup.x = windowModel.x + (windowModel.width - this._popup.width) / 2;
      this._popup.visible = true;
    }
  }
  backToDefaultPopup() {
    if ((this.users?.length ?? 0) > 0) {
      let firstUser = this.users?.[0] ?? null;
      let childByID = this._container?.getChildByID(0);
      if (firstUser != null && childByID != null) {
        this.showPopup(firstUser, childByID);
      }
    } else if (this._popup != null) {
      this._popup.visible = false;
    }
  }
};
