var FriendRequestsTab = class FriendRequestsTab extends Tab {
  static {
    __name(this, "FriendRequestsTab");
  }
  static REQUESTS_WINDOW_RESOURCE = "friend_requests_tab_xml";
  static ICON = "icon";
  static LABEL = "label";
  static HEADER = "header";
  static CANVAS = "canvas";
  static BUBBLE = "bubble";
  static REQUEST_LIST = "request_entity_list";
  static NAME = "name";
  static COUNTER = "badge_counter";
  static REGION_PROFILE = "region_profile";
  static REGION_PROFILE_NAME = "region_profile_name";
  static BUTTON_ACCEPT_ALL = "button_accept_all";
  static CLICK_AREA_DISCARD_ALL = "click_area_discard_all";
  static BUTTON_CLOSE = "button_close";
  static BUTTON_ACCEPT = "button_accept";
  static CLICK_AREA_DISCARD = "click_area_discard";
  static TEXT_DISCARD = "text_discard";
  static _recycledTab = null;
  static DEFAULT_COLOR = 4294625561;
  static EXPOSED_COLOR = 4294957414;
  static REQUEST_ROW_COLOR_EVEN = 4289431312;
  static REQUEST_ROW_COLOR_ODD = 4290616362;
  static REGION_REJECT_COLOR_EXPOSED = 16770666;
  static REGION_REJECT_COLOR_NORMAL = 16777215;
  _requests = null;
  _requestListPopulated = false;
  _entity = null;
  static allocate(requests) {
    let recycledTab = FriendRequestsTab._recycledTab ?? new FriendRequestsTab();
    recycledTab._recycled = false;
    recycledTab._requests = requests;
    let counterLabel = recycledTab._window?.findChildByName(FriendRequestsTab.COUNTER);
    if (counterLabel != null) {
      counterLabel.caption = String(requests.length);
    }
    return recycledTab;
  }
  constructor() {
    super();
    this._window = this.allocateRequestsTabWindow();
  }
  dispose() {
    if (this._window != null) {
      this.releaseRequestsTabWindow(this._window);
      this._window = null;
    }
    this._entity?.dispose();
    this._entity = null;
    super.dispose();
  }
  recycle() {
    if (!this.disposed && !this._recycled) {
      let requestList = this._window
        ?.findChildByName(FriendRequestsTab.BUBBLE)
        ?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
      if (requestList != null) for (; requestList.numListItems > 0;) requestList.removeListItemAt(0)?.dispose();
      this._requestListPopulated = false;
      this._requests = null;
      this._recycled = true;
      FriendRequestsTab._recycledTab = this;
    }
  }
  select(animate) {
    if (!this.selected && this._window != null) {
      let bubble = this._window.findChildByName(FriendRequestsTab.BUBBLE);
      if (bubble != null) {
        bubble.visible = true;
        if (!this._requestListPopulated) {
          let requestList = bubble.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
          if (requestList != null && this._entity != null && this._requests != null) {
            let listHeight = 0;
            for (let i = 0; i < this._requests.length; i++) {
              let entity = this._entity.clone();
              let request = this._requests[i];
              let faceCanvas = entity.findChildByName(FriendRequestsTab.CANVAS);
              entity.color =
                i % 2 === 0 ? FriendRequestsTab.REQUEST_ROW_COLOR_EVEN : FriendRequestsTab.REQUEST_ROW_COLOR_ODD;
              entity.id = request.id;
              entity.findChildByName(FriendRequestsTab.NAME).caption = request.name;
              let avatarFaceBitmap = Tab.VIEW.getAvatarFaceBitmap(request.figure);
              if (faceCanvas != null && avatarFaceBitmap != null) {
                faceCanvas.disposesBitmap = false;
                faceCanvas.bitmap = avatarFaceBitmap;
                faceCanvas.width = avatarFaceBitmap.width;
                faceCanvas.height = avatarFaceBitmap.height;
                faceCanvas.disposesBitmap = true;
              }
              requestList.addListItem(entity);
              listHeight += entity.height + requestList.spacing;
            }
            requestList.height = listHeight;
          }
        }
        this._requestListPopulated = true;
      }
      super.select(animate);
    }
  }
  deselect(animate) {
    if (this.selected) {
      let bubble = this._window?.findChildByName(FriendRequestsTab.BUBBLE);
      if (bubble != null) {
        bubble.visible = false;
      }
      super.deselect(animate);
    }
  }
  expose() {
    super.expose();
    if (this._window != null) {
      this._window.color = this.exposed ? FriendRequestsTab.EXPOSED_COLOR : FriendRequestsTab.DEFAULT_COLOR;
      let label = this._window.findChildByTag(FriendRequestsTab.LABEL);
      if (label != null) {
        label.underline = this.exposed;
      }
    }
  }
  conceal() {
    super.conceal();
    if (this._window != null) {
      this._window.color = this.exposed ? FriendRequestsTab.EXPOSED_COLOR : FriendRequestsTab.DEFAULT_COLOR;
      let label = this._window.findChildByTag(FriendRequestsTab.LABEL);
      if (label != null) {
        label.underline = this.exposed;
      }
    }
  }
  avatarImageReady(friendRequest, bitmapData) {
    if (this.disposed) return;
    let requestList = this._window
      ?.findChildByName(FriendRequestsTab.BUBBLE)
      ?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
    if (requestList != null)
      for (let i = 0; i < requestList.numListItems; i++) {
        let entity = requestList.getListItemAt(i);
        if (entity != null && entity.id === friendRequest.id) {
          let faceCanvas = entity.findChildByName(FriendRequestsTab.CANVAS);
          if (faceCanvas != null) {
            faceCanvas.disposesBitmap = true;
            faceCanvas.bitmap = bitmapData;
            faceCanvas.width = bitmapData.width;
            faceCanvas.height = bitmapData.height;
          }
          return;
        }
      }
  }
  allocateRequestsTabWindow() {
    let requestsWindow = Tab.WINDOWING.buildFromXML(
      Tab.ASSETS.getAssetByName(FriendRequestsTab.REQUESTS_WINDOW_RESOURCE)?.content,
    );
    if (requestsWindow == null) return null;
    let canvas = requestsWindow.findChildByName(FriendRequestsTab.CANVAS);
    let header = requestsWindow.findChildByName(FriendRequestsTab.HEADER);
    let profileRegion = requestsWindow.findChildByName(FriendRequestsTab.REGION_PROFILE);
    let profileNameRegion = requestsWindow.findChildByName(FriendRequestsTab.REGION_PROFILE_NAME);
    let bubble = requestsWindow.findChildByName(FriendRequestsTab.BUBBLE);
    requestsWindow.x = 0;
    requestsWindow.y = 0;
    requestsWindow.width = FriendRequestsTab.WIDTH;
    requestsWindow.height = FriendRequestsTab.HEIGHT;
    requestsWindow.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    requestsWindow.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    requestsWindow.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    header?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (profileRegion != null) {
      profileRegion.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      profileRegion.toolTipDelay = 100;
    }
    if (profileNameRegion != null) {
      profileNameRegion.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      profileNameRegion.toolTipDelay = 100;
    }
    if (canvas != null) {
      canvas.disposesBitmap = true;
    }
    if (bubble != null) {
      bubble.visible = false;
      bubble.y = -(bubble.height - (bubble.height - bubble.margins.bottom)) - 1;
      bubble.procedure = this.bubbleEventProc;
    }
    let icon = requestsWindow.findChildByName(FriendRequestsTab.ICON);
    if (icon != null) {
      icon.disposesBitmap = false;
      icon.bitmap = Tab.ASSETS.getAssetByName("add_friends_icon_png")?.content;
    }
    let requestList = bubble?.content.getChildByName(FriendRequestsTab.REQUEST_LIST);
    this._entity = requestList?.removeListItemAt(0);
    return requestsWindow;
  }
  releaseRequestsTabWindow(requestsWindow) {
    if (requestsWindow.disposed) return;
    requestsWindow.procedure = null;
    requestsWindow.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    requestsWindow.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    requestsWindow.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let header = requestsWindow.findChildByName(FriendRequestsTab.HEADER);
    header?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    requestsWindow.width = FriendRequestsTab.WIDTH;
    requestsWindow.height = FriendRequestsTab.HEIGHT;
    requestsWindow.color = FriendRequestsTab.DEFAULT_COLOR;
    let canvas = requestsWindow.findChildByName(FriendRequestsTab.CANVAS);
    if (canvas != null) {
      canvas.bitmap = null;
    }
    let label = requestsWindow.findChildByTag(FriendRequestsTab.LABEL);
    if (label != null) {
      label.underline = false;
    }
  }
  bubbleEventProc = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case FriendRequestsTab.BUTTON_CLOSE:
          if (this.selected) {
            Tab.VIEW.deSelect(true);
          }
          break;
        case FriendRequestsTab.BUTTON_ACCEPT_ALL:
          Tab.DATA.acceptAllFriendRequests();
          break;
        case FriendRequestsTab.CLICK_AREA_DISCARD_ALL:
          Tab.DATA.declineAllFriendRequests();
          break;
        case FriendRequestsTab.BUTTON_ACCEPT:
          Tab.DATA.acceptFriendRequest(target.parent?.id ?? 0);
          break;
        case FriendRequestsTab.CLICK_AREA_DISCARD:
          Tab.DATA.declineFriendRequest(target.parent?.id ?? 0);
          break;
        case FriendRequestsTab.REGION_PROFILE:
          Tab.TRACKING.trackGoogle("extendedProfile", "friendBar_multipleFriendRequestsAvatar");
          Tab.DATA.showProfile(target.parent?.id ?? 0);
          break;
        case FriendRequestsTab.REGION_PROFILE_NAME:
          Tab.TRACKING.trackGoogle("extendedProfile", "friendBar_multipleFriendRequestsName");
          Tab.DATA.showProfile(target.parent?.id ?? 0);
          break;
      }
    else if (event.type === WindowMouseEvent.OVER) {
      if (target.name === FriendRequestsTab.CLICK_AREA_DISCARD) {
        let discardText = target.getChildByName(FriendRequestsTab.TEXT_DISCARD);
        if (discardText != null) {
          discardText.textColor = FriendRequestsTab.REGION_REJECT_COLOR_EXPOSED;
        }
      }
      if (target.name === FriendRequestsTab.REGION_PROFILE_NAME) {
        let nameText = target.getChildByName(FriendRequestsTab.NAME);
        if (nameText != null) {
          nameText.underline = true;
        }
      }
    } else if (event.type === WindowMouseEvent.OUT) {
      if (target.name === FriendRequestsTab.CLICK_AREA_DISCARD) {
        let discardText = target.getChildByName(FriendRequestsTab.TEXT_DISCARD);
        if (discardText != null) {
          discardText.textColor = FriendRequestsTab.REGION_REJECT_COLOR_NORMAL;
        }
      }
      if (target.name === FriendRequestsTab.REGION_PROFILE_NAME) {
        let nameText = target.getChildByName(FriendRequestsTab.NAME);
        if (nameText != null) {
          nameText.underline = false;
        }
      }
    }
  }, "bubbleEventProc");
};
