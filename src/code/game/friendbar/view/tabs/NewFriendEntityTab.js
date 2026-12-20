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
    let tab = NewFriendEntityTab.POOL.length > 0 ? NewFriendEntityTab.POOL.pop() : new NewFriendEntityTab();
    tab._recycled = false;
    tab.friend = friendEntity;
    if (friendEntity.notifications.length > 0)
      for (let notification of friendEntity.notifications) tab.addNotificationToken(notification);
    return tab;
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
  select(animate) {
    if (this.selected || this._window == null || this._friend == null) return;
    let piecesList = this._window.getChildByName(NewFriendEntityTab.PIECES);
    if (piecesList == null) return;
    let hasPieces = false;
    if (this._friend.realName != null && this._friend.realName !== "") {
      let facebookPiece = Tab.WINDOWING.buildFromXML(
        Tab.ASSETS.getAssetByName(NewFriendEntityTab.FACEBOOK_PIECE_RESOURCE)?.content,
      );
      if (facebookPiece != null) {
        facebookPiece.name = NewFriendEntityTab.FACEBOOK;
        let nameText = facebookPiece.getChildByName(NewFriendEntityTab.NAME);
        if (nameText != null) {
          nameText.caption = this._friend.realName;
          if (!nameText.wordWrap && Tab.CROPPER != null) {
            Tab.CROPPER.crop(nameText);
          }
        }
        let icon = facebookPiece.getChildByName(NewFriendEntityTab.ICON);
        if (icon != null) {
          icon.bitmap = Tab.ASSETS.getAssetByName(icon.bitmapAssetName)?.content;
          if (icon.bitmap != null) {
            icon.width = icon.bitmap.width;
            icon.height = icon.bitmap.height;
          }
        }
        piecesList.addListItem(facebookPiece);
        hasPieces = true;
      }
    }
    if (this._notificationTokens != null)
      for (let notificationToken of this._notificationTokens)
        if (notificationToken.windowElement != null) {
          piecesList.addListItem(notificationToken.windowElement);
          hasPieces = true;
        }
    if (this._friend.online) {
      let controlsPiece = Tab.WINDOWING.buildFromXML(
        Tab.ASSETS.getAssetByName(NewFriendEntityTab.CONTROLS_PIECE_RESOURCE)?.content,
      );
      if (controlsPiece != null) {
        controlsPiece.name = NewFriendEntityTab.CONTROLS;
        controlsPiece
          .getChildByName(NewFriendEntityTab.MESSAGE)
          ?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
        if (this._isInGame) {
          let visitButton = controlsPiece.getChildByName(NewFriendEntityTab.VISIT);
          if (visitButton != null) {
            visitButton.visible = false;
          }
          let gameButton = controlsPiece.getChildByName(NewFriendEntityTab.BTN_GAME);
          if (gameButton != null) {
            let localization = Tab.LOCALIZATION.getLocalization(`gamecenter.${this._gameType}.name`);
            Tab.LOCALIZATION.registerParameter("friend.bar.game", "game", localization);
            Tab.LOCALIZATION.registerParameter("friend.bar.game.tip", "game", localization);
            gameButton.visible = true;
            gameButton.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
          }
        } else {
          let gameButton = controlsPiece.getChildByName(NewFriendEntityTab.BTN_GAME);
          if (gameButton != null) {
            gameButton.visible = false;
          }
          let visitButton = controlsPiece.getChildByName(NewFriendEntityTab.VISIT);
          if (visitButton != null) {
            if (this._friend.allowFollow) {
              visitButton.visible = true;
              visitButton.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
            } else {
              visitButton.visible = false;
            }
          }
        }
        controlsPiece
          .getChildByName(NewFriendEntityTab.BTN_PROFILE)
          ?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
        controlsPiece
          .getChildByName(NewFriendEntityTab.BTN_MESSENGER)
          ?.addEventListener(WindowMouseEvent.CLICK, this.onButtonClick);
        piecesList.addListItem(controlsPiece);
        controlsPiece.x = 30;
        hasPieces = true;
      }
    }
    if (animate && Tab.MOTIONS_ENABLED && hasPieces && Motions.getMotionByTarget(this._window) == null) {
      Motions.runMotion(
        new Combo(
          new EaseOut(
            new ResizeTo(this._window, Tab._MOTION_TIME, this._window.width, piecesList.height),
            Tab.MOTION_EASE_RATE,
          ),
          new EaseOut(
            new MoveTo(this._window, Tab._MOTION_TIME, this._window.x, NewFriendEntityTab.HEIGHT - piecesList.height),
            Tab.MOTION_EASE_RATE,
          ),
        ),
      );
    } else {
      if (hasPieces) {
        this._window.height = piecesList.height;
        this._window.y = NewFriendEntityTab.HEIGHT - this._window.height;
      }
    }
    super.select(animate);
    if (animate && Tab.TRACKING != null) {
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
  deselect(animate) {
    if (this.selected && this._window != null) {
      NewFriendEntityTab.purgeEntityPieces(this._window);
      if (this._notificationTokens != null)
        for (let i = this._notificationTokens.length - 1; i > -1; i--) {
          let token = this._notificationTokens[i];
          if (token.viewOnce) {
            this.removeNotificationToken(token.typeCode, animate);
          }
        }
      super.deselect(animate);
    }
    let bubble = this._window?.findChildByName(NewFriendEntityTab.BUBBLE);
    if (bubble != null) {
      bubble.visible = false;
    }
  }
  expose() {
    super.expose();
    if (this._window != null) {
      this._window.color = this.exposed ? NewFriendEntityTab.EXPOSED_COLOR : NewFriendEntityTab.DEFAULT_COLOR;
      let label = this._window.findChildByTag(NewFriendEntityTab.LABEL);
      if (label != null) {
        label.underline = this.exposed;
      }
    }
  }
  conceal() {
    super.conceal();
    if (this._window != null) {
      this._window.color = this.exposed ? NewFriendEntityTab.EXPOSED_COLOR : NewFriendEntityTab.DEFAULT_COLOR;
      let label = this._window.findChildByTag(NewFriendEntityTab.LABEL);
      if (label != null) {
        label.underline = this.exposed;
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
    let token = null;
    let iconTag = NewFriendEntityTab.TOKEN_ICON_TAG_NONE;
    switch (friendNotification.typeCode) {
      case FriendNotification.TYPE_ROOM_EVENT:
        token = new RoomEventToken(this._friend, friendNotification);
        token.iconElement?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        iconTag = NewFriendEntityTab.TOKEN_ICON_TAG_NOTIFY;
        break;
      case FriendNotification.TYPE_ACHIEVEMENT:
        token = new AchievementToken(this._friend, friendNotification, Tab.LOCALIZATION);
        token.iconElement?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        iconTag = NewFriendEntityTab.TOKEN_ICON_TAG_NOTIFY;
        break;
      case FriendNotification.TYPE_QUEST:
        token = new QuestToken(this._friend, friendNotification);
        token.iconElement?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        iconTag = NewFriendEntityTab.TOKEN_ICON_TAG_NOTIFY;
        break;
      case FriendNotification.TYPE_MESSENGER:
        iconTag = NewFriendEntityTab.TOKEN_ICON_TAG_MESSAGE;
        break;
      case FriendNotification.TYPE_PLAYING_GAME:
        token = new GameToken(this._friend, friendNotification);
        if (token.iconElement != null) {
          token.iconElement.name = NewFriendEntityTab.GAME_ICON;
          token.iconElement.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
        }
        iconTag = NewFriendEntityTab.TOKEN_ICON_TAG_GAME;
        this._isInGame = true;
        this._gameType = token.notification.message;
        break;
      case FriendNotification.TYPE_FINISHED_GAME:
        this.removeNotificationToken(FriendNotification.TYPE_PLAYING_GAME, true);
        this._isInGame = false;
        return;
      default:
        throw new Error(`Unknown friend notification type: ${friendNotification.typeCode}!`);
    }
    if (token != null && (this._notificationTokens.push(token), iconTag != null && this._window != null)) {
      let icons = this._window.findChildByName(NewFriendEntityTab.ICONS);
      if (icons != null && icons.getListItemByTag(iconTag) == null && token.iconElement != null) {
        if (!token.iconElement.tags.includes(iconTag)) {
          token.iconElement.tags.push(iconTag);
        }
        icons.addListItemAt(token.iconElement, 0);
      }
    }
    if (selected) {
      this.select(false);
    }
  }
  removeNotificationToken(typeCode, removeFromFriend) {
    if (!(this._notificationTokens == null || this._friend == null))
      for (let i = this._notificationTokens.length - 1; i > -1; i--) {
        let token = this._notificationTokens[i];
        if (token.typeCode === typeCode) {
          this._notificationTokens.splice(i, 1);
          if (removeFromFriend) {
            let index = this._friend.notifications.indexOf(token.notification);
            if (index >= 0) {
              this._friend.notifications.splice(index, 1);
            }
          }
          token.dispose();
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
    let headerItem = this._window
      .getChildByName(NewFriendEntityTab.PIECES)
      ?.getListItemByName(NewFriendEntityTab.HEADER);
    if (headerItem == null) return;
    let nameText = headerItem.findChildByName(NewFriendEntityTab.NAME);
    if (nameText != null) {
      nameText.caption = this._friend.name;
      if (Tab.CROPPER != null) {
        Tab.CROPPER.crop(nameText);
      }
    }
    let canvas = headerItem.findChildByName(NewFriendEntityTab.CANVAS);
    if (canvas != null) {
      canvas.bitmap =
        this._friend.id > 0
          ? Tab.VIEW.getAvatarFaceBitmap(this._friend.figure)
          : Tab.VIEW.getGroupIconBitmap(this._friend.figure);
      if (canvas.bitmap != null) {
        canvas.width = canvas.bitmap.width;
        canvas.height = canvas.bitmap.height;
      }
    }
  }
  allocateFriendTabWindow() {
    let friendWindow =
      NewFriendEntityTab.WINDOW_POOL.pop() ??
      null ??
      Tab.WINDOWING.buildFromXML(Tab.ASSETS.getAssetByName(NewFriendEntityTab.ENTITY_WINDOW_RESOURCE)?.content);
    if (friendWindow == null) return null;
    let canvas = friendWindow.findChildByName(NewFriendEntityTab.CANVAS);
    let header = friendWindow.findChildByName(NewFriendEntityTab.HEADER);
    let profileRegion = friendWindow.findChildByName(NewFriendEntityTab.PROFILE);
    let icons = friendWindow.findChildByName(NewFriendEntityTab.ICONS);
    let bubble = friendWindow.findChildByName(NewFriendEntityTab.BUBBLE);
    friendWindow.x = 0;
    friendWindow.y = 0;
    friendWindow.width = NewFriendEntityTab.WIDTH;
    friendWindow.height = NewFriendEntityTab.HEIGHT;
    friendWindow.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    friendWindow.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    friendWindow.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    header?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (profileRegion != null) {
      profileRegion.addEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
      profileRegion.toolTipCaption = Tab.LOCALIZATION.getLocalization("infostand.profile.link.tooltip", "");
      profileRegion.toolTipDelay = 100;
    }
    icons?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    icons?.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    icons?.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    if (canvas != null) {
      canvas.disposesBitmap = true;
    }
    if (bubble != null) {
      bubble.procedure = this.bubbleEventProc;
      bubble.y = -(bubble.height + 5);
      bubble.visible = false;
    }
    return friendWindow;
  }
  releaseFriendTabWindow(friendWindow) {
    if (friendWindow.disposed) return;
    friendWindow.procedure = null;
    friendWindow.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    friendWindow.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    friendWindow.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let header = friendWindow.findChildByName(NewFriendEntityTab.HEADER);
    header?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    header?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    header?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    let icons = friendWindow.findChildByName(NewFriendEntityTab.ICONS);
    icons?.removeEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
    icons?.removeEventListener(WindowMouseEvent.OVER, this.onMouseOver);
    icons?.removeEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    friendWindow
      .findChildByName(NewFriendEntityTab.PROFILE)
      ?.removeEventListener(WindowMouseEvent.CLICK, this.onProfileMouseEvent);
    friendWindow.width = NewFriendEntityTab.WIDTH;
    friendWindow.height = NewFriendEntityTab.HEIGHT;
    friendWindow.color = NewFriendEntityTab.DEFAULT_COLOR;
    let canvas = friendWindow.findChildByName(NewFriendEntityTab.CANVAS);
    if (canvas != null) {
      canvas.bitmap = null;
    }
    let label = friendWindow.findChildByTag(NewFriendEntityTab.LABEL);
    if (label != null) {
      label.underline = false;
    }
    NewFriendEntityTab.purgeEntityPieces(friendWindow);
    if (!NewFriendEntityTab.WINDOW_POOL.includes(friendWindow)) {
      NewFriendEntityTab.WINDOW_POOL.push(friendWindow);
    }
  }
  static purgeEntityPieces(entityWindow) {
    let pieces = entityWindow.getChildByName(NewFriendEntityTab.PIECES);
    if (pieces == null) return;
    pieces.getListItemByName(NewFriendEntityTab.FACEBOOK)?.dispose();
    pieces.getListItemByName(NewFriendEntityTab.CONTROLS)?.dispose();
    let notificationItems = [];
    pieces.groupListItemsWithTag(NewFriendEntityTab.NOTIFICATION, notificationItems);
    for (let item of notificationItems) item.parent = null;
    entityWindow.height = NewFriendEntityTab.HEIGHT;
    entityWindow.y = 0;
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
  onButtonClick = __name((event) => {
    if (!(this.disposed || this.recycled || this._friend == null) && event.window != null)
      switch (event.window.name) {
        case NewFriendEntityTab.MESSAGE:
        case NewFriendEntityTab.MESSAGE_ICON:
          Tab.VIEW.removeMessengerNotifications();
          Tab.DATA.startConversation(this._friend.id);
          this.deselect(true);
          if (event.window.name === NewFriendEntityTab.MESSAGE_ICON) {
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
  onProfileMouseEvent = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._friend != null) {
      if (Tab.TRACKING != null) {
        Tab.TRACKING.trackGoogle("extendedProfile", "friendBar_friendAvatar");
      }
      Tab.DATA.showProfile(this._friend.id);
      this.deselect(true);
    }
  }, "onProfileMouseEvent");
  bubbleEventProc = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
        case NewFriendEntityTab.BUBBLE_BUTTON_ACCEPT:
        case NewFriendEntityTab.BUBBLE_BUTTON_CLOSE:
        case NewFriendEntityTab.BUBBLE_REGION_REJECT:
          this.deselect(true);
          break;
      }
  }, "bubbleEventProc");
};
