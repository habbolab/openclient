var UserListWidget = class {
  constructor(e) {
    this._landingView = e;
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
  refreshPopup(e, t) {}
  getPopupXml() {
    return "";
  }
  hasExtraLink() {
    return false;
  }
  extraLinkClicked(e) {}
  get landingView() {
    return this._landingView;
  }
  getText(e) {
    return "${" + e + "}";
  }
  set avatarOffsetsY(e) {
    this._avatarOffsetsY = e;
  }
  set avatarContainerWidths(e) {
    this._avatarContainerWidths = e;
  }
  set startOffset(e) {
    this._startOffset = e;
  }
  refreshList() {
    let e = this._startOffset;
    for (let t = 0; t < 10; t++) {
      let r = this.getAvatarContainer(t);
      if (r == null) {
        r = this.createAvatarContainer(t);
        this._container?.addChild(r);
        r.x = e;
        e += r.width;
      }
      let a = this.users?.[t] ?? null;
      r.visible = a != null;
      if (a != null) {
        let o = r.findChildByName("avatar_image_widget")?.widget;
        if (o != null) {
          o.figure = a.figure;
        }
      }
    }
  }
  getAvatarContainer(e) {
    return this._container?.getChildByID(e);
  }
  createAvatarContainer(e) {
    let t = this._landingView?.getXmlWindow("user_entry");
    this.setupVariation(t, e);
    t.procedure = this.onEntry;
    t.id = e;
    if (this._avatarContainerWidths.length > e) {
      t.width = this._avatarContainerWidths[e] ?? t.width;
    }
    let r = t.findChildByName("extra_link_region");
    if (r != null) {
      r.visible = this.hasExtraLink();
      r.procedure = this.onExtraLink;
      r.id = e;
    }
    return t;
  }
  setupVariation(e, t) {
    let a = e.findChildByName("avatar_image_widget")?.widget;
    let s = this._avatarOffsetsY[t] ?? 0;
    e.y += s + 70;
    if (s < 0) {
      e.height += -s;
    }
    if (a != null) {
      a.direction = this._avatarDirections[t] ?? ImageDirectionEnum.SOUTH_EAST;
    }
    let o = e.findChildByName("extra_link_region");
    if (o != null) {
      o.y -= s;
    }
  }
  getEntry(e) {
    let t = e.id;
    return this.users?.[t] ?? null;
  }
  onEntry = __name((e, t) => {
    let r = this.getEntry(t);
    if (r != null)
      switch (e.type) {
        case WindowMouseEvent.CLICK:
          this._landingView?.send(new GetExtendedProfileMessageComposer(r.userId));
          break;
        case WindowMouseEvent.OVER:
          this.showPopup(r, t);
          break;
        case WindowMouseEvent.OUT:
          this.backToDefaultPopup();
          break;
      }
  }, "onEntry");
  onExtraLink = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      let a = this.getEntry(t);
      if (a != null) {
        this.extraLinkClicked(a);
      }
      return;
    }
    let r = t.parent;
    if (r != null) {
      this.onEntry(e, r);
    }
  }, "onExtraLink");
  showPopup(e, t) {
    if (this._popup == null) {
      this._popup = this._landingView?.getXmlWindow(this.getPopupXml());
      if (this._popup != null) {
        this._container?.addChild(this._popup);
      }
    }
    if (this._popup != null) {
      this.refreshPopup(e, this._popup);
      this._popup.y = Math.max(0, 79 - this._popup.height);
      this._popup.x = t.x + (t.width - this._popup.width) / 2;
      this._popup.visible = true;
    }
  }
  backToDefaultPopup() {
    if ((this.users?.length ?? 0) > 0) {
      let e = this.users?.[0] ?? null;
      let t = this._container?.getChildByID(0);
      if (e != null && t != null) {
        this.showPopup(e, t);
      }
    } else if (this._popup != null) {
      this._popup.visible = false;
    }
  }
};
