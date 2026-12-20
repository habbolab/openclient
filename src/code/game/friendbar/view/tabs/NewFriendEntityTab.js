var NewFriendEntityTab = class NewFriendEntityTab extends Tab {
  static {
    __name(this, "NewFriendEntityTab");
  }
  static ENTITY_WINDOW_RESOURCE = "new_friend_entity_xml";
  static FACEBOOK_PIECE_RESOURCE = "facebook_piece_xml";
  static CONTROLS_PIECE_RESOURCE = "new_controls_piece_xml";
  static PIECES = "pieces";
  static ICONS = "icons";
  static HEADER = "header";
  static PROFILE = "region_profile";
  static FACEBOOK = "facebook";
  static CONTROLS = "controls";
  static CANVAS = "canvas";
  static NAME = "name";
  static MESSAGE = "btn_message";
  static MESSAGE_ICON = "icon_message";
  static VISIT = "btn_visit";
  static ICON = "icon";
  static LABEL = "label";
  static NOTIFICATION = "notification";
  static BTN_PROFILE = "button_profile";
  static BTN_MESSENGER = "btn_chat";
  static BTN_GAME = "btn_game";
  static GAME_ICON = "icon_game";
  static BUBBLE = "bubble";
  static BUBBLE_BUTTON_ACCEPT = "bubble_button_accept";
  static BUBBLE_BUTTON_CLOSE = "bubble_button_close";
  static BUBBLE_REGION_REJECT = "bubble_click_region_reject";
  static DEFAULT_COLOR = 10338138;
  static EXPOSED_COLOR = 13891476;
  static TOKEN_ICON_TAG_NONE = null;
  static TOKEN_ICON_TAG_NOTIFY = "icon_tag_notify";
  static TOKEN_ICON_TAG_MESSAGE = "icon_tag_message";
  static TOKEN_ICON_TAG_GAME = "icon_tag_game";
  static POOL = [];
  static WINDOW_POOL = [];
  _friend = null;
  _notificationTokens = null;
  _isInGame = false;
  _gameType = "";
  _avatarListenerAdded = false;
  static allocate(friendEntity) {
    let t = NewFriendEntityTab.POOL.length > 0 ? NewFriendEntityTab.POOL.pop() : new NewFriendEntityTab();
    t._recycled = false;
    t.friend = friendEntity;
    if (friendEntity.notifications.length > 0) for (let r of friendEntity.notifications) t.addNotificationToken(r);
    return t;
  }
  set friend(friend) {
    this._friend = friend;
    this.refresh();
  }
  get friend() {
    return this._friend;
  }
  recycle() {
    if (!this.disposed && !this._recycled) {
      if (this._window != null) {
        this.releaseFriendTabWindow(this._window);
        this._window = null;
      }
      if (this._notificationTokens != null) {
        for (; this._notificationTokens.length > 0;) this._notificationTokens.pop().dispose();
        this._notificationTokens = null;
      }
      this._friend = null;
      this._isInGame = false;
      this._gameType = "";
      this._recycled = true;
      NewFriendEntityTab.POOL.push(this);
    }
  }
  select(e) {
    if (this.selected || this._window == null || this._friend == null) return;
    let childByName = this._window.getChildByName(NewFriendEntityTab.PIECES);
    if (childByName == null) return;
    let r = false;
    if (this._friend.realName != null && this._friend.realName !== "") {
      let a = Tab.WINDOWING.buildFromXML(
        Tab.ASSETS.getAssetByName(NewFriendEntityTab.FACEBOOK_PIECE_RESOURCE)?.content,
      );
      if (a != null) {
        a.name = NewFriendEntityTab.FACEBOOK;
        let childByName2 = a.getChildByName(NewFriendEntityTab.NAME);
        if (childByName2 != null) {
          childByName2.caption = this._friend.realName;
          if (!childByName2.wordWrap && Tab.CROPPER != null) {
            Tab.CROPPER.crop(childByName2);
          }
        }
        let childByName3 = a.getChildByName(NewFriendEntityTab.ICON);
        if (childByName3 != null) {
          childByName3.bitmap = Tab.ASSETS.getAssetByName(childByName3.bitmapAssetName)?.content;
          if (childByName3.bitmap != null) {
            childByName3.width = childByName3.bitmap.width;
            childByName3.height = childByName3.bitmap.height;
          }
        }
        childByName.addListItem(a);
        r = true;
      }
    }
    if (this._notificationTokens != null)
      for (let a of this._notificationTokens)
        if (a.windowElement != null) {
          childByName.addListItem(a.windowElement);
          r = true;
        }
    if (this._friend.online) {
      let a = Tab.WINDOWING.buildFromXML(
        Tab.ASSETS.getAssetByName(NewFriendEntityTab.CONTROLS_PIECE_RESOURCE)?.content,
      );
      if (a != null) {
        a.name = NewFriendEntityTab.CONTROLS;
        a.getChildByName(NewFriendEntityTab.MESSAGE)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
        if (this._isInGame) {
          let childByName = a.getChildByName(NewFriendEntityTab.VISIT);
          if (childByName != null) {
            childByName.visible = false;
          }
          let childByName2 = a.getChildByName(NewFriendEntityTab.BTN_GAME);
          if (childByName2 != null) {
            let localization = Tab.LOCALIZATION.getLocalization(`gamecenter.${this._gameType}.name`);
            Tab.LOCALIZATION.registerParameter("friend.bar.game", "game", localization);
            Tab.LOCALIZATION.registerParameter("friend.bar.game.tip", "game", localization);
            childByName2.visible = true;
            childByName2.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
          }
        } else {
          let childByName = a.getChildByName(NewFriendEntityTab.BTN_GAME);
          if (childByName != null) {
            childByName.visible = false;
          }
          let childByName2 = a.getChildByName(NewFriendEntityTab.VISIT);
          if (childByName2 != null) {
            if (this._friend.allowFollow) {
              childByName2.visible = true;
              childByName2.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
            } else {
              childByName2.visible = false;
            }
          }
        }
        a.getChildByName(NewFriendEntityTab.BTN_PROFILE)?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
        a.getChildByName(NewFriendEntityTab.BTN_MESSENGER)?.addEventListener(
          WindowMouseEvent.CLICK,
          this.onButtonClick,
        );
        childByName.addListItem(a);
        a.x = 30;
        r = true;
      }
    }
    if (e && Tab.MOTIONS_ENABLED && r && Motions.getMotionByTarget(this._window) == null) {
      Motions.runMotion(
        new Combo(
          new EaseOut(
            new ResizeTo(this._window, Tab._MOTION_TIME, this._window.width, childByName.height),
            Tab.MOTION_EASE_RATE,
          ),
          new EaseOut(
            new MoveTo(this._window, Tab._MOTION_TIME, this._window.x, NewFriendEntityTab.HEIGHT - childByName.height),
            Tab.MOTION_EASE_RATE,
          ),
        ),
      );
    } else {
      if (r) {
        this._window.height = childByName.height;
        this._window.y = NewFriendEntityTab.HEIGHT - this._window.height;
      }
    }
    super.select(e);
    if (e && Tab.TRACKING != null) {
      Tab.TRACKING.trackEventLog(
        "FriendBar",
        "",
        "clicked",
        "",
        this._friend.logEventId > 0 ? this._friend.logEventId : 0,
      );
      this._friend.logEventId = -1;
    }
  }
  deselect(e) {
    if (this.selected && this._window != null) {
      NewFriendEntityTab.purgeEntityPieces(this._window);
      if (this._notificationTokens != null)
        for (let i = this._notificationTokens.length - 1; i > -1; i--) {
          let a = this._notificationTokens[i];
          if (a.viewOnce) {
            this.removeNotificationToken(a.typeCode, e);
          }
        }
      super.deselect(e);
    }
    let childByName = this._window?.findChildByName(NewFriendEntityTab.BUBBLE);
    if (childByName != null) {
      childByName.visible = false;
    }
  }
  expose() {
    super.expose();
    if (this._window != null) {
      this._window.color = this.exposed ? NewFriendEntityTab.EXPOSED_COLOR : NewFriendEntityTab.DEFAULT_COLOR;
      let childByTag = this._window.findChildByTag(NewFriendEntityTab.LABEL);
      if (childByTag != null) {
        childByTag.underline = this.exposed;
      }
    }
  }
  conceal() {
    super.conceal();
    if (this._window != null) {
      this._window.color = this.exposed ? NewFriendEntityTab.EXPOSED_COLOR : NewFriendEntityTab.DEFAULT_COLOR;
      let childByTag = this._window.findChildByTag(NewFriendEntityTab.LABEL);
      if (childByTag != null) {
        childByTag.underline = this.exposed;
      }
    }
  }
  addNotificationToken(friendNotification) {
    if (this._friend == null) return;
    this.removeNotificationToken(friendNotification.typeCode, false);
    if (this._notificationTokens == null) {
      this._notificationTokens = [];
    }
    let selected = this.selected;
    if (selected) {
      let notificationTokens = this._notificationTokens;
      this._notificationTokens = null;
      this.deselect(false);
      this._notificationTokens = notificationTokens;
    }
    let r = null;
    let a = NewFriendEntityTab.TOKEN_ICON_TAG_NONE;
    switch (friendNotification.typeCode) {
      case FriendNotification.TYPE_ROOM_EVENT:
        r = new RoomEventToken(this._friend, friendNotification);
        r.iconElement?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        a = NewFriendEntityTab.TOKEN_ICON_TAG_NOTIFY;
        break;
      case FriendNotification.TYPE_ACHIEVEMENT:
        r = new AchievementToken(this._friend, friendNotification, Tab.LOCALIZATION);
        r.iconElement?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        a = NewFriendEntityTab.TOKEN_ICON_TAG_NOTIFY;
        break;
      case FriendNotification.TYPE_QUEST:
        r = new QuestToken(this._friend, friendNotification);
        r.iconElement?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        a = NewFriendEntityTab.TOKEN_ICON_TAG_NOTIFY;
        break;
      case FriendNotification.TYPE_MESSENGER:
        a = NewFriendEntityTab.TOKEN_ICON_TAG_MESSAGE;
        break;
      case FriendNotification.TYPE_PLAYING_GAME:
        r = new GameToken(this._friend, friendNotification);
        if (r.iconElement != null) {
          r.iconElement.name = NewFriendEntityTab.GAME_ICON;
          r.iconElement.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        }
        a = NewFriendEntityTab.TOKEN_ICON_TAG_GAME;
        this._isInGame = true;
        this._gameType = r.notification.message;
        break;
      case FriendNotification.TYPE_FINISHED_GAME:
        this.removeNotificationToken(FriendNotification.TYPE_PLAYING_GAME, true);
        this._isInGame = false;
        return;
      default:
        throw new Error(`Unknown friend notification type: ${friendNotification.typeCode}!`);
    }
    if (r != null && (this._notificationTokens.push(r), a != null && this._window != null)) {
      let childByName = this._window.findChildByName(NewFriendEntityTab.ICONS);
      if (childByName != null && childByName.getListItemByTag(a) == null && r.iconElement != null) {
        if (!r.iconElement.tags.includes(a)) {
          r.iconElement.tags.push(a);
        }
        childByName.addListItemAt(r.iconElement, 0);
      }
    }
    if (selected) {
      this.select(false);
    }
  }
  removeNotificationToken(e, t) {
    if (!(this._notificationTokens == null || this._friend == null))
      for (let i = this._notificationTokens.length - 1; i > -1; i--) {
        let a = this._notificationTokens[i];
        if (a.typeCode === e) {
          this._notificationTokens.splice(i, 1);
          if (t) {
            let index = this._friend.notifications.indexOf(a.notification);
            if (index >= 0) {
              this._friend.notifications.splice(index, 1);
            }
          }
          a.dispose();
          return;
        }
      }
  }
  toString() {
    return `${this.constructor.name} ${this._friend?.name ?? ""}`;
  }
  refresh() {
    if (this._window == null) {
      this._window = this.allocateFriendTabWindow();
    }
    if (this._window == null || this._friend == null || Tab.AVATAR_RENDER_MANAGER == null) return;
    let AVATAR_RENDER_MANAGER = Tab.AVATAR_RENDER_MANAGER;
    if (!AVATAR_RENDER_MANAGER.isReady) {
      if (!this._avatarListenerAdded && AVATAR_RENDER_MANAGER.events != null) {
        AVATAR_RENDER_MANAGER.events.addEventListener?.(
          AvatarRenderEvent.AVATAR_RENDER_READY,
          this.onAvatarRendererReady,
        );
        this._avatarListenerAdded = true;
      }
      return;
    }
    this._window.id = this._friend.id;
    let listItemByName = this._window
      .getChildByName(NewFriendEntityTab.PIECES)
      ?.getListItemByName(NewFriendEntityTab.HEADER);
    if (listItemByName == null) return;
    let childByName = listItemByName.findChildByName(NewFriendEntityTab.NAME);
    if (childByName != null) {
      childByName.caption = this._friend.name;
      if (Tab.CROPPER != null) {
        Tab.CROPPER.crop(childByName);
      }
    }
    let childByName2 = listItemByName.findChildByName(NewFriendEntityTab.CANVAS);
    if (childByName2 != null) {
      childByName2.bitmap =
        this._friend.id > 0
          ? Tab.VIEW.getAvatarFaceBitmap(this._friend.figure)
          : Tab.VIEW.getGroupIconBitmap(this._friend.figure);
      if (childByName2.bitmap != null) {
        childByName2.width = childByName2.bitmap.width;
        childByName2.height = childByName2.bitmap.height;
      }
    }
  }
  allocateFriendTabWindow() {
    let t =
      NewFriendEntityTab.WINDOW_POOL.pop() ??
      null ??
      Tab.WINDOWING.buildFromXML(Tab.ASSETS.getAssetByName(NewFriendEntityTab.ENTITY_WINDOW_RESOURCE)?.content);
    if (t == null) return null;
    let childByName = t.findChildByName(NewFriendEntityTab.CANVAS);
    let childByName2 = t.findChildByName(NewFriendEntityTab.HEADER);
    let childByName3 = t.findChildByName(NewFriendEntityTab.PROFILE);
    let o = t.findChildByName(NewFriendEntityTab.ICONS);
    let d = t.findChildByName(NewFriendEntityTab.BUBBLE);
    t.x = 0;
    t.y = 0;
    t.width = NewFriendEntityTab.WIDTH;
    t.height = NewFriendEntityTab.HEIGHT;
    t.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    t.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    t.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName2?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName2?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (childByName3 != null) {
      childByName3.addEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
      childByName3.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      childByName3.toolTipDelay = 100;
    }
    o?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    o?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    o?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (childByName != null) {
      childByName.disposesBitmap = true;
    }
    if (d != null) {
      d.procedure = this.bubbleEventProc;
      d.y = -(d.height + 5);
      d.visible = false;
    }
    return t;
  }
  releaseFriendTabWindow(e) {
    if (e.disposed) return;
    e.procedure = null;
    e.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    e.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    e.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let childByName = e.findChildByName(NewFriendEntityTab.HEADER);
    childByName?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let childByName2 = e.findChildByName(NewFriendEntityTab.ICONS);
    childByName2?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    childByName2?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    childByName2?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    e.findChildByName(NewFriendEntityTab.PROFILE)?.removeEventListener(
      WindowMouseEvent.CLICK,
      this.onProfileMouseEvent,
    );
    e.width = NewFriendEntityTab.WIDTH;
    e.height = NewFriendEntityTab.HEIGHT;
    e.color = NewFriendEntityTab.DEFAULT_COLOR;
    let childByName3 = e.findChildByName(NewFriendEntityTab.CANVAS);
    if (childByName3 != null) {
      childByName3.bitmap = null;
    }
    let childByTag = e.findChildByTag(NewFriendEntityTab.LABEL);
    if (childByTag != null) {
      childByTag.underline = false;
    }
    NewFriendEntityTab.purgeEntityPieces(e);
    if (!NewFriendEntityTab.WINDOW_POOL.includes(e)) {
      NewFriendEntityTab.WINDOW_POOL.push(e);
    }
  }
  static purgeEntityPieces(e) {
    let childByName = e.getChildByName(NewFriendEntityTab.PIECES);
    if (childByName == null) return;
    childByName.getListItemByName(NewFriendEntityTab.FACEBOOK)?.dispose();
    childByName.getListItemByName(NewFriendEntityTab.CONTROLS)?.dispose();
    let r = [];
    childByName.groupListItemsWithTag(NewFriendEntityTab.NOTIFICATION, r);
    for (let a of r) a.parent = null;
    e.height = NewFriendEntityTab.HEIGHT;
    e.y = 0;
  }
  onAvatarRendererReady = __name(() => {
    this._avatarListenerAdded = false;
    let AVATAR_RENDER_MANAGER = Tab.AVATAR_RENDER_MANAGER;
    if (AVATAR_RENDER_MANAGER?.events != null) {
      AVATAR_RENDER_MANAGER.events.removeEventListener?.(
        AvatarRenderEvent.AVATAR_RENDER_READY,
        this.onAvatarRendererReady,
      );
    }
    this.refresh();
  }, "onAvatarRendererReady");
  onButtonClick = __name((e) => {
    if (!(this.disposed || this.recycled || this._friend == null) && e.window != null)
      switch (e.window.name) {
        case NewFriendEntityTab.MESSAGE:
        case NewFriendEntityTab.MESSAGE_ICON:
          Tab.VIEW.removeMessengerNotifications();
          Tab.DATA.startConversation(this._friend.id);
          this.deselect(true);
          if (e.window.name === NewFriendEntityTab.MESSAGE_ICON) {
            Tab.VIEW.setMessengerIconNotify(false);
          }
          break;
        case NewFriendEntityTab.VISIT:
          Tab.DATA.followToRoom(this._friend.id);
          this.deselect(true);
          break;
        case NewFriendEntityTab.BTN_PROFILE:
          Tab.TRACKING.trackGoogle("extendedProfile", "friendToolbar_friendButton");
          Tab.DATA.showProfile(this._friend.id);
          this.deselect(true);
          break;
        case NewFriendEntityTab.BTN_MESSENGER:
          Tab.DATA.startConversation(this._friend.id);
          this.deselect(true);
          break;
        case NewFriendEntityTab.BTN_GAME:
        case NewFriendEntityTab.GAME_ICON:
          if (Tab.GAMES != null) {
            Tab.GAMES.initGameDirectoryConnection();
          }
          Tab.DATA.sendGameButtonTracking(this._gameType);
          this.deselect(true);
          break;
      }
  }, "onButtonClick");
  onProfileMouseEvent = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._friend != null) {
      if (Tab.TRACKING != null) {
        Tab.TRACKING.trackGoogle("extendedProfile", "friendBar_friendAvatar");
      }
      Tab.DATA.showProfile(this._friend.id);
      this.deselect(true);
    }
  }, "onProfileMouseEvent");
  bubbleEventProc = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case NewFriendEntityTab.BUBBLE_BUTTON_ACCEPT:
        case NewFriendEntityTab.BUBBLE_BUTTON_CLOSE:
        case NewFriendEntityTab.BUBBLE_REGION_REJECT:
          this.deselect(true);
          break;
      }
  }, "bubbleEventProc");
};
