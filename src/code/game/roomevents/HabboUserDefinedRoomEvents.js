var HabboUserDefinedRoomEvents = class extends Component {
  static {
    __name(this, "HabboUserDefinedRoomEvents");
  }
  _wiredCtrl;
  _currentRoomSession = null;
  _userName = "";
  _wiredMenu = null;
  _wiredChest = null;
  _wiredLinkController = null;
  _transactionLogs = null;
  _transactionDetails = null;
  _wiredContractController = null;
  _rewardNotificationController = null;
  _selfDonationTool = null;
  _variablesSynchronizer = null;
  _wiredEnvironment = null;
  _variablePickerHelper = null;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
    this._wiredCtrl = new UserDefinedRoomEventsCtrl(this);
    this._variablesSynchronizer = new WiredVariablesSynchronizer(this);
    this._wiredEnvironment = new WiredEnvironment(this);
    this._wiredMenu = new WiredMenuController(this, context, 0, assetLibraryCollection);
    this._wiredChest = new WiredChestController(this, context, 0, assetLibraryCollection);
    this._wiredLinkController = new WiredLinkController(context, 0, assetLibraryCollection);
    this._transactionLogs = new WiredTransactionLogsController(this, context, 0, assetLibraryCollection);
    this._transactionDetails = new WiredTransactionDetailsController(this, context, 0, assetLibraryCollection);
    this._variablePickerHelper = new NewVariablePickerHelper(this);
    this._wiredContractController = new WiredContractController(this);
    this._rewardNotificationController = new RewardNotificationController(this, context, 0, assetLibraryCollection);
    this._selfDonationTool = new SelfDonationTool(this, context, 0, assetLibraryCollection);
    this.context.attachComponent(this._wiredMenu, [new IIDWiredMenuController()]);
    this.context.attachComponent(this._wiredChest, [new IIDWiredChestController()]);
    this.context.attachComponent(this._transactionLogs, [new IIDTransactionLogsController()]);
    this.context.attachComponent(this._transactionDetails, [new IIDTransactionDetailsController()]);
    this.context.attachComponent(this._rewardNotificationController, [new IIDRewardNotificationController()]);
    this.context.attachComponent(this._selfDonationTool, [new IIDSelfDonationTool()]);
  }
  get soundManager() {
    return this._soundManager;
  }
  get dependencies() {
    let roomObjectAddedCallback = __name(
      (event) => this.roomObjectAddedHandler(event),
      "roomObjectAddedHandlerCallback",
    );
    let roomSessionStateCallback = __name(
      (event) => this.roomSessionStateEventHandler(event),
      "roomSessionStateEventHandlerCallback",
    );
    let toolbarEventCallback = __name((event) => this.onHabboToolbarEvent(event), "onHabboToolbarEventCallback");
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communication) => {
        this._communication = communication;
        if (this._communication != null) {
          if (this._incomingMessages == null) {
            this._incomingMessages = new RoomEventsIncomingMessages(this);
          }
          this._variablesSynchronizer?.onCommunicationReady();
          this._wiredEnvironment?.onCommunicationReady();
          this._wiredContractController?.onCommunicationReady();
        }
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localization) => {
        this._localization = localization;
      }),
      new ComponentDependency(new IIDHabboSoundManager(), (soundManager) => {
        this._soundManager = soundManager;
      }),
      new ComponentDependency(new IIDHabboNotifications(), (notifications) => {
        this._notifications = notifications;
      }),
      new ComponentDependency(
        new IIDHabboCatalog(),
        (catalog) => {
          this._catalog = catalog;
        },
        false,
      ),
      new ComponentDependency(
        new IIDRoomEngine(),
        (roomEngine) => {
          this._roomEngine = roomEngine;
        },
        true,
        [{ type: RoomEngineObjectEvent.ADDED, callback: roomObjectAddedCallback }],
      ),
      new ComponentDependency(new IIDRoomObjectVisualizationFactory(), (roomObjectVisualizationFactory) =>
        this.setRoomObjectVisualizationFactory(roomObjectVisualizationFactory),
      ),
      new ComponentDependency(new IIDAvatarRenderManager(), (event) => this.onAvatarRenderManagerReady(event), false),
      new ComponentDependency(new IIDHabboGroupsManager(), (event) => this.onGroupsManagerAvailable(event), false),
      new ComponentDependency(new IIDHabboRoomSessionManager(), null, false, [
        { type: RoomSessionEvent.CREATED, callback: roomSessionStateCallback },
        { type: RoomSessionEvent.STARTED, callback: roomSessionStateCallback },
        { type: RoomSessionEvent.ENDED, callback: roomSessionStateCallback },
      ]),
      new ComponentDependency(
        new IIDSessionDataManager(),
        (sessionDataManager) => {
          this._sessionDataManager = sessionDataManager;
        },
        true,
        [
          {
            type: SessionDataEvent.FURNITURE_NAMES_CHANGED,
            callback: __name(() => this._wiredCtrl?.refreshName(), "callback"),
          },
        ],
      ),
      new ComponentDependency(
        new IIDHabboRoomUI(),
        (roomUI) => {
          this._roomUI = roomUI;
        },
        false,
      ),
      new ComponentDependency(
        new IIDHabboToolbar(),
        (toolbar) => {
          this._toolbar = toolbar;
        },
        false,
        [{ type: HabboToolbarEvent.TOOLBAR_CLICK, callback: toolbarEventCallback }],
      ),
    ]);
  }
  setRoomObjectVisualizationFactory(roomObjectVisualizationFactory) {
    if (roomObjectVisualizationFactory == null) {
      this._variableFxAssetProvider = null;
      this._variableFxRendererRegistry = null;
      return;
    }
    if (!(roomObjectVisualizationFactory instanceof Component))
      throw new TypeError("Room object visualization factory must be a Component");
    this._variableFxAssetProvider = new AssetLibraryVariableFxAssetProvider(roomObjectVisualizationFactory.assets);
    this._variableFxRendererRegistry = VariableFxRendererRegistry.createDefault(this._variableFxAssetProvider);
  }
  get variableFxAssetProvider() {
    return this._variableFxAssetProvider ?? null;
  }
  get variableFxRendererRegistry() {
    return this._variableFxRendererRegistry ?? null;
  }
  get variableLeaderboardController() {
    return this._variableLeaderboardController ?? null;
  }
  onAvatarRenderManagerReady(avatarRenderManager) {
    if (this._avatarRenderManager !== avatarRenderManager) {
      this._avatarRenderManager = avatarRenderManager;
      this._variableLeaderboardController?.updateViewDependencies(this._avatarRenderManager, this._groupsManager);
    }
  }
  onGroupsManagerAvailable(groupsManager) {
    if (this._groupsManager !== groupsManager) {
      this._groupsManager = groupsManager;
      this._variableLeaderboardController?.updateViewDependencies(this._avatarRenderManager, this._groupsManager);
    }
  }
  initComponent() {
    if (this._communication != null && this._incomingMessages == null) {
      this._incomingMessages = new RoomEventsIncomingMessages(this);
    }
    if (this._communication) {
      this._wiredUiController = new WiredUIController(this);
    }
    this._variableLeaderboardController = new VariableLeaderboardController(
      this,
      this.context,
      this._avatarRenderManager,
      this._groupsManager,
    );
    this.onRoomEngineEvent = (event) => this.handleRoomEngineEvent(event);
    this._roomEngine?.events.addEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomEngineEvent);
  }
  dispose() {
    if (!this.disposed) {
      this._variableLeaderboardController?.dispose();
      this._variableLeaderboardController = null;
      this._incomingMessages?.dispose();
      this._incomingMessages = null;
      this._variablesSynchronizer?.dispose();
      this._variablesSynchronizer = null;
      this._wiredUiController?.dispose();
      this._wiredUiController = null;
      this._wiredEnvironment?.dispose();
      this._wiredEnvironment = null;
      this._wiredMenu?.dispose();
      this._wiredChest?.dispose();
      this._wiredLinkController?.dispose();
      this._transactionLogs?.dispose();
      this._transactionDetails?.dispose();
      this._wiredContractController?.dispose();
      this._rewardNotificationController?.dispose();
      this._selfDonationTool?.dispose();
      this._wiredMenu = null;
      this._wiredChest = null;
      this._wiredLinkController = null;
      this._transactionLogs = null;
      this._transactionDetails = null;
      this._wiredContractController = null;
      this._rewardNotificationController = null;
      this._selfDonationTool = null;
      this._variableFxAssetProvider = null;
      this._variableFxRendererRegistry = null;
      this._variablePickerHelper = null;
      this._avatarRenderManager = null;
      this._groupsManager = null;
      this._roomEngine?.events.removeEventListener?.(RoomEngineEvent.ROOM_DISPOSED, this.onRoomEngineEvent);
      super.dispose();
    }
  }
  get communication() {
    return this._communication;
  }
  get windowManager() {
    return this._windowManager;
  }
  get localization() {
    return this._localization;
  }
  get notifications() {
    return this._notifications;
  }
  get catalog() {
    return this._catalog;
  }
  get wiredCtrl() {
    return this._wiredCtrl;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get roomSession() {
    return this._currentRoomSession;
  }
  get roomId() {
    return this._currentRoomSession ? this._currentRoomSession.roomId : 0;
  }
  get roomUI() {
    return this._roomUI;
  }
  get roomDesktop() {
    return this._roomUI.desktop;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get userName() {
    return this._userName;
  }
  set userName(userName) {
    this._userName = userName;
  }
  get wiredMenu() {
    return this._wiredMenu;
  }
  get wiredChest() {
    return this._wiredChest;
  }
  get transactionLogs() {
    return this._transactionLogs;
  }
  get transactionDetails() {
    return this._transactionDetails;
  }
  get rewardNotificationController() {
    return this._rewardNotificationController;
  }
  get selfDonationTool() {
    return this._selfDonationTool;
  }
  get variablesSynchronizer() {
    return this._variablesSynchronizer;
  }
  get variablePickerHelper() {
    return this._variablePickerHelper;
  }
  isInputHandledByServer(inputKey) {
    return this._wiredEnvironment?.isInputHandledByServer(inputKey) ?? false;
  }
  get achievementsInRoom() {
    return this._wiredEnvironment == null ? [] : this._wiredEnvironment.achievements;
  }
  get isGameMode() {
    return this._wiredEnvironment?.clickUserOption === WiredEnvironment.CLICK_USER_CLICK_WALK_BEHIND;
  }
  stuffAdded(stuffId) {
    this._wiredCtrl.stuffAdded(stuffId);
  }
  stuffSelected(stuffId) {
    let placedObjectData = this._roomEngine?.getPlacedObjectData(this.roomId);
    if (placedObjectData != null && placedObjectData.id === -stuffId) {
      this._roomEngine?.setPlacedObjectData(this.roomId, null);
      return;
    }
    this._wiredCtrl.stuffSelected(stuffId);
    this._wiredMenu.furniSelected(stuffId);
  }
  userSelected(roomObjectId) {
    if (this.hasClickUserWired()) {
      this.send(new WiredClickUserMessageComposer(roomObjectId));
    }
    this._wiredMenu.userSelected(roomObjectId);
  }
  showInspectButton() {
    return this._wiredMenu.isEnabled && this._wiredMenu.hasReadPermission && this.wiredMenu.wiredInspectButton;
  }
  showToolbarMenuButton() {
    return this._wiredMenu.isEnabled && this._wiredMenu.hasReadPermission && this.wiredMenu.wiredMenuButton;
  }
  createSafetyWarningView(onConfirm) {
    return new WiredUISafetyWarningView(this, onConfirm, true);
  }
  sendContextMenuOptionSelected(isUser, targetId, optionId) {
    this.send(new WiredContextMenuOptionSelectedMessageComposer(isUser, targetId, optionId));
  }
  enabledAchievements() {
    return this.hasClickUserWired();
  }
  hasClickUserWired() {
    return this._wiredEnvironment?.hasClickUserWired ?? false;
  }
  switchPlayTestMode() {
    this._wiredMenu.setPlayTestMode(!this._wiredMenu.playTestMode, true, true);
  }
  resetCache() {
    this._wiredCtrl.clearCache();
  }
  hasWiredUIOpen() {
    return this._wiredCtrl.hasUIOpen() || this._wiredMenu.hasUIOpen();
  }
  send(messageComposer) {
    this._communication.connection.send(messageComposer);
  }
  createLinkEvent(link) {
    this.context.createLinkEvent(link);
  }
  getXmlWindow(assetName) {
    let window = null;
    try {
      let asset = this.assets.getAssetByName(`${assetName}_xml`);
      window = this._windowManager.buildFromXML(asset?.content);
    } catch {}
    return window;
  }
  refreshButton(container, buttonName, visible, callback, buttonId, imageNameOverride = null) {
    let imageName = imageNameOverride ?? buttonName;
    let button = container.findChildByName(buttonName);
    if (button != null) {
      if (!visible) {
        button.visible = false;
        return;
      }
      this.prepareButton(button, imageName, callback, buttonId);
      button.visible = true;
    }
  }
  getButtonImage(name, suffix = "_png") {
    let assetName = `${name}${suffix}`;
    return this.assets.getAssetByName(assetName)?.content?.clone() ?? null;
  }
  prepareButton(bitmapWrapperController, imageName, callback, buttonId) {
    bitmapWrapperController.id = buttonId;
    bitmapWrapperController.procedure = callback;
    if (bitmapWrapperController.bitmap == null) {
      bitmapWrapperController.bitmap = this.getButtonImage(imageName);
      if (bitmapWrapperController.bitmap != null) {
        bitmapWrapperController.width = bitmapWrapperController.bitmap.width;
        bitmapWrapperController.height = bitmapWrapperController.bitmap.height;
      }
    }
  }
  roomObjectAddedHandler = __name((event) => {
    let objectId = Number(event.objectId);
    switch (Number(event.category)) {
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE:
        this._wiredCtrl.stuffAdded(objectId);
        break;
      case RoomObjectCategoryEnum.OBJECT_CATEGORY_WALLITEM:
        this._wiredCtrl.stuffAdded(-objectId);
        break;
    }
  }, "roomObjectAddedHandler");
  roomSessionStateEventHandler = __name((event) => {
    if (this._roomEngine != null)
      switch (event.type) {
        case RoomSessionEvent.CREATED:
          this._currentRoomSession = event.session;
          break;
        case RoomSessionEvent.STARTED:
          this._currentRoomSession = event.session;
          this._variableLeaderboardController?.roomSessionStarted();
          break;
        case RoomSessionEvent.ENDED:
          this._variableLeaderboardController?.roomSessionEnded();
          this._currentRoomSession = event.session;
          this._wiredEnvironment?.leaveRoom();
          break;
      }
  }, "roomSessionStateEventHandler");
  onHabboToolbarEvent = __name((event) => {
    if (event.type === HabboToolbarEvent.TOOLBAR_CLICK && event.iconId === HabboToolbarIconEnum.WIRED_MENU) {
      this._wiredMenu.toggleView();
    }
  }, "onHabboToolbarEvent");
  handleRoomEngineEvent = __name((event) => {
    if (event != null && event.type === RoomEngineEvent.ROOM_DISPOSED) {
      this._variableLeaderboardController?.roomDisposed(event.roomId);
      this._variablesSynchronizer?.clear();
      this._wiredEnvironment?.clear();
      this._wiredCtrl.close();
      this._wiredContractController?.clear();
      this._wiredUiController?.clear();
    }
  }, "handleRoomEngineEvent");
};
