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
  refreshPopup(hallOfFameEntryData, t) {}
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
  getText(e) {
    return "${" + e + "}";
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
    let e = this._startOffset;
    for (let i = 0; i < 10; i++) {
      let r = this.getAvatarContainer(i);
      if (r == null) {
        r = this.createAvatarContainer(i);
        this._container?.addChild(r);
        r.x = e;
        e += r.width;
      }
      let a = this.users?.[i] ?? null;
      r.visible = a != null;
      if (a != null) {
        let widget = r.findChildByName("avatar_image_widget")?.widget;
        if (widget != null) {
          widget.figure = a.figure;
        }
      }
    }
  }
  getAvatarContainer(e) {
    return this._container?.getChildByID(e);
  }
  createAvatarContainer(e) {
    let xmlWindow = this._landingView?.getXmlWindow("user_entry");
    this.setupVariation(xmlWindow, e);
    xmlWindow.procedure = this.onEntry;
    xmlWindow.id = e;
    if (this._avatarContainerWidths.length > e) {
      xmlWindow.width = this._avatarContainerWidths[e] ?? xmlWindow.width;
    }
    let childByName = xmlWindow.findChildByName("extra_link_region");
    if (childByName != null) {
      childByName.visible = this.hasExtraLink();
      childByName.procedure = this.onExtraLink;
      childByName.id = e;
    }
    return xmlWindow;
  }
  setupVariation(e, t) {
    let widget = e.findChildByName("avatar_image_widget")?.widget;
    let s = this._avatarOffsetsY[t] ?? 0;
    e.y += s + 70;
    if (s < 0) {
      e.height += -s;
    }
    if (widget != null) {
      widget.direction = this._avatarDirections[t] ?? ImageDirectionEnum.SOUTH_EAST;
    }
    let childByName = e.findChildByName("extra_link_region");
    if (childByName != null) {
      childByName.y -= s;
    }
  }
  getEntry(windowModel) {
    let t = windowModel.id;
    return this.users?.[t] ?? null;
  }
  onEntry = __name((e, t) => {
    let entry = this.getEntry(t);
    if (entry != null)
      switch (e.type) {
        case WindowMouseEvent.CLICK:
          this._landingView?.send(new GetExtendedProfileMessageComposer(entry.userId));
          break;
        case WindowMouseEvent.OVER:
          this.showPopup(entry, t);
          break;
        case WindowMouseEvent.OUT:
          this.backToDefaultPopup();
          break;
      }
  }, "onEntry");
  onExtraLink = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let entry = this.getEntry(t);
      if (entry != null) {
        this.extraLinkClicked(entry);
      }
      return;
    }
    let parent = t.parent;
    if (parent != null) {
      this.onEntry(e, parent);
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
      let e = this.users?.[0] ?? null;
      let childByID = this._container?.getChildByID(0);
      if (e != null && childByID != null) {
        this.showPopup(e, childByID);
      }
    } else if (this._popup != null) {
      this._popup.visible = false;
    }
  }
};
