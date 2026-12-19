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
  set _ra190b485157f6d(e) {
    this._rd578e7f51d04d3 = e;
  }
  _unseenForumsCount = 0;
  _collapsed = false;
  _memenu;
  _progmenu;
  constructor(e, t, r, a) {
    this._toolbar = e;
    this._windowManager = t;
    this._memenu = new MeMenuNewController(e, this);
    this._progmenu = new ProgMenuController(e, this);
    let s = r.getAssetByName("bottom_bar_left_xml");
    this._window = t.buildFromXML(s?.content);
    if (this._window == null) throw new Error("Failed to construct bottom bar left window from XML.");
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.onParentResized);
    this._window.clipping = true;
    this._buttonContainer = this._window.getChildByName("toolbar_items");
    if (this._buttonContainer != null) {
      this._buttonContainer.clipping = true;
    }
    let o = this._window.getChildByName("arrow_container_left");
    let d = this._window.getChildByName("arrow_container_right");
    this._left_arrow = o?.getChildByName("collapse_left");
    this._right_arrow = d?.getChildByName("collapse_right");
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
      e.getBoolean("games_icon_enabled"),
    );
    let f = r.getAssetByName("new_items_label_xml");
    this._newItemsLabel = t.buildFromXML(f?.content, 2);
    if (this._newItemsLabel == null) throw new Error("Failed to construct toolbar label from XML.");
    this.registerHintWindow(HabboToolbarIconEnum.NAVIGATOR);
    this.registerHintWindow(HabboToolbarIconEnum.MEMENU);
    this.registerHintWindow(HabboToolbarIconEnum.INVENTORY);
    let l = this._window.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
    l?.addChild(this._newItemsLabel);
    if (l != null) {
      t.registerHintWindow(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE), l);
      this._newItemsLabel.x = l.width - this._newItemsLabel.width - BottomBarLeft.COUNTER_MARGIN;
      this._newItemsLabel.y = BottomBarLeft.COUNTER_MARGIN;
    }
    let b = this._newItemsLabel.findChildByName("new_textfield");
    let _ = e.localization?.getLocalizationRaw("toolbar.new_additions.notification") ?? null;
    if (_ != null && b != null) {
      b.text = _.value ?? "";
    }
    this._newItemsLabel.visible = false;
    this._bottomBarLeftNewItemsNotificationEnabled = this.isNewItemsNotificationEnabled();
    this._animationTimer = new Timer(1e3 / BottomBarLeft.COLLAPSE_ANIMATION_FPS);
    this._animationTimer.addEventListener(TimerEvent.TIMER, this.onAnimationTimer);
    this.checkSize();
    e.context.addLinkEventTracker(this);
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
  onCatalogEvent(e) {
    switch (e.type) {
      case CatalogEvent.CATALOG_INITIALIZED: {
        let t = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
        if (t != null) {
          t.blend = 1;
          t.enable();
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
  onWiredMenuEvent(e) {
    if (e.type === WiredMenuEvent.WIRED_MENU_BUTTON_PREFERENCE_CHANGED) {
      let t = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.WIRED_MENU));
      if (t != null) {
        t.visible = this._toolbar?.roomEvents?.showToolbarMenuButton() ?? false;
      }
    }
    this.checkSize();
  }
  getToolbarState() {
    return this._toolbarState;
  }
  setToolbarState(e) {
    if (this._window == null) return;
    if (e === HabboToolbarEnum.TOOLBAR_STATE_HIDDEN) {
      this._window.visible = false;
      return;
    }
    this._window.visible = true;
    if (e !== HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED) {
      this._toolbarState = e;
    }
    let t = "";
    let r = [];
    switch ((this._window.groupChildrenWithTag("TOGGLE", r, -1), e)) {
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
      e === HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW ||
      e === HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME ||
      e === HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME ||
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
        let o = this._toolbar?.getProperty("camera.launch.ui.position") ?? "";
        let d = this._toolbar?.sessionDataManager?.isPerkAllowed(PerkEnum.CAMERA) ?? false;
        s.visible = a && o === "bottom-icons" && d;
      } else if (s.name === "WIRED_MENU") {
        s.visible = a && (this._toolbar?.roomEvents?.showToolbarMenuButton() ?? false);
      }
    this.checkSize();
  }
  iconVisibility(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.visible = t;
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
  setIconBitmap(e, t) {
    if (t == null) return;
    let r = "";
    if (e === HabboToolbarIconEnum.MEMENU) {
      r = BottomBarLeft.ME_MENU_ICON_NAME;
      this.setMeMenuIconBitmaps(t);
    }
    let a = this._window?.findChildByName(r);
    if (a != null) {
      this.setIconHoverState(a);
    }
  }
  getIconLocation(e) {
    let t = this.getIconName(e);
    let r = t.length > 0 ? (this._window?.findChildByName(t) ?? null) : null;
    if (r != null && r.visible) {
      let a = new FlashRectangle();
      r.getGlobalRectangle(a);
      return a;
    }
    r = this._memenu?.getIcon(e) ?? null;
    if (r != null) {
      let a = new FlashRectangle();
      r.getGlobalRectangle(a);
      return a;
    }
    return this._progmenu?.getIconPosition(e) ?? null;
  }
  geIcon(e) {
    let t = this.getIconName(e);
    return this._window?.findChildByName(t) ?? this._memenu?.getIcon(e) ?? this._progmenu?.getIcon(e) ?? null;
  }
  getUnseenItemCounter(e) {
    let t = HabboToolbarIconEnum.getIconName(e);
    let r = this._unseenItemCounters.getValue(e) ?? null;
    if (r != null) return r;
    r = this._windowManager?.createUnseenItemCounter() ?? null;
    let a = this._window?.findChildByName(t);
    if (r != null && a != null) {
      if (e === HabboToolbarIconEnum.MEMENU) {
        r.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
      }
      a.addChild(r);
      r.x = a.width - r.width - BottomBarLeft.COUNTER_MARGIN;
      r.y = BottomBarLeft.COUNTER_MARGIN;
      this._unseenItemCounters.add(e, r);
    }
    return r;
  }
  setUnseenItemCount(e, t) {
    let r = this.getUnseenItemCounter(e);
    if (r == null) return;
    let a = r.findChildByName("count");
    if (t < 0) {
      r.visible = true;
      if (a != null) {
        a.caption = " ";
      }
    } else {
      if (t > 0) {
        r.visible = true;
        if (a != null) {
          a.caption = `${t}`;
        }
      } else {
        r.visible = false;
      }
    }
  }
  isNewItemsNotificationEnabled() {
    return this._toolbar?.getBoolean("toolbar.new_additions.notification.enabled") ?? false;
  }
  animateToIcon(e, t, r, a) {
    let o = t?.width ?? 20;
    let d = t?.height ?? 20;
    let c = this._windowManager?.createWindow(
      "ToolBarTransition",
      "",
      WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
      0,
      0,
      new FlashRectangle(r, a, o, d),
    );
    if (c == null) {
      t?.dispose();
      return null;
    }
    if (t != null) {
      c.bitmap = t;
      c.disposesBitmap = true;
      c.filters = [];
    }
    this._windowManager?.getDesktop(2)?.addChild(c);
    let f = this.getIconName(e);
    let l = f.length > 0 ? (this._window?.findChildByName(f) ?? null) : null;
    if (l == null) {
      c.dispose();
      return null;
    }
    let b = new FlashRectangle();
    c.getGlobalRectangle(b);
    let _ = new FlashRectangle();
    l.getGlobalRectangle(_);
    let u = b.x - _.x;
    let p = b.y - _.y;
    let m = Math.sqrt(u * u + p * p);
    let v = 500 - Math.abs((1 / m) * 100 * 500 * 0.5);
    let w = 20;
    let I = `ToolBarBouncing[ ${f} ]`;
    if (Motions.getMotionByTag(I) == null) {
      Motions.runMotion(new Queue(new Wait(v + 8), new DropBounce(l, 400, 12))).tag = I;
    }
    return Motions.runMotion(
      new Queue(new EaseOut(new JumpBy(c, v, _.x - b.x + w, _.y - b.y, 100, 1), 1), new Dispose(c)),
    );
  }
  set onDuty(e) {
    let t = this._window?.findChildByName("guide_icon");
    if (t != null) {
      t.visible = e;
    }
  }
  set unseenAchievementCount(e) {
    this._unseenAchievementCount = e;
  }
  set unseenRewardTrackRewardsCount(e) {
    this._unseenRewardTrackRewardsCount = e;
  }
  set unseenDailyTasksCount(e) {
    this._unseenDailyTasksCount = e;
  }
  set unseenMiniMailMessageCount(e) {
    this._unseenMiniMailCount = e;
  }
  set unseenForumsCount(e) {
    this._unseenForumsCount = e;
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
    let t = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(e));
    if (t != null) {
      this._windowManager?.registerHintWindow(HabboToolbarIconEnum.getIconName(e), t);
    }
  }
  disableCatalogIcon() {
    let e = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
    if (e != null) {
      e.blend = 0.5;
      e.disable();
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
  startCollapseAnimation(e, t, r, a, s = false, o = false, d = null, c = null, f = null) {
    if (this._animationTimer == null) {
      if (s && d != null) {
        this._collapsed = o;
        this.setToolbarState(d);
      }
      this.applyAnimationFrame(t, a);
      return;
    }
    this._animationTimer.reset();
    this._animationElapsedMs = 0;
    this._animationStartWidth = e;
    this._animationTargetWidth = t;
    this._animationStartAreaWidth = r;
    this._animationTargetAreaWidth = a;
    this._animationSourceLayout = c;
    this._animationTargetLayout = f;
    this._applyStateAfterAnimation = s;
    this._pendingCollapsed = o;
    this._pendingToolbarState = d;
    if (this._buttonContainer != null && c != null && f != null) {
      this._buttonContainer.setAutoRearrange(false);
      this.applyAnimatedToggleLayout(0);
    }
    this.applyAnimationFrame(e, r);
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
  setMeMenuIconBitmaps(e) {
    this._meMenuIconBitmap?.dispose();
    this._meMenuIconBitmap = e.clone();
    e.dispose();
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
    let t = e.target.name;
    this._toolbar?.toggleWindowVisibility(t);
    this._windowManager?.hideMatchingHint(t);
  }, "onIconClick");
  onCollapseToolsBar = __name((e) => {
    if (this._animationTimer?.running) return;
    let t = this._window?.width ?? 0;
    let r = this._currentToolbarAreaWidth;
    let a = this._toolbarState.length > 0 ? this._toolbarState : HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW;
    let s = this._collapsed;
    let o = s ? HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED : a;
    let d = !s;
    let c = d ? HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED : a;
    let f = this.captureToggleLayout();
    this._collapsed = d;
    this.setToolbarState(c);
    let l = this._window?.width ?? 0;
    let b = this._currentToolbarAreaWidth;
    let _ = this.captureToggleLayout();
    this._collapsed = s;
    this.setToolbarState(o);
    this.startCollapseAnimation(t, l, r, b, true, d, c, f, _);
  }, "onCollapseToolsBar");
};
