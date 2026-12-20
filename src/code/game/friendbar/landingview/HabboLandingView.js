var HabboLandingView = class extends AbstractView {
  static {
    __name(this, "HabboLandingView");
  }
  _landingViewLayout = null;
  _isInitialized = false;
  _toolbarExtraMarginEnabled = false;
  constructor(context, flags, assetLibraryCollection) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (communicationManager) => {
        this._communicationManager = communicationManager;
      }),
      new ComponentDependency(new IIDHabboRoomSessionManager(), (roomSessionManager) => {
        this._roomSessionManager = roomSessionManager;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDHabboHelp(), (habboHelp) => {
        this._habboHelp = habboHelp;
      }),
      new ComponentDependency(new IIDHabboAvatarEditor(), (avatarEditor) => {
        this._avatarEditor = avatarEditor;
      }),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (avatarRenderManager) => {
          this._avatarRenderManager = avatarRenderManager;
        },
        true,
        [
          {
            type: AvatarRenderEvent.AVATAR_RENDER_READY,
            callback: __name((event) => this.onAvatarRendererReady(event), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboQuestEngine(), (questEngine) => {
        this._questEngine = questEngine;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (navigator) => {
        this._navigator = navigator;
      }),
      new ComponentDependency(new IIDRoomEngine(), (roomEngine) => {
        this._roomEngine = roomEngine;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (toolbar) => {
        this._toolbar = toolbar;
      }),
    ]);
  }
  get catalog() {
    return this._catalog;
  }
  get navigator() {
    return this._navigator;
  }
  get habboHelp() {
    return this._habboHelp;
  }
  get avatarEditor() {
    return this._avatarEditor;
  }
  get roomEngine() {
    return this._roomEngine;
  }
  get questEngine() {
    return this._questEngine;
  }
  get communicationManager() {
    return this._communicationManager;
  }
  get localizationManager() {
    return this._localizationManager;
  }
  get sessionDataManager() {
    return this._sessionDataManager;
  }
  get newIdentity() {
    return this.getInteger("new.identity", 0) > 0;
  }
  get tracking() {
    return this._tracking;
  }
  get toolbarExtraMarginEnabled() {
    return this._toolbarExtraMarginEnabled;
  }
  get windowManager() {
    return this._windowManager;
  }
  get localizationEvents() {
    return this._localizationManager?.events ?? null;
  }
  set toolbarExtraMarginEnabled(toolbarExtraMarginEnabled) {
    this._toolbarExtraMarginEnabled = toolbarExtraMarginEnabled;
    if (this._toolbar?.extensionView != null) {
      this._toolbar.extensionView.extraMargin = toolbarExtraMarginEnabled
        ? HabboToolbarEnum.TOOLBAR_EXTENSION_EXTRA_MARGIN_LANDING_VIEW
        : 0;
    }
  }
  get isLandingViewVisible() {
    return this._landingViewLayout?.window?.visible ?? false;
  }
  dispose() {
    if (!this.disposed) {
      this._landingViewLayout?.dispose();
      this._landingViewLayout = null;
      if (this._onBoardingFlow != null) {
        if (this._newUserFlowFinishedListener != null) {
          this._onBoardingFlow.removeEventListener(
            OnBoardingHcFlow.NEW_USER_FLOW_FINISHED_EVENT,
            this._newUserFlowFinishedListener,
          );
        }
        this._onBoardingFlow.dispose();
        this._onBoardingFlow = null;
      }
      if (this._toolbarClickListener != null) {
        this._toolbar?.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this._toolbarClickListener);
      }
      if (this._invisiblePageVisitedListener != null) {
        this._catalog?.events.removeEventListener?.(
          CatalogEvent.CATALOG_INVISIBLE_PAGE_VISITED,
          this._invisiblePageVisitedListener,
        );
      }
      if (this._localizationCompleteListener != null) {
        this.localizationEvents?.removeEventListener?.(FlashEvent.COMPLETE, this._localizationCompleteListener);
      }
      super.dispose();
    }
  }
  initComponent() {
    this._toolbarClickListener ??= (event) => {
      this.onToolbarClick(event);
    };
    this._invisiblePageVisitedListener ??= (event) => {
      this.onCatalogInvisiblePageVisited(event);
    };
    this._localizationCompleteListener ??= () => {
      this.onLocalizationComplete();
    };
    this._toolbar?.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this._toolbarClickListener);
    this._catalog?.events.addEventListener?.(
      CatalogEvent.CATALOG_INVISIBLE_PAGE_VISITED,
      this._invisiblePageVisitedListener,
    );
    this.localizationEvents?.addEventListener?.(FlashEvent.COMPLETE, this._localizationCompleteListener);
    this._communicationManager?.addHabboConnectionMessageEvent(
      new NavigatorSettingsEvent((event) => {
        this.onNavigatorSettings(event);
      }),
    );
  }
  activate() {
    if (this.isOnboardingRequired()) {
      this._toolbar?.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_HIDDEN);
      return;
    }
    if (!this._isInitialized) {
      this.tryInitialize();
    }
    this._toolbar?.setToolbarState(HabboToolbarEnum.TOOLBAR_STATE_HOTEL_VIEW);
    this._landingViewLayout?.activate();
  }
  isOnboardingRequired() {
    let suggestedLoginActions = this._communicationManager?.suggestedLoginActions;
    return (
      !this._newUserReceptionFinished &&
      suggestedLoginActions != null &&
      (suggestedLoginActions.includes(OnBoardingHcFlow.AVATAR_NAME_CHANGE) ||
        suggestedLoginActions.includes(OnBoardingHcFlow.NEW_ROOM_SELECT))
    );
  }
  onAvatarRendererReady(event) {
    if (!this.isOnboardingRequired()) return;
    let onBoardingHcFlow = new OnBoardingHcFlow(
      this._avatarRenderManager,
      this._localizationManager,
      this._communicationManager,
    );
    this._onBoardingFlow = onBoardingHcFlow;
    this._newUserFlowFinishedListener ??= () => this.onNewUserReceptionFinished();
    onBoardingHcFlow.addEventListener(OnBoardingHcFlow.NEW_USER_FLOW_FINISHED_EVENT, this._newUserFlowFinishedListener);
    onBoardingHcFlow.setHcVisibility(false);
    this.context.displayObjectContainer_?.addChild(onBoardingHcFlow);
    onBoardingHcFlow.init(this._communicationManager?.suggestedLoginActions);
  }
  onNewUserReceptionFinished() {
    this._newUserReceptionFinished = true;
    this._onBoardingFlow?.dispose();
    this._onBoardingFlow = null;
    if (this._communicationManager != null) {
      this._communicationManager.suggestedLoginActions = [];
    }
    this.activate();
  }
  disable() {
    this._landingViewLayout?.disable();
    this.toolbarExtraMarginEnabled = false;
  }
  initialize() {
    this._isInitialized = true;
    let desktop = this._windowManager?.getDesktop(0);
    let hotelViewWelcomeWindow = desktop?.getChildByName("hotel_view_welcome_window") ?? null;
    if (desktop != null && hotelViewWelcomeWindow != null) {
      desktop.removeChild(hotelViewWelcomeWindow);
      hotelViewWelcomeWindow.dispose();
    }
    if (this.newIdentity && this.getBoolean("landing.view.new_identity_override_enabled")) {
      let newIdentityWidgets = this.getProperty("landing.view.new_identity_widgets").split(",");
      for (let i = 1; i <= 6; i++) {
        let slotPrefix = `landing.view.dynamic.slot.${i}.`;
        if (i === 1 || i === 6) {
          this.setProperty(slotPrefix + "widget", "");
        } else {
          this.setProperty(slotPrefix + "widget", "widgetcontainer");
          this.setProperty(slotPrefix + "conf", `2001-01-01 00:00,${newIdentityWidgets[i - 2] ?? ""}`);
        }
      }
      this.setProperty("landing.view.dynamic.leftPaneWidth", "400");
      this.setProperty("landing.view.dynamic.rightPaneWidth", "400");
    }
    if (this._landingViewLayout == null) {
      this._landingViewLayout = new WidgetContainerLayout(this);
    }
    this.activate();
  }
  get dynamicLayoutLeftPaneWidth() {
    return this.getInteger("landing.view.dynamic.leftPaneWidth", 500);
  }
  get dynamicLayoutRightPaneWidth() {
    return this.getInteger("landing.view.dynamic.rightPaneWidth", 250);
  }
  static positionAfterAndStretch(window, firstName, secondName) {
    let firstWindow = window.findChildByName(firstName);
    let secondWindow = window.findChildByName(secondName);
    if (firstWindow == null || secondWindow == null) return;
    let previousX = secondWindow.x;
    secondWindow.x = firstWindow.x + firstWindow.width + 5;
    secondWindow.width += previousX - secondWindow.x;
  }
  send(messageComposer) {
    this._communicationManager?.connection.send(messageComposer);
  }
  requestCurrentTimingCode(schedulingStr) {
    this.send(new GetCurrentTimingCodeMessageComposer(schedulingStr));
  }
  getXmlWindow(name, layer = 1) {
    let asset = this.assets.getAssetByName(`${name}_xml`);
    let content = asset?.content ?? asset?.content ?? null;
    return content == null || this._windowManager == null ? null : this._windowManager.buildFromXML(content, layer);
  }
  goToRoom(roomCategoryOverride = null) {
    let roomCategory = roomCategoryOverride ?? this.getProperty("landing.view.roomcategory");
    if (roomCategory.length > 0) {
      this.send(new ForwardToARandomPromotedRoomMessageComposer(roomCategory));
    }
  }
  getProductData(productCode, unknownIHabboSessionProduct1) {
    return this._sessionDataManager?.loadProductData(unknownIHabboSessionProduct1)
      ? this._sessionDataManager.getProductData(productCode)
      : null;
  }
  requestBadge(badgeCode) {
    this.send(new RequestABadgeComposer(badgeCode));
  }
  communityGoalVote(voteOption) {
    this.send(new CommunityGoalVoteMessageComposer(voteOption));
  }
  tryInitialize() {
    try {
      this.initialize();
    } catch (error) {
      this.context.error("Landing view initialization failed.", false, 0, error);
    }
  }
  onCatalogInvisiblePageVisited = __name((event) => {
    if (this._isInitialized && this._landingViewLayout?.window?.visible) {
      this.activate();
    }
  }, "onCatalogInvisiblePageVisited");
  onNavigatorSettings(navigatorSettingsEvent) {
    if ((navigatorSettingsEvent.getParser()?.roomIdToEnter ?? 0) <= 0) {
      this.tryInitialize();
    }
  }
  onLocalizationComplete = __name(() => {
    if (this._isInitialized && this._landingViewLayout?.window?.visible) {
      this.activate();
    }
  }, "onLocalizationComplete");
  onToolbarClick = __name((event) => {
    switch (event.iconId) {
      case HabboToolbarIconEnum.RECEPTION:
        if (this._roomSessionManager?.getSession(-1) != null) {
          this.send(new QuitMessageComposer());
          this._roomSessionManager.disposeSession(-1);
        }
        break;
      case HabboToolbarIconEnum.GAMES:
        if (this.getBoolean("game.center.enabled")) {
          this.disable();
        }
        break;
    }
  }, "onToolbarClick");
};
