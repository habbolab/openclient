function getComponentInstallers() {
  return Object.freeze([
    {
      name: "HabboTrackingLib",
      install: __name(
        (context) => attachComponent(context, new HabboTrackingBootstrap(context, 0, null), [new IIDHabboTracking()]),
        "install",
      ),
    },
    {
      name: "CoreCommunicationFrameworkLib",
      install: __name(
        (context) =>
          attachComponent(context, new CoreCommunicationManagerBootstrap(context, 0), [
            new IIDCoreCommunicationManager(),
          ]),
        "install",
      ),
    },
    {
      name: "HabboRoomObjectLogicLib",
      install: __name(
        (context) => attachComponent(context, new RoomObjectFactoryBootstrap(context, 0), [new IIDRoomObjectFactory()]),
        "install",
      ),
    },
    {
      name: "HabboRoomObjectVisualizationLib",
      preloadAssets: preloadRoomObjectVisualizationAssets,
      install: __name(
        (context) =>
          attachComponent(
            context,
            new RoomObjectVisualizationFactoryBootstrap(
              context,
              0,
              requirePreloadedAssetLibrary(roomObjectVisualizationLib),
            ),
            [new IIDRoomObjectVisualizationFactory()],
          ),
        "install",
      ),
    },
    {
      name: "RoomManagerLib",
      preloadAssets: loadRoomManagerAssetLibraries,
      install: __name(
        (context) => attachComponent(context, new RoomManagerBootstrap(context, 0), [new IIDRoomManager()]),
        "install",
      ),
    },
    {
      name: "RoomSpriteRendererLib",
      install: __name(
        (context) =>
          attachComponent(context, new RoomRendererFactoryBootstrap(context, 0), [new IIDRoomRendererFactory()]),
        "install",
      ),
    },
    {
      name: "HabboRoomSessionManagerLib",
      install: __name(
        (context) =>
          attachComponent(context, new RoomSessionManagerBootstrap(context, 0), [new IIDHabboRoomSessionManager()]),
        "install",
      ),
    },
    {
      name: "HabboAvatarRenderLib",
      preloadAssets: loadAvatarRenderAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getAvatarRenderAssetLibrary,
              (assetLibrary) => new AvatarRenderManagerBootstrap(context, 0, assetLibrary),
            ),
            [new IIDAvatarRenderManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboSessionDataManagerLib",
      install: __name(
        (context) =>
          attachComponent(context, new SessionDataManagerBootstrap(context, 0), [new IIDSessionDataManager()]),
        "install",
      ),
    },
    {
      name: "HabboConfigurationCom",
      preloadAssets: loadConfigurationManagerLibraries,
      install: __name(
        (context) =>
          attachComponent(
            context,
            new HabboConfigurationManagerBootstrap(
              context,
              0,
              requirePreloadedAssetLibrary(configurationComLibraryHandle),
            ),
            [new IIDHabboConfigurationManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboLocalizationCom",
      preloadAssets: loadLocalizationManagerLibraries,
      install: __name(
        (context) =>
          attachComponent(context, createLocalizationManagerBootstrap(context, 0), [
            new IIDCoreLocalizationManager(),
            new IIDHabboLocalizationManager(),
          ]),
        "install",
      ),
    },
    {
      name: "HabboWindowManagerCom",
      preloadAssets: preloadWindowManagerAssets,
      install: __name(
        (context) =>
          attachComponent(
            context,
            new HabboWindowManagerComponentBootstrap(
              context,
              0,
              requirePreloadedAssetLibrary(windowManagerComLibraryHandle),
            ),
            [new IIDHabboWindowManager(), new IIDCoreWindowManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboCommunicationCom",
      install: __name(
        (context) =>
          attachComponent(context, new HabboCommunicationManagerBootstrap(context, 0, null), [
            new IIDHabboCommunicationManager(),
          ]),
        "install",
      ),
    },
    {
      name: "HabboCommunicationDemoCom",
      preloadAssets: loadCommunicationDemoAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getCommunicationDemoAssetLibrary,
              (assetLibrary) => new HabboCommunicationDemoBootstrap(context, 0, assetLibrary),
            ),
            [],
          ),
        "install",
      ),
    },
    {
      name: "HabboNavigatorCom",
      preloadAssets: loadNavigatorAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getNavigatorAssetLibrary,
              (assetLibrary) => new HabboNavigatorBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboNavigator()],
          ),
        "install",
      ),
    },
    {
      name: "HabboFriendListCom",
      preloadAssets: loadFriendListAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getFriendListAssetLibrary,
              (assetLibrary) => new HabboFriendListBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboFriendList()],
          ),
        "install",
      ),
    },
    {
      name: "HabboMessengerCom",
      preloadAssets: loadMessengerAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getMessengerAssetLibrary,
              (assetLibrary) => new HabboMessengerBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboMessenger()],
          ),
        "install",
      ),
    },
    {
      name: "HabboInventoryCom",
      preloadAssets: loadInventoryAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getInventoryAssetLibrary,
              (assetLibrary) => new HabboInventoryBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboInventory()],
          ),
        "install",
      ),
    },
    {
      name: "HabboToolbarCom",
      preloadAssets: loadToolbarAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getToolbarAssetLibrary,
              (assetLibrary) => new HabboToolbarBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboToolbar()],
          ),
        "install",
      ),
    },
    {
      name: "HabboCatalogCom",
      preloadAssets: loadCatalogAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getCatalogAssetLibrary,
              (assetLibrary) => new HabboCatalogBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboCatalog()],
          ),
        "install",
      ),
    },
    {
      name: "HabboRoomEngineCom",
      install: __name(
        (context) => attachComponent(context, new RoomEngineBootstrap(context, 0), [new IIDRoomEngine()]),
        "install",
      ),
    },
    {
      name: "HabboRoomUICom",
      preloadAssets: loadRoomUIAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getRoomUIAssetLibrary,
              (assetLibrary) => new RoomUIBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboRoomUI()],
          ),
        "install",
      ),
    },
    {
      name: "HabboAvatarEditorCom",
      preloadAssets: loadAvatarEditorAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getAvatarEditorAssetLibrary,
              (assetLibrary) => new HabboAvatarEditorManagerBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboAvatarEditor()],
          ),
        "install",
      ),
    },
    {
      name: "HabboNotificationsCom",
      preloadAssets: loadNotificationsAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getNotificationsAssetLibrary,
              (assetLibrary) => new HabboNotificationsBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboNotifications()],
          ),
        "install",
      ),
    },
    {
      name: "HabboHelpCom",
      preloadAssets: loadHelpAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getHelpAssetLibrary,
              (assetLibrary) => new HabboHelpBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboHelp()],
          ),
        "install",
      ),
    },
    {
      name: "HabboAdManagerCom",
      install: __name(
        (context) => attachComponent(context, new AdManagerBootstrap(context, 0, null), [new IIDHabboAdManager()]),
        "install",
      ),
    },
    {
      name: "HabboModerationCom",
      preloadAssets: loadModerationAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getModerationAssetLibrary,
              (assetLibrary) => new ModerationManagerBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboModeration()],
          ),
        "install",
      ),
    },
    {
      name: "HabboUserDefinedRoomEventsCom",
      preloadAssets: loadUserDefinedRoomEventsAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getUserDefinedRoomEventsAssetLibrary,
              (assetLibrary) => new HabboUserDefinedRoomEventsBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboUserDefinedRoomEvents()],
          ),
        "install",
      ),
    },
    {
      name: "HabboSoundManagerFlash10Com",
      preloadAssets: loadSoundManagerAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getSoundManagerAssetLibrary,
              (assetLibrary) => new HabboSoundManagerFlash10Bootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboSoundManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboQuestEngineCom",
      preloadAssets: loadQuestEngineAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getQuestEngineAssetLibrary,
              (assetLibrary) => new HabboQuestEngineBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboQuestEngine()],
          ),
        "install",
      ),
    },
    {
      name: "HabboFriendBarCom",
      preloadAssets: loadFriendBarAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getFriendBarAssetLibrary,
              (assetLibrary) => new HabboFriendBarBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboFriendBar()],
          ),
        "install",
      ),
    },
    {
      name: "HabboGroupsCom",
      preloadAssets: loadGroupsAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getGroupsAssetLibrary,
              (assetLibrary) => new HabboGroupsManagerBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboGroupsManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboGamesCom",
      preloadAssets: loadGamesAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getGamesAssetLibrary,
              (assetLibrary) => new HabboGameManagerBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboGameManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboFreeFlowChatCom",
      preloadAssets: loadFreeFlowChatAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getFreeFlowChatAssetLibrary,
              (assetLibrary) => new HabboFreeFlowChatBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboFreeFlowChat()],
          ),
        "install",
      ),
    },
    {
      name: "HabboNewNavigatorCom",
      preloadAssets: loadNewNavigatorAssetLibrary,
      install: __name(
        (context) =>
          attachComponent(
            context,
            createWithPreloadedLibrary(
              getNewNavigatorAssetLibrary,
              (assetLibrary) => new HabboNewNavigatorBootstrap(context, 0, assetLibrary),
            ),
            [new IIDHabboNewNavigator()],
          ),
        "install",
      ),
    },
  ]);
}
__name(getComponentInstallers, "getComponentInstallers");
