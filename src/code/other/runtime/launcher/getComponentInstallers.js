function getComponentInstallers() {
  return Object.freeze([
    {
      name: "HabboTrackingLib",
      install: __name(
        (i) => attachComponent(i, new HabboTrackingBootstrap(i, 0, null), [new IIDHabboTracking()]),
        "install",
      ),
    },
    {
      name: "CoreCommunicationFrameworkLib",
      install: __name(
        (i) => attachComponent(i, new CoreCommunicationManagerBootstrap(i, 0), [new IIDCoreCommunicationManager()]),
        "install",
      ),
    },
    {
      name: "HabboRoomObjectLogicLib",
      install: __name(
        (i) => attachComponent(i, new RoomObjectFactoryBootstrap(i, 0), [new IIDRoomObjectFactory()]),
        "install",
      ),
    },
    {
      name: "HabboRoomObjectVisualizationLib",
      preloadAssets: preloadRoomObjectVisualizationAssets,
      install: __name(
        (i) =>
          attachComponent(
            i,
            new RoomObjectVisualizationFactoryBootstrap(i, 0, requirePreloadedAssetLibrary(roomObjectVisualizationLib)),
            [new IIDRoomObjectVisualizationFactory()],
          ),
        "install",
      ),
    },
    {
      name: "RoomManagerLib",
      preloadAssets: loadRoomManagerAssetLibraries,
      install: __name((i) => attachComponent(i, new RoomManagerBootstrap(i, 0), [new IIDRoomManager()]), "install"),
    },
    {
      name: "RoomSpriteRendererLib",
      install: __name(
        (i) => attachComponent(i, new RoomRendererFactoryBootstrap(i, 0), [new IIDRoomRendererFactory()]),
        "install",
      ),
    },
    {
      name: "HabboRoomSessionManagerLib",
      install: __name(
        (i) => attachComponent(i, new RoomSessionManagerBootstrap(i, 0), [new IIDHabboRoomSessionManager()]),
        "install",
      ),
    },
    {
      name: "HabboAvatarRenderLib",
      preloadAssets: loadAvatarRenderAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getAvatarRenderAssetLibrary, (e) => new AvatarRenderManagerBootstrap(i, 0, e)),
            [new IIDAvatarRenderManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboSessionDataManagerLib",
      install: __name(
        (i) => attachComponent(i, new SessionDataManagerBootstrap(i, 0), [new IIDSessionDataManager()]),
        "install",
      ),
    },
    {
      name: "HabboConfigurationCom",
      preloadAssets: loadConfigurationManagerLibraries,
      install: __name(
        (i) =>
          attachComponent(
            i,
            new HabboConfigurationManagerBootstrap(i, 0, requirePreloadedAssetLibrary(configurationComLibraryHandle)),
            [new IIDHabboConfigurationManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboLocalizationCom",
      preloadAssets: loadLocalizationManagerLibraries,
      install: __name(
        (i) =>
          attachComponent(i, createLocalizationManagerBootstrap(i, 0), [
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
        (i) =>
          attachComponent(
            i,
            new HabboWindowManagerComponentBootstrap(i, 0, requirePreloadedAssetLibrary(windowManagerComLibraryHandle)),
            [new IIDHabboWindowManager(), new IIDCoreWindowManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboCommunicationCom",
      install: __name(
        (i) =>
          attachComponent(i, new HabboCommunicationManagerBootstrap(i, 0, null), [new IIDHabboCommunicationManager()]),
        "install",
      ),
    },
    {
      name: "HabboCommunicationDemoCom",
      preloadAssets: loadCommunicationDemoAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(
              getCommunicationDemoAssetLibrary,
              (e) => new HabboCommunicationDemoBootstrap(i, 0, e),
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
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getNavigatorAssetLibrary, (e) => new HabboNavigatorBootstrap(i, 0, e)),
            [new IIDHabboNavigator()],
          ),
        "install",
      ),
    },
    {
      name: "HabboFriendListCom",
      preloadAssets: loadFriendListAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getFriendListAssetLibrary, (e) => new HabboFriendListBootstrap(i, 0, e)),
            [new IIDHabboFriendList()],
          ),
        "install",
      ),
    },
    {
      name: "HabboMessengerCom",
      preloadAssets: loadMessengerAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getMessengerAssetLibrary, (e) => new HabboMessengerBootstrap(i, 0, e)),
            [new IIDHabboMessenger()],
          ),
        "install",
      ),
    },
    {
      name: "HabboInventoryCom",
      preloadAssets: loadInventoryAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getInventoryAssetLibrary, (e) => new HabboInventoryBootstrap(i, 0, e)),
            [new IIDHabboInventory()],
          ),
        "install",
      ),
    },
    {
      name: "HabboToolbarCom",
      preloadAssets: loadToolbarAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getToolbarAssetLibrary, (e) => new HabboToolbarBootstrap(i, 0, e)),
            [new IIDHabboToolbar()],
          ),
        "install",
      ),
    },
    {
      name: "HabboCatalogCom",
      preloadAssets: loadCatalogAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getCatalogAssetLibrary, (e) => new HabboCatalogBootstrap(i, 0, e)),
            [new IIDHabboCatalog()],
          ),
        "install",
      ),
    },
    {
      name: "HabboRoomEngineCom",
      install: __name((i) => attachComponent(i, new RoomEngineBootstrap(i, 0), [new IIDRoomEngine()]), "install"),
    },
    {
      name: "HabboRoomUICom",
      preloadAssets: loadRoomUIAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getRoomUIAssetLibrary, (e) => new RoomUIBootstrap(i, 0, e)),
            [new IIDHabboRoomUI()],
          ),
        "install",
      ),
    },
    {
      name: "HabboAvatarEditorCom",
      preloadAssets: loadAvatarEditorAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(
              getAvatarEditorAssetLibrary,
              (e) => new HabboAvatarEditorManagerBootstrap(i, 0, e),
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
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getNotificationsAssetLibrary, (e) => new HabboNotificationsBootstrap(i, 0, e)),
            [new IIDHabboNotifications()],
          ),
        "install",
      ),
    },
    {
      name: "HabboHelpCom",
      preloadAssets: loadHelpAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getHelpAssetLibrary, (e) => new HabboHelpBootstrap(i, 0, e)),
            [new IIDHabboHelp()],
          ),
        "install",
      ),
    },
    {
      name: "HabboAdManagerCom",
      install: __name(
        (i) => attachComponent(i, new AdManagerBootstrap(i, 0, null), [new IIDHabboAdManager()]),
        "install",
      ),
    },
    {
      name: "HabboModerationCom",
      preloadAssets: loadModerationAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getModerationAssetLibrary, (e) => new ModerationManagerBootstrap(i, 0, e)),
            [new IIDHabboModeration()],
          ),
        "install",
      ),
    },
    {
      name: "HabboUserDefinedRoomEventsCom",
      preloadAssets: loadUserDefinedRoomEventsAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(
              getUserDefinedRoomEventsAssetLibrary,
              (e) => new HabboUserDefinedRoomEventsBootstrap(i, 0, e),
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
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(
              getSoundManagerAssetLibrary,
              (e) => new HabboSoundManagerFlash10Bootstrap(i, 0, e),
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
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getQuestEngineAssetLibrary, (e) => new HabboQuestEngineBootstrap(i, 0, e)),
            [new IIDHabboQuestEngine()],
          ),
        "install",
      ),
    },
    {
      name: "HabboFriendBarCom",
      preloadAssets: loadFriendBarAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getFriendBarAssetLibrary, (e) => new HabboFriendBarBootstrap(i, 0, e)),
            [new IIDHabboFriendBar()],
          ),
        "install",
      ),
    },
    {
      name: "HabboGroupsCom",
      preloadAssets: loadGroupsAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getGroupsAssetLibrary, (e) => new HabboGroupsManagerBootstrap(i, 0, e)),
            [new IIDHabboGroupsManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboGamesCom",
      preloadAssets: loadGamesAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getGamesAssetLibrary, (e) => new HabboGameManagerBootstrap(i, 0, e)),
            [new IIDHabboGameManager()],
          ),
        "install",
      ),
    },
    {
      name: "HabboFreeFlowChatCom",
      preloadAssets: loadFreeFlowChatAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getFreeFlowChatAssetLibrary, (e) => new HabboFreeFlowChatBootstrap(i, 0, e)),
            [new IIDHabboFreeFlowChat()],
          ),
        "install",
      ),
    },
    {
      name: "HabboNewNavigatorCom",
      preloadAssets: loadNewNavigatorAssetLibrary,
      install: __name(
        (i) =>
          attachComponent(
            i,
            createWithPreloadedLibrary(getNewNavigatorAssetLibrary, (e) => new HabboNewNavigatorBootstrap(i, 0, e)),
            [new IIDHabboNewNavigator()],
          ),
        "install",
      ),
    },
  ]);
}
__name(getComponentInstallers, "getComponentInstallers");
