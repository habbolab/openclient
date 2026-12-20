var BottomBarLeft = class BottomBarLeft {
  static {
    __name(this, "BottomBarLeft");
  }
  static DEFAULT_LOCATION = new FlashPoint(0, 500);
  static LANDING_VIEW_LOCATION = new FlashPoint(0, 500);
  static COUNTER_MARGIN = 0;
  static ME_MENU_ICON_NAME = "icon_me_menu";
  static ICON_REGION_WIDTH = 45;
  static WINDOW_RIGHT_PADDING = 10;
  static COLLAPSED_MARGIN = 185;
  static COLLAPSE_ANIMATION_DURATION_MS = 140;
  static COLLAPSE_ANIMATION_FPS = 60;
  _window;
  _thirdPartyLicensesView = null;
  _disposed = false;
  _toolbar;
  _windowManager;
  _unseenItemCounters = new HabboMap();
  _newItemsLabel = null;
  _bottomBarLeftNewItemsNotificationEnabled = false;
  _meMenuIconBitmap = null;
  _left_arrow = null;
  _right_arrow = null;
  _buttonContainer = null;
  _separatorLine = null;
  _toolbarState = "";
  _animationTimer = null;
  _animationElapsedMs = 0;
  _animationStartWidth = 0;
  _animationTargetWidth = 0;
  _animationStartAreaWidth = 0;
  _animationTargetAreaWidth = 0;
  _currentToolbarAreaWidth = 0;
  _animationSourceLayout = null;
  _animationTargetLayout = null;
  _applyStateAfterAnimation = false;
  _pendingCollapsed = false;
  _pendingToolbarState = null;
  _unseenMiniMailCount = 0;
  _unseenAchievementCount = 0;
  _unseenDailyTasksCount = 0;
  _unseenRewardTrackRewardsCount = 0;
  _rd578e7f51d04d3 = 0;
  set _ra190b485157f6d(rd578e7f51d04d3) {
    this._rd578e7f51d04d3 = rd578e7f51d04d3;
  }
  _unseenForumsCount = 0;
  _collapsed = false;
  _memenu;
  _progmenu;
  constructor(toolbar, windowManager, assetLibraryCollection, eventDispatcher) {
    this._toolbar = toolbar;
    this._windowManager = windowManager;
    this._memenu = new MeMenuNewController(toolbar, this);
    this._progmenu = new ProgMenuController(toolbar, this);
    let assetByName = assetLibraryCollection.getAssetByName("bottom_bar_left_xml");
    this._window = windowManager.buildFromXML(assetByName?.content);
    if (this._window == null) throw new Error("Failed to construct bottom bar left window from XML.");
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.onParentResized);
    this._window.clipping = true;
    this._buttonContainer = this._window.getChildByName("toolbar_items");
    if (this._buttonContainer != null) {
      this._buttonContainer.clipping = true;
    }
    let childByName = this._window.getChildByName("arrow_container_left");
    let childByName2 = this._window.getChildByName("arrow_container_right");
    this._left_arrow = childByName?.getChildByName("collapse_left");
    this._right_arrow = childByName2?.getChildByName("collapse_right");
    this._left_arrow?.addEventListener(WindowMouseEvent.CLICK, this.onCollapseToolsBar);
    this._right_arrow?.addEventListener(WindowMouseEvent.CLICK, this.onCollapseToolsBar);
    this._separatorLine = this._buttonContainer?.getChildByName("line");
    let c = [];
    this._window.groupChildrenWithTag("TOGGLE", c, -1);
    for (let u of c) u.addEventListener(WindowMouseEvent.CLICK, this.onIconClick);
    this.iconVisibility(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.MEMENU), false);
    this.iconVisibility(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.INVENTORY), false);
    this.iconVisibility(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.WIRED_MENU), false);
    this.iconVisibility(
      HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.GAMES),
      toolbar.getBoolean("games_icon_enabled"),
    );
    let assetByName2 = assetLibraryCollection.getAssetByName("new_items_label_xml");
    this._newItemsLabel = windowManager.buildFromXML(assetByName2?.content, 2);
    if (this._newItemsLabel == null) throw new Error("Failed to construct toolbar label from XML.");
    this.registerHintWindow(HabboToolbarIconEnum.NAVIGATOR);
    this.registerHintWindow(HabboToolbarIconEnum.MEMENU);
    this.registerHintWindow(HabboToolbarIconEnum.INVENTORY);
    let childByName3 = this._window.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
    childByName3?.addChild(this._newItemsLabel);
    if (childByName3 != null) {
      windowManager.registerHintWindow(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE), childByName3);
      this._newItemsLabel.x = childByName3.width - this._newItemsLabel.width - BottomBarLeft.COUNTER_MARGIN;
      this._newItemsLabel.y = BottomBarLeft.COUNTER_MARGIN;
    }
    let b = this._newItemsLabel.findChildByName("new_textfield");
    let localizationRaw = toolbar.localization?.getLocalizationRaw("toolbar.new_additions.notification") ?? null;
    if (localizationRaw != null && b != null) {
      b.text = localizationRaw.value ?? "";
    }
    this._newItemsLabel.visible = false;
    this._bottomBarLeftNewItemsNotificationEnabled = this.isNewItemsNotificationEnabled();
    this._animationTimer = new Timer(1e3 / BottomBarLeft.COLLAPSE_ANIMATION_FPS);
    this._animationTimer.addEventListener(TimerEvent.TIMER, this.onAnimationTimer);
    this.checkSize();
    toolbar.context.addLinkEventTracker(this);
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    if (this._window == null) throw new Error("Bottom bar window is not available.");
    return this._window;
  }
  get linkPattern() {
    return "toolbar/";
  }
  get unseenMeMenuCount() {
    return this._unseenMiniMailCount + this._unseenForumsCount + this._rd578e7f51d04d3;
  }
  get unseenProgMenuCount() {
    return this._unseenAchievementCount + this._unseenDailyTasksCount + this._unseenRewardTrackRewardsCount;
  }
  get memenu() {
    if (this._memenu == null) throw new Error("Me menu controller is not available.");
    return this._memenu;
  }
  get progmenu() {
    if (this._progmenu == null) throw new Error("Prog menu controller is not available.");
    return this._progmenu;
  }
  dispose() {
    if (!this._disposed) {
      this._thirdPartyLicensesView?.dispose();
      this._thirdPartyLicensesView = null;
      this._memenu?.dispose();
      this._memenu = null;
      this._progmenu?.dispose();
      this._progmenu = null;
      this._meMenuIconBitmap?.dispose();
      this._meMenuIconBitmap = null;
      this._unseenItemCounters.dispose();
      this._window?.dispose();
      this._window = null;
      this._newItemsLabel?.dispose();
      this._newItemsLabel = null;
      this._animationTimer?.removeEventListener(TimerEvent.TIMER, this.onAnimationTimer);
      this._animationTimer?.stop();
      this._animationTimer = null;
      this.clearAnimatedToggleLayout();
      if (this._windowManager != null) {
        this._windowManager.unregisterHintWindow(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.NAVIGATOR));
        this._windowManager.unregisterHintWindow(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.MEMENU));
        this._windowManager.unregisterHintWindow(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.INVENTORY));
        this._windowManager.unregisterHintWindow(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
      }
      this._toolbar?.context.removeLinkEventTracker(this);
      this._toolbar = null;
      this._windowManager = null;
      this._disposed = true;
    }
  }
  onCatalogEvent(catalogEvent) {
    switch (catalogEvent.type) {
      case CatalogEvent.CATALOG_INITIALIZED: {
        let childByName = this._window?.findChildByName(
          HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE),
        );
        if (childByName != null) {
          childByName.blend = 1;
          childByName.enable();
        }
        if ((this._toolbar?.getProperty("open.catalog.page") ?? "").length > 0 && this._toolbar?.catalog != null) {
          this._toolbar.catalog.openCatalogPage("club");
          this._toolbar.setProperty("open.catalog.page", "");
        }
        break;
      }
      case CatalogEvent.CATALOG_NOT_READY:
        this.disableCatalogIcon();
        break;
      case CatalogEvent.CATALOG_NEW_ITEMS_SHOW:
        if (this._newItemsLabel != null && this._bottomBarLeftNewItemsNotificationEnabled) {
          this._newItemsLabel.visible = true;
        }
        break;
      case CatalogEvent.CATALOG_NEW_ITEMS_HIDE:
        if (this._newItemsLabel != null) {
          this._newItemsLabel.visible = false;
        }
        break;
    }
  }
  onWiredMenuEvent(wiredMenuEvent) {
    if (wiredMenuEvent.type === WiredMenuEvent.WIRED_MENU_BUTTON_PREFERENCE_CHANGED) {
      let childByName = this._window?.findChildByName(
        HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.WIRED_MENU),
      );
      if (childByName != null) {
        childByName.visible = this._toolbar?.roomEvents?.showToolbarMenuButton() ?? false;
      }
    }
    this.checkSize();
  }
  getToolbarState() {
    return this._toolbarState;
  }
  setToolbarState(toolbarState) {
    if (this._window == null) return;
    if (toolbarState === HabboToolbarEnum.TOOLBAR_STATE_HIDDEN) {
      this._window.visible = false;
      return;
    }
    this._window.visible = true;
    if (toolbarState !== HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED) {
      this._toolbarState = toolbarState;
    }
    let t = "";
    let r = [];
    switch ((this._window.groupChildrenWithTag("TOGGLE", r, -1), toolbarState)) {
      case HabboToolbarEnum.TOOLBAR_STATE_GAME_CENTER_VIEW:
        t = "VISIBLE_GAME_CENTER";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_HOTEL_VIEW:
        t = "VISIBLE_HOTEL";
        this._window.position = BottomBarLeft.LANDING_VIEW_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME:
        t = "VISIBLE_NOOB";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME:
      case HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW:
        t = "VISIBLE_ROOM";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED:
        t = "VISIBLE_COLLAPSED";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
    }
    let a =
      toolbarState === HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW ||
      toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME ||
      toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME ||
      (this._collapsed &&
        (this._toolbarState === HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW ||
          this._toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME ||
          this._toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME));
    for (let s of r)
      if (((s.visible = s.tags.includes(t)), s.name === "STORIES" && !this._collapsed))
        s.visible &&= this._toolbar?.getBoolean("toolbar.stories.enabled") ?? false;
      else if (s.name === "BUILDER" && !this._collapsed)
        s.visible &&= this._toolbar?.getBoolean("builders.club.enabled") ?? false;
      else if (s.name === "GAMES") s.visible &&= this._toolbar?.getBoolean("games_icon_enabled") ?? false;
      else if (s.name === "CAMERA") {
        let property = this._toolbar?.getProperty("camera.launch.ui.position") ?? "";
        let d = this._toolbar?.sessionDataManager?.isPerkAllowed(PerkEnum.CAMERA) ?? false;
        s.visible = a && property === "bottom-icons" && d;
      } else if (s.name === "WIRED_MENU") {
        s.visible = a && (this._toolbar?.roomEvents?.showToolbarMenuButton() ?? false);
      }
    this.checkSize();
  }
  iconVisibility(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.visible = t;
    }
    this.checkSize();
  }
  calculateNewWidth() {
    let e = [];
    this._window?.groupChildrenWithTag("TOGGLE", e, -1);
    let t = 1;
    for (let r of e)
      if (r.visible) {
        t += 1;
      }
    return t;
  }
  setIconBitmap(e, bitmapData) {
    if (bitmapData == null) return;
    let r = "";
    if (e === HabboToolbarIconEnum.MEMENU) {
      r = BottomBarLeft.ME_MENU_ICON_NAME;
      this.setMeMenuIconBitmaps(bitmapData);
    }
    let childByName = this._window?.findChildByName(r);
    if (childByName != null) {
      this.setIconHoverState(childByName);
    }
  }
  getIconLocation(e) {
    let iconName = this.getIconName(e);
    let r = iconName.length > 0 ? (this._window?.findChildByName(iconName) ?? null) : null;
    if (r != null && r.visible) {
      let flashRectangle = new FlashRectangle();
      r.getGlobalRectangle(flashRectangle);
      return flashRectangle;
    }
    r = this._memenu?.getIcon(e) ?? null;
    if (r != null) {
      let flashRectangle = new FlashRectangle();
      r.getGlobalRectangle(flashRectangle);
      return flashRectangle;
    }
    return this._progmenu?.getIconPosition(e) ?? null;
  }
  geIcon(e) {
    let iconName = this.getIconName(e);
    return this._window?.findChildByName(iconName) ?? this._memenu?.getIcon(e) ?? this._progmenu?.getIcon(e) ?? null;
  }
  getUnseenItemCounter(e) {
    let iconName = HabboToolbarIconEnum.getIconName(e);
    let r = this._unseenItemCounters.getValue(e) ?? null;
    if (r != null) return r;
    r = this._windowManager?.createUnseenItemCounter() ?? null;
    let childByName = this._window?.findChildByName(iconName);
    if (r != null && childByName != null) {
      if (e === HabboToolbarIconEnum.MEMENU) {
        r.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
      }
      childByName.addChild(r);
      r.x = childByName.width - r.width - BottomBarLeft.COUNTER_MARGIN;
      r.y = BottomBarLeft.COUNTER_MARGIN;
      this._unseenItemCounters.add(e, r);
    }
    return r;
  }
  setUnseenItemCount(e, t) {
    let unseenItemCounter = this.getUnseenItemCounter(e);
    if (unseenItemCounter == null) return;
    let childByName = unseenItemCounter.findChildByName("count");
    if (t < 0) {
      unseenItemCounter.visible = true;
      if (childByName != null) {
        childByName.caption = " ";
      }
    } else {
      if (t > 0) {
        unseenItemCounter.visible = true;
        if (childByName != null) {
          childByName.caption = `${t}`;
        }
      } else {
        unseenItemCounter.visible = false;
      }
    }
  }
  isNewItemsNotificationEnabled() {
    return this._toolbar?.getBoolean("toolbar.new_additions.notification.enabled") ?? false;
  }
  animateToIcon(e, bitmapData, r, a) {
    let width = bitmapData?.width ?? 20;
    let height = bitmapData?.height ?? 20;
    let window = this._windowManager?.createWindow(
      "ToolBarTransition",
      "",
      WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
      0,
      0,
      new FlashRectangle(r, a, width, height),
    );
    if (window == null) {
      bitmapData?.dispose();
      return null;
    }
    if (bitmapData != null) {
      window.bitmap = bitmapData;
      window.disposesBitmap = true;
      window.filters = [];
    }
    this._windowManager?.getDesktop(2)?.addChild(window);
    let iconName = this.getIconName(e);
    let l = iconName.length > 0 ? (this._window?.findChildByName(iconName) ?? null) : null;
    if (l == null) {
      window.dispose();
      return null;
    }
    let flashRectangle = new FlashRectangle();
    window.getGlobalRectangle(flashRectangle);
    let flashRectangle2 = new FlashRectangle();
    l.getGlobalRectangle(flashRectangle2);
    let u = flashRectangle.x - flashRectangle2.x;
    let p = flashRectangle.y - flashRectangle2.y;
    let m = Math.sqrt(u * u + p * p);
    let v = 500 - Math.abs((1 / m) * 100 * 500 * 0.5);
    let w = 20;
    let I = `ToolBarBouncing[ ${iconName} ]`;
    if (Motions.getMotionByTag(I) == null) {
      Motions.runMotion(new Queue(new Wait(v + 8), new DropBounce(l, 400, 12))).tag = I;
    }
    return Motions.runMotion(
      new Queue(
        new EaseOut(
          new JumpBy(window, v, flashRectangle2.x - flashRectangle.x + w, flashRectangle2.y - flashRectangle.y, 100, 1),
          1,
        ),
        new Dispose(window),
      ),
    );
  }
  set onDuty(event) {
    let childByName = this._window?.findChildByName("guide_icon");
    if (childByName != null) {
      childByName.visible = event;
    }
  }
  set unseenAchievementCount(unseenAchievementCount) {
    this._unseenAchievementCount = unseenAchievementCount;
  }
  set unseenRewardTrackRewardsCount(unseenRewardTrackRewardsCount) {
    this._unseenRewardTrackRewardsCount = unseenRewardTrackRewardsCount;
  }
  set unseenDailyTasksCount(unseenDailyTasksCount) {
    this._unseenDailyTasksCount = unseenDailyTasksCount;
  }
  set unseenMiniMailMessageCount(unseenMiniMailCount) {
    this._unseenMiniMailCount = unseenMiniMailCount;
  }
  set unseenForumsCount(unseenForumsCount) {
    this._unseenForumsCount = unseenForumsCount;
  }
  linkReceived(e) {
    let t = e.split("/");
    if (!(t.length < 2))
      switch (t[1]) {
        case "third-party-licenses":
          if (this._toolbar != null && t.length === 2) {
            this._thirdPartyLicensesView?.dispose();
            this._thirdPartyLicensesView = new ThirdPartyLicensesView(this._toolbar);
          }
          break;
        case "memenu":
          this.memenu.toggleVisibility();
          break;
        case "highlight":
          if (t.length <= 2) return;
          switch (t[2]) {
            case "catalog":
              this._windowManager?.showHint(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
              break;
            case "navigator":
              this._windowManager?.showHint(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.NAVIGATOR));
              break;
            case "memenu":
              this._windowManager?.showHint(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.MEMENU));
              break;
          }
          break;
      }
  }
  getToolbarAreaWidth() {
    return this._currentToolbarAreaWidth;
  }
  registerHintWindow(e) {
    let childByName = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(e));
    if (childByName != null) {
      this._windowManager?.registerHintWindow(HabboToolbarIconEnum.getIconName(e), childByName);
    }
  }
  disableCatalogIcon() {
    let childByName = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
    if (childByName != null) {
      childByName.blend = 0.5;
      childByName.disable();
    }
  }
  onParentResized = __name((e) => {
    this.checkSize();
  }, "onParentResized");
  checkSize() {
    if (!(this._window == null || this._windowManager == null)) {
      if (this._left_arrow != null) {
        this._left_arrow.visible = !this._collapsed;
      }
      if (this._right_arrow != null) {
        this._right_arrow.visible = this._collapsed;
      }
      this._window.y = this._window.desktop.height - this._window.height;
      this._window.width =
        BottomBarLeft.ICON_REGION_WIDTH * this.calculateNewWidth() + BottomBarLeft.WINDOW_RIGHT_PADDING + 150;
      if (!this._collapsed) {
        this._memenu?.reposition();
        this._progmenu?.reposition();
      }
      this._currentToolbarAreaWidth = this.computeToolbarAreaWidth();
      this._window.invalidate();
    }
  }
  computeToolbarAreaWidth() {
    return this._separatorLine == null || this._separatorLine.parent == null
      ? 0
      : this._collapsed
        ? BottomBarLeft.COLLAPSED_MARGIN
        : this._separatorLine.x + this._separatorLine.parent.x;
  }
  captureToggleLayout() {
    let e = [];
    let t = {};
    this._window?.groupChildrenWithTag("TOGGLE", e, -1);
    for (let r of e) t[r.name] = { visible: r.visible, x: r.x };
    if (this._separatorLine != null) {
      t[this._separatorLine.name] = { visible: this._separatorLine.visible, x: this._separatorLine.x };
    }
    return t;
  }
  applyAnimatedToggleLayout(e) {
    if (this._animationSourceLayout == null || this._animationTargetLayout == null || this._window == null) return;
    let t = [];
    this._window.groupChildrenWithTag("TOGGLE", t, -1);
    for (let r of t) {
      let a = this._animationSourceLayout[r.name];
      let s = this._animationTargetLayout[r.name];
      let o = a != null && a.visible;
      let d = s != null && s.visible;
      if (!o && !d) {
        r.visible = false;
        r.blend = 1;
        continue;
      }
      r.visible = true;
      let c = a != null ? a.x : s != null ? s.x : r.x;
      let f = s != null ? s.x : c;
      r.x = Math.trunc(Math.round(c + (f - c) * e));
      if (o && d) {
        r.blend = 1;
      } else {
        if (o) {
          r.blend = 1 - e;
        } else {
          r.blend = e;
        }
      }
    }
    if (this._separatorLine != null) {
      let r = this._animationSourceLayout[this._separatorLine.name];
      let a = this._animationTargetLayout[this._separatorLine.name];
      let s = r != null && r.visible;
      let o = a != null && a.visible;
      if (!s && !o) this._separatorLine.visible = false;
      else {
        this._separatorLine.visible = true;
        let d = r != null ? r.x : a != null ? a.x : this._separatorLine.x;
        let c = a != null ? a.x : d;
        this._separatorLine.x = Math.trunc(Math.round(d + (c - d) * e));
      }
    }
  }
  clearAnimatedToggleLayout() {
    this._buttonContainer?.setAutoRearrange(true);
    if (this._window != null) {
      let e = [];
      this._window.groupChildrenWithTag("TOGGLE", e, -1);
      for (let t of e) t.blend = 1;
    }
    this._animationSourceLayout = null;
    this._animationTargetLayout = null;
  }
  startCollapseAnimation(
    animationStartWidth,
    animationTargetWidth,
    animationStartAreaWidth,
    animationTargetAreaWidth,
    applyStateAfterAnimation = false,
    o = false,
    pendingToolbarState = null,
    animationSourceLayout = null,
    animationTargetLayout = null,
  ) {
    if (this._animationTimer == null) {
      if (applyStateAfterAnimation && pendingToolbarState != null) {
        this._collapsed = o;
        this.setToolbarState(pendingToolbarState);
      }
      this.applyAnimationFrame(animationTargetWidth, animationTargetAreaWidth);
      return;
    }
    this._animationTimer.reset();
    this._animationElapsedMs = 0;
    this._animationStartWidth = animationStartWidth;
    this._animationTargetWidth = animationTargetWidth;
    this._animationStartAreaWidth = animationStartAreaWidth;
    this._animationTargetAreaWidth = animationTargetAreaWidth;
    this._animationSourceLayout = animationSourceLayout;
    this._animationTargetLayout = animationTargetLayout;
    this._applyStateAfterAnimation = applyStateAfterAnimation;
    this._pendingCollapsed = o;
    this._pendingToolbarState = pendingToolbarState;
    if (this._buttonContainer != null && animationSourceLayout != null && animationTargetLayout != null) {
      this._buttonContainer.setAutoRearrange(false);
      this.applyAnimatedToggleLayout(0);
    }
    this.applyAnimationFrame(animationStartWidth, animationStartAreaWidth);
    this._animationTimer.start();
  }
  applyAnimationFrame(e, t) {
    if (this._window != null) {
      this._window.width = Math.trunc(e);
      this._currentToolbarAreaWidth = Math.trunc(t);
      this._window.invalidate();
      this._toolbar?.roomUI?.toolbarAreaResized?.();
    }
  }
  onAnimationTimer = __name((e) => {
    if (this._window == null || this._animationTimer == null) return;
    this._animationElapsedMs += Math.trunc(this._animationTimer.delay);
    let t = Math.min(1, this._animationElapsedMs / BottomBarLeft.COLLAPSE_ANIMATION_DURATION_MS);
    let r = 1 - Math.pow(1 - t, 3);
    let a = Math.trunc(
      Math.round(this._animationStartWidth + (this._animationTargetWidth - this._animationStartWidth) * r),
    );
    let s = Math.trunc(
      Math.round(this._animationStartAreaWidth + (this._animationTargetAreaWidth - this._animationStartAreaWidth) * r),
    );
    this.applyAnimatedToggleLayout(r);
    this.applyAnimationFrame(a, s);
    if (t >= 1) {
      this._animationTimer.stop();
      if (this._applyStateAfterAnimation && this._pendingToolbarState != null) {
        this._collapsed = this._pendingCollapsed;
        this.setToolbarState(this._pendingToolbarState);
      }
      this.clearAnimatedToggleLayout();
      this.applyAnimationFrame(this._animationTargetWidth, this._animationTargetAreaWidth);
      this._applyStateAfterAnimation = false;
      this._pendingToolbarState = null;
    }
  }, "onAnimationTimer");
  getIconName(e) {
    switch (e) {
      case HabboToolbarIconEnum.CATALOGUE:
        return "icons_toolbar_catalogue";
      case HabboToolbarIconEnum.INVENTORY:
        return "icons_toolbar_inventory";
      case HabboToolbarIconEnum.MEMENU:
        return "MEMENU";
      case HabboToolbarIconEnum.NAVIGATOR:
        return "icons_toolbar_navigator";
      case HabboToolbarIconEnum.PROGRESSION:
        return "icons_toolbar_progression";
      case HabboToolbarIconEnum.GAMES:
        return "icons_toolbar_games";
      case HabboToolbarIconEnum.STORIES:
        return "icons_toolbar_stories";
      case HabboToolbarIconEnum.RECEPTION:
        return "icons_toolbar_reception";
      case HabboToolbarIconEnum.BUILDER:
        return "icons_toolbar_builder";
      case HabboToolbarIconEnum.CAMERA:
        return "icons_toolbar_camera";
      case HabboToolbarIconEnum.WIRED_MENU:
        return "icons_toolbar_wired_menu";
      default:
        return "";
    }
  }
  setMeMenuIconBitmaps(bitmapData) {
    this._meMenuIconBitmap?.dispose();
    this._meMenuIconBitmap = bitmapData.clone();
    bitmapData.dispose();
  }
  setIconHoverState(e) {
    if (e.assetUri !== void 0) {
      let t = e;
      t.assetUri = `${t.name}_normal`;
    } else if (e.bitmap !== void 0) {
      let t = e;
      if (t.name === BottomBarLeft.ME_MENU_ICON_NAME) {
        t.bitmap = this._meMenuIconBitmap;
      }
    }
  }
  onIconClick = __name((e) => {
    let name = e.target.name;
    this._toolbar?.toggleWindowVisibility(name);
    this._windowManager?.hideMatchingHint(name);
  }, "onIconClick");
  onCollapseToolsBar = __name((e) => {
    if (this._animationTimer?.running) return;
    let width = this._window?.width ?? 0;
    let currentToolbarAreaWidth = this._currentToolbarAreaWidth;
    let a = this._toolbarState.length > 0 ? this._toolbarState : HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW;
    let collapsed = this._collapsed;
    let o = collapsed ? HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED : a;
    let d = !collapsed;
    let c = d ? HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED : a;
    let f = this.captureToggleLayout();
    this._collapsed = d;
    this.setToolbarState(c);
    let width2 = this._window?.width ?? 0;
    let currentToolbarAreaWidth2 = this._currentToolbarAreaWidth;
    let _ = this.captureToggleLayout();
    this._collapsed = collapsed;
    this.setToolbarState(o);
    this.startCollapseAnimation(width, width2, currentToolbarAreaWidth, currentToolbarAreaWidth2, true, d, c, f, _);
  }, "onCollapseToolsBar");
};
