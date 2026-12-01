var RoomWidgetFactory = class {
  constructor(e) {
    this._host = e;
  }
  static {
    __name(this, "RoomWidgetFactory");
  }
  get disposed() {
    return this._host == null;
  }
  dispose() {
    this._host = null;
  }
  createWidget(e, t) {
    let r = this._host;
    let a = r?.windowManager ?? null;
    let s = r?.assets ?? null;
    let o = r?.localization ?? null;
    let d = s;
    let c = o;
    if (r == null || a == null) return null;
    switch (e) {
      case RoomWidgetEnum.CHAT_INPUT_WIDGET:
        return new RoomChatInputWidget(
          t,
          a,
          s,
          o,
          {
            get habbiconController() {
              return r.habbiconController;
            },
            get inventory() {
              return r.inventory;
            },
            friendBarView: r.friendBarView,
            toolbar: r.toolbar,
            context: { createLinkEvent: __name((f) => r.context.createLinkEvent(f), "createLinkEvent") },
            getProperty: __name((f, l) => r.getProperty(f) || (l ?? ""), "getProperty"),
            getBoolean: __name((f) => r.getBoolean(f), "getBoolean"),
          },
          r.desktop,
        );
      case RoomWidgetEnum.INFOSTAND_WIDGET:
        return new InfoStandWidget(t, a, s, o, r);
      case RoomWidgetEnum.AVATAR_INFO:
        return new AvatarInfoWidget(t, a, s, r, o, r, r.catalog, r.userDefinedRoomEvents);
      case RoomWidgetEnum.ME_MENU_WIDGET:
        return new MeMenuWidget(t, a, s, o, r);
      case RoomWidgetEnum.FURNI_PLACEHOLDER_WIDGET:
        return new PlaceholderWidget(t, a, s, o);
      case RoomWidgetEnum.FURNI_CREDIT_WIDGET:
        return new CreditFurniWidget(t, a, d, c);
      case RoomWidgetEnum.FURNI_STICKIE_WIDGET:
        return new StickieFurniWidget(t, a, d);
      case RoomWidgetEnum.FURNI_PRESENT_WIDGET:
        return new PresentFurniWidget(t, a, s, o, r, r.catalog, r.inventory, r.roomEngine);
      case RoomWidgetEnum.FURNI_TROPHY_WIDGET:
        return new TrophyFurniWidget(t, a, d, c, r);
      case RoomWidgetEnum.FURNI_ACHIEVEMENT_RESOLUTION_ENGRAVING:
        return new AchievementResolutionTrophyFurniWidget(t, a, d, c, r);
      case RoomWidgetEnum.FURNITURE_LABEL:
        return new FurnitureLabelWidget(t, a, d, c);
      case RoomWidgetEnum.FURNI_ECOTRONBOX_WIDGET:
        return new EcotronBoxFurniWidget(t, a, d);
      case RoomWidgetEnum.FURNI_PET_PACKAGE_WIDGET:
        return new PetPackageFurniWidget(t, a, d, c);
      case RoomWidgetEnum.DOORBELL:
        return new DoorbellWidget(t, a, d, c);
      case RoomWidgetEnum.LOADINGBAR:
        return new LoadingBarWidget(t, a, s, o, r);
      case RoomWidgetEnum.ROOM_QUEUE:
        return new RoomQueueWidget(t, a, s, o, r);
      case RoomWidgetEnum.POLL:
        return new PollWidget(t, a, s, o);
      case RoomWidgetEnum.USER_CHOOSER:
        return new UsersChooserWidget(t, a, s, o);
      case RoomWidgetEnum.FURNI_CHOOSER:
        return new FurniChooserWidget(t, a, s, o);
      case RoomWidgetEnum.DIMMER:
        return new DimmerFurniWidget(t, a, s, o);
      case RoomWidgetEnum.FRIEND_REQUEST:
        return new FriendRequestWidget(t, a, d, c, r);
      case RoomWidgetEnum.CLOTHING_CHANGE:
        return new ClothingChangeFurnitureWidget(t, a, s, o);
      case RoomWidgetEnum.CONVERSION_TRACKING:
        return new RoomWidgetBase(t, a);
      case RoomWidgetEnum.LOCATION_WIDGET:
        return new RoomWidgetBase(t, a);
      case RoomWidgetEnum.PLAYLIST_EDITOR_WIDGET:
        return new PlayListEditorWidget(t, a, r.soundManager, s, o, r, r.catalog);
      case RoomWidgetEnum.SPAMWALL_POSTIT_WIDGET:
        return new SpamWallPostItFurniWidget(t, a, s);
      case RoomWidgetEnum.EFFECTS:
        return new EffectsWidget(t, a, s);
      case RoomWidgetEnum.MANNEQUIN:
        return new MannequinWidget(t, a, s, o);
      case RoomWidgetEnum.FURNITURE_CONTEXT_MENU:
        return new FurnitureContextMenuWidget(t, a, s, r, o, r, r.habboGroupsManager, r.catalog);
      case RoomWidgetEnum.CAMERA:
        return new CameraWidget(t, a, s, r, o, r);
      case RoomWidgetEnum.ROOM_BACKGROUND_COLOR:
        return new BackgroundColorFurniWidget(t, a, s, o);
      case RoomWidgetEnum.AREA_HIDE:
        return new AreaHideFurniWidget(t, a, d, c, r.roomEngine);
      case RoomWidgetEnum.CUSTOM_USER_NOTIFICATION:
        return new CustomUserNotificationWidget(t, a, s);
      case RoomWidgetEnum.FRIEND_FURNI_CONFIRM:
        return new FriendFurniConfirmWidget(t, a, s, o);
      case RoomWidgetEnum.FRIEND_FURNI_ENGRAVING:
        return new FriendFurniEngravingWidget(t, a, s, o);
      case RoomWidgetEnum.HIGH_SCORE_DISPLAY:
        return new HighScoreDisplayWidget(t, a, s, o);
      case RoomWidgetEnum.CUSTOM_STACK_HEIGHT:
        return new CustomStackHeightWidget(t, a, s, o);
      case RoomWidgetEnum.RENTABLESPACE:
        return new RentableSpaceDisplayWidget(t, a, d, c);
      case RoomWidgetEnum.YOUTUBE:
        return new YoutubeDisplayWidget(t, a, d, c);
      case RoomWidgetEnum.VIMEO:
        return new VimeoDisplayWidget(t, a, d, c);
      case RoomWidgetEnum.ROOM_TOOLS:
        return new RoomToolsWidget(t, a, s, r.desktop, r.freeFlowChat);
      case RoomWidgetEnum.EXTERNAL_IMAGE:
        return new ExternalImageWidget(t, a, s, o, r.inventory, r.habboHelp, r.roomEngine, r);
      case RoomWidgetEnum.WORD_QUIZZ:
        return new WordQuizWidget(t, a, d, c);
      case RoomWidgetEnum.UI_HELP_BUBBLE:
        return new UiHelpBubblesWidget(t, a, s, o, r.friendBarView, r.toolbar, r.desktop, r);
      case RoomWidgetEnum.ROOM_THUMBNAIL_CAMERA:
        return new RoomThumbnailCameraWidget(t, a, s, r, o, r);
      case RoomWidgetEnum.ROOM_LINK:
        return new FurnitureRoomLinkWidget(t, a);
      case RoomWidgetEnum.CRAFTING:
        return new CraftingWidget(t, a, r);
    }
    return null;
  }
};
