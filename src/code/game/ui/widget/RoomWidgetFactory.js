var RoomWidgetFactory = class {
  constructor(host) {
    this._host = host;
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
  createWidget(widgetType, roomWidgetHandler) {
    let host = this._host;
    let windowManager = host?.windowManager ?? null;
    let assets = host?.assets ?? null;
    let localization = host?.localization ?? null;
    let assetLibrary = assets;
    let localizationManager = localization;
    if (host == null || windowManager == null) return null;
    switch (widgetType) {
      case RoomWidgetEnum.CHAT_INPUT_WIDGET:
        return new RoomChatInputWidget(
          roomWidgetHandler,
          windowManager,
          assets,
          localization,
          {
            get habbiconController() {
              return host.habbiconController;
            },
            get inventory() {
              return host.inventory;
            },
            friendBarView: host.friendBarView,
            toolbar: host.toolbar,
            context: { createLinkEvent: __name((link) => host.context.createLinkEvent(link), "createLinkEvent") },
            getProperty: __name((key, defaultValue) => host.getProperty(key) || (defaultValue ?? ""), "getProperty"),
            getBoolean: __name((key) => host.getBoolean(key), "getBoolean"),
          },
          host.desktop,
        );
      case RoomWidgetEnum.INFOSTAND_WIDGET:
        return new InfoStandWidget(roomWidgetHandler, windowManager, assets, localization, host);
      case RoomWidgetEnum.AVATAR_INFO:
        return new AvatarInfoWidget(
          roomWidgetHandler,
          windowManager,
          assets,
          host,
          localization,
          host,
          host.catalog,
          host.userDefinedRoomEvents,
        );
      case RoomWidgetEnum.ME_MENU_WIDGET:
        return new MeMenuWidget(roomWidgetHandler, windowManager, assets, localization, host);
      case RoomWidgetEnum.FURNI_PLACEHOLDER_WIDGET:
        return new PlaceholderWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.FURNI_CREDIT_WIDGET:
        return new CreditFurniWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.FURNI_STICKIE_WIDGET:
        return new StickieFurniWidget(roomWidgetHandler, windowManager, assetLibrary);
      case RoomWidgetEnum.FURNI_PRESENT_WIDGET:
        return new PresentFurniWidget(
          roomWidgetHandler,
          windowManager,
          assets,
          localization,
          host,
          host.catalog,
          host.inventory,
          host.roomEngine,
        );
      case RoomWidgetEnum.FURNI_TROPHY_WIDGET:
        return new TrophyFurniWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager, host);
      case RoomWidgetEnum.FURNI_ACHIEVEMENT_RESOLUTION_ENGRAVING:
        return new AchievementResolutionTrophyFurniWidget(
          roomWidgetHandler,
          windowManager,
          assetLibrary,
          localizationManager,
          host,
        );
      case RoomWidgetEnum.FURNITURE_LABEL:
        return new FurnitureLabelWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.FURNI_ECOTRONBOX_WIDGET:
        return new EcotronBoxFurniWidget(roomWidgetHandler, windowManager, assetLibrary);
      case RoomWidgetEnum.FURNI_PET_PACKAGE_WIDGET:
        return new PetPackageFurniWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.DOORBELL:
        return new DoorbellWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.LOADINGBAR:
        return new LoadingBarWidget(roomWidgetHandler, windowManager, assets, localization, host);
      case RoomWidgetEnum.ROOM_QUEUE:
        return new RoomQueueWidget(roomWidgetHandler, windowManager, assets, localization, host);
      case RoomWidgetEnum.POLL:
        return new PollWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.USER_CHOOSER:
        return new UsersChooserWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.FURNI_CHOOSER:
        return new FurniChooserWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.DIMMER:
        return new DimmerFurniWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.FRIEND_REQUEST:
        return new FriendRequestWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager, host);
      case RoomWidgetEnum.CLOTHING_CHANGE:
        return new ClothingChangeFurnitureWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.CONVERSION_TRACKING:
        return new RoomWidgetBase(roomWidgetHandler, windowManager);
      case RoomWidgetEnum.LOCATION_WIDGET:
        return new RoomWidgetBase(roomWidgetHandler, windowManager);
      case RoomWidgetEnum.PLAYLIST_EDITOR_WIDGET:
        return new PlayListEditorWidget(
          roomWidgetHandler,
          windowManager,
          host.soundManager,
          assets,
          localization,
          host,
          host.catalog,
        );
      case RoomWidgetEnum.SPAMWALL_POSTIT_WIDGET:
        return new SpamWallPostItFurniWidget(roomWidgetHandler, windowManager, assets);
      case RoomWidgetEnum.EFFECTS:
        return new EffectsWidget(roomWidgetHandler, windowManager, assets);
      case RoomWidgetEnum.MANNEQUIN:
        return new MannequinWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.FURNITURE_CONTEXT_MENU:
        return new FurnitureContextMenuWidget(
          roomWidgetHandler,
          windowManager,
          assets,
          host,
          localization,
          host,
          host.habboGroupsManager,
          host.catalog,
        );
      case RoomWidgetEnum.CAMERA:
        return new CameraWidget(roomWidgetHandler, windowManager, assets, host, localization, host);
      case RoomWidgetEnum.ROOM_BACKGROUND_COLOR:
        return new BackgroundColorFurniWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.AREA_HIDE:
        return new AreaHideFurniWidget(
          roomWidgetHandler,
          windowManager,
          assetLibrary,
          localizationManager,
          host.roomEngine,
        );
      case RoomWidgetEnum.CUSTOM_USER_NOTIFICATION:
        return new CustomUserNotificationWidget(roomWidgetHandler, windowManager, assets);
      case RoomWidgetEnum.FRIEND_FURNI_CONFIRM:
        return new FriendFurniConfirmWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.FRIEND_FURNI_ENGRAVING:
        return new FriendFurniEngravingWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.HIGH_SCORE_DISPLAY:
        return new HighScoreDisplayWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.CUSTOM_STACK_HEIGHT:
        return new CustomStackHeightWidget(roomWidgetHandler, windowManager, assets, localization);
      case RoomWidgetEnum.RENTABLESPACE:
        return new RentableSpaceDisplayWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.YOUTUBE:
        return new YoutubeDisplayWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.VIMEO:
        return new VimeoDisplayWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.ROOM_TOOLS:
        return new RoomToolsWidget(roomWidgetHandler, windowManager, assets, host.desktop, host.freeFlowChat);
      case RoomWidgetEnum.EXTERNAL_IMAGE:
        return new ExternalImageWidget(
          roomWidgetHandler,
          windowManager,
          assets,
          localization,
          host.inventory,
          host.habboHelp,
          host.roomEngine,
          host,
        );
      case RoomWidgetEnum.WORD_QUIZZ:
        return new WordQuizWidget(roomWidgetHandler, windowManager, assetLibrary, localizationManager);
      case RoomWidgetEnum.UI_HELP_BUBBLE:
        return new UiHelpBubblesWidget(
          roomWidgetHandler,
          windowManager,
          assets,
          localization,
          host.friendBarView,
          host.toolbar,
          host.desktop,
          host,
        );
      case RoomWidgetEnum.ROOM_THUMBNAIL_CAMERA:
        return new RoomThumbnailCameraWidget(roomWidgetHandler, windowManager, assets, host, localization, host);
      case RoomWidgetEnum.ROOM_LINK:
        return new FurnitureRoomLinkWidget(roomWidgetHandler, windowManager);
      case RoomWidgetEnum.CRAFTING:
        return new CraftingWidget(roomWidgetHandler, windowManager, host);
    }
    return null;
  }
};
