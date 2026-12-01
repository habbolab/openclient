var HabboLandingView = class extends AbstractView {
  static {
    __name(this, "HabboLandingView");
  }
  _landingViewLayout = null;
  _isInitialized = false;
  _toolbarExtraMarginEnabled = false;
  _toolbarClickListener = null;
  _invisiblePageVisitedListener = null;
  _localizationCompleteListener = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(new IIDHabboCommunicationManager(), (e) => {
        this._communicationManager = e;
      }),
      new ComponentDependency(new IIDHabboRoomSessionManager(), (e) => {
        this._roomSessionManager = e;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (e) => {
        this._catalog = e;
      }),
      new ComponentDependency(new IIDHabboHelp(), (e) => {
        this._habboHelp = e;
      }),
      new ComponentDependency(new IIDHabboAvatarEditor(), (e) => {
        this._avatarEditor = e;
      }),
      new ComponentDependency(
        new IIDAvatarRenderManager(),
        (e) => {
          this._avatarRenderManager = e;
        },
        true,
        [
          {
            type: AvatarRenderEvent.AVATAR_RENDER_READY,
            callback: __name((e) => this.onAvatarRendererReady(e), "callback"),
          },
        ],
      ),
      new ComponentDependency(new IIDHabboQuestEngine(), (e) => {
        this._questEngine = e;
      }),
      new ComponentDependency(new IIDHabboNavigator(), (e) => {
        this._navigator = e;
      }),
      new ComponentDependency(new IIDRoomEngine(), (e) => {
        this._roomEngine = e;
      }),
      new ComponentDependency(new IIDHabboToolbar(), (e) => {
        this._toolbar = e;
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
  set toolbarExtraMarginEnabled(e) {
    this._toolbarExtraMarginEnabled = e;
    if (this._toolbar?.extensionView != null) {
      this._toolbar.extensionView.extraMargin = e ? HabboToolbarEnum.TOOLBAR_EXTENSION_EXTRA_MARGIN_LANDING_VIEW : 0;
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
    this._toolbarClickListener ??= (e) => {
      this.onToolbarClick(e);
    };
    this._invisiblePageVisitedListener ??= (e) => {
      this.onCatalogInvisiblePageVisited(e);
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
      new NavigatorSettingsEvent((e) => {
        this.onNavigatorSettings(e);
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
    let e = this._communicationManager?.suggestedLoginActions;
    return (
      !this._newUserReceptionFinished &&
      e != null &&
      (e.includes(OnBoardingHcFlow.AVATAR_NAME_CHANGE) || e.includes(OnBoardingHcFlow.NEW_ROOM_SELECT))
    );
  }
  onAvatarRendererReady(e) {
    if (!this.isOnboardingRequired()) return;
    let t = new OnBoardingHcFlow(this._avatarRenderManager, this._localizationManager, this._communicationManager);
    this._onBoardingFlow = t;
    this._newUserFlowFinishedListener ??= () => this.onNewUserReceptionFinished();
    t.addEventListener(OnBoardingHcFlow.NEW_USER_FLOW_FINISHED_EVENT, this._newUserFlowFinishedListener);
    t.setHcVisibility(false);
    this.context.displayObjectContainer_?.addChild(t);
    t.init(this._communicationManager?.suggestedLoginActions);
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
    let e = this._windowManager?.getDesktop(0);
    let t = e?.getChildByName("hotel_view_welcome_window") ?? null;
    if (e != null && t != null) {
      e.removeChild(t);
      t.dispose();
    }
    if (this.newIdentity && this.getBoolean("landing.view.new_identity_override_enabled")) {
      let r = this.getProperty("landing.view.new_identity_widgets").split(",");
      for (let a = 1; a <= 6; a++) {
        let s = `landing.view.dynamic.slot.${a}.`;
        if (a === 1 || a === 6) {
          this.setProperty(s + "widget", "");
        } else {
          this.setProperty(s + "widget", "widgetcontainer");
          this.setProperty(s + "conf", `2001-01-01 00:00,${r[a - 2] ?? ""}`);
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
  static positionAfterAndStretch(e, t, r) {
    let a = e.findChildByName(t);
    let s = e.findChildByName(r);
    if (a == null || s == null) return;
    let o = s.x;
    s.x = a.x + a.width + 5;
    s.width += o - s.x;
  }
  send(e) {
    this._communicationManager?.connection.send(e);
  }
  requestCurrentTimingCode(e) {
    this.send(new GetCurrentTimingCodeMessageComposer(e));
  }
  getXmlWindow(e, t = 1) {
    let r = this.assets.getAssetByName(`${e}_xml`);
    let s = r?.content ?? r?.content ?? null;
    return s == null || this._windowManager == null ? null : this._windowManager.buildFromXML(s, t);
  }
  goToRoom(e = null) {
    let t = e ?? this.getProperty("landing.view.roomcategory");
    if (t.length > 0) {
      this.send(new ForwardToARandomPromotedRoomMessageComposer(t));
    }
  }
  getProductData(e, t) {
    return this._sessionDataManager?.loadProductData(t) ? this._sessionDataManager.getProductData(e) : null;
  }
  requestBadge(e) {
    this.send(new RequestABadgeComposer(e));
  }
  communityGoalVote(e) {
    this.send(new CommunityGoalVoteMessageComposer(e));
  }
  tryInitialize() {
    try {
      this.initialize();
    } catch (e) {
      this.context.error("Landing view initialization failed.", false, 0, e);
    }
  }
  onCatalogInvisiblePageVisited = __name((e) => {
    if (this._isInitialized && this._landingViewLayout?.window?.visible) {
      this.activate();
    }
  }, "onCatalogInvisiblePageVisited");
  onNavigatorSettings(e) {
    if ((e.getParser()?.roomIdToEnter ?? 0) <= 0) {
      this.tryInitialize();
    }
  }
  onLocalizationComplete = __name(() => {
    if (this._isInitialized && this._landingViewLayout?.window?.visible) {
      this.activate();
    }
  }, "onLocalizationComplete");
  onToolbarClick = __name((e) => {
    switch (e.iconId) {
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
