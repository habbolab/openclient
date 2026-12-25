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
  _unseenGroupInvitationsCount = 0;
  set unseenGroupInvitationsCount(unseenGroupInvitationsCount) {
    this._unseenGroupInvitationsCount = unseenGroupInvitationsCount;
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
    let bottomBarLeftXml = assetLibraryCollection.getAssetByName("bottom_bar_left_xml");
    this._window = windowManager.buildFromXML(bottomBarLeftXml?.content);
    if (this._window == null) throw new Error("Failed to construct bottom bar left window from XML.");
    this._window.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_RESIZED, this.onParentResized);
    this._window.clipping = true;
    this._buttonContainer = this._window.getChildByName("toolbar_items");
    if (this._buttonContainer != null) {
      this._buttonContainer.clipping = true;
    }
    let arrowContainerLeft = this._window.getChildByName("arrow_container_left");
    let arrowContainerRight = this._window.getChildByName("arrow_container_right");
    this._left_arrow = arrowContainerLeft?.getChildByName("collapse_left");
    this._right_arrow = arrowContainerRight?.getChildByName("collapse_right");
    this._left_arrow?.addEventListener(WindowMouseEvent.CLICK, this.onCollapseToolsBar);
    this._right_arrow?.addEventListener(WindowMouseEvent.CLICK, this.onCollapseToolsBar);
    this._separatorLine = this._buttonContainer?.getChildByName("line");
    let toggleIcons = [];
    this._window.groupChildrenWithTag("TOGGLE", toggleIcons, -1);
    for (let toggleIcon of toggleIcons) toggleIcon.addEventListener(WindowMouseEvent.CLICK, this.onIconClick);
    this.iconVisibility(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.MEMENU), false);
    this.iconVisibility(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.INVENTORY), false);
    this.iconVisibility(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.WIRED_MENU), false);
    this.iconVisibility(
      HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.GAMES),
      toolbar.getBoolean("games_icon_enabled"),
    );
    let newItemsLabelXml = assetLibraryCollection.getAssetByName("new_items_label_xml");
    this._newItemsLabel = windowManager.buildFromXML(newItemsLabelXml?.content, 2);
    if (this._newItemsLabel == null) throw new Error("Failed to construct toolbar label from XML.");
    this.registerHintWindow(HabboToolbarIconEnum.NAVIGATOR);
    this.registerHintWindow(HabboToolbarIconEnum.MEMENU);
    this.registerHintWindow(HabboToolbarIconEnum.INVENTORY);
    let catalogueIcon = this._window.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
    catalogueIcon?.addChild(this._newItemsLabel);
    if (catalogueIcon != null) {
      windowManager.registerHintWindow(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE), catalogueIcon);
      this._newItemsLabel.x = catalogueIcon.width - this._newItemsLabel.width - BottomBarLeft.COUNTER_MARGIN;
      this._newItemsLabel.y = BottomBarLeft.COUNTER_MARGIN;
    }
    let newItemsTextfield = this._newItemsLabel.findChildByName("new_textfield");
    let localizationRaw = toolbar.localization?.getLocalizationRaw("toolbar.new_additions.notification") ?? null;
    if (localizationRaw != null && newItemsTextfield != null) {
      newItemsTextfield.text = localizationRaw.value ?? "";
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
    return this._unseenMiniMailCount + this._unseenForumsCount + this._unseenGroupInvitationsCount;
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
        let catalogueIcon = this._window?.findChildByName(
          HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE),
        );
        if (catalogueIcon != null) {
          catalogueIcon.blend = 1;
          catalogueIcon.enable();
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
      let wiredMenuIcon = this._window?.findChildByName(
        HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.WIRED_MENU),
      );
      if (wiredMenuIcon != null) {
        wiredMenuIcon.visible = this._toolbar?.roomEvents?.showToolbarMenuButton() ?? false;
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
    let visibilityTag = "";
    let toggleIcons = [];
    switch ((this._window.groupChildrenWithTag("TOGGLE", toggleIcons, -1), toolbarState)) {
      case HabboToolbarEnum.TOOLBAR_STATE_GAME_CENTER_VIEW:
        visibilityTag = "VISIBLE_GAME_CENTER";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_HOTEL_VIEW:
        visibilityTag = "VISIBLE_HOTEL";
        this._window.position = BottomBarLeft.LANDING_VIEW_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME:
        visibilityTag = "VISIBLE_NOOB";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME:
      case HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW:
        visibilityTag = "VISIBLE_ROOM";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
      case HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED:
        visibilityTag = "VISIBLE_COLLAPSED";
        this._window.position = BottomBarLeft.DEFAULT_LOCATION;
        break;
    }
    let isRoomState =
      toolbarState === HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW ||
      toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME ||
      toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME ||
      (this._collapsed &&
        (this._toolbarState === HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW ||
          this._toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_HOME ||
          this._toolbarState === HabboToolbarEnum.TOOLBAR_STATE_NOOB_NOT_HOME));
    for (let toggleIcon of toggleIcons)
      if (
        ((toggleIcon.visible = toggleIcon.tags.includes(visibilityTag)),
        toggleIcon.name === "STORIES" && !this._collapsed)
      )
        toggleIcon.visible &&= this._toolbar?.getBoolean("toolbar.stories.enabled") ?? false;
      else if (toggleIcon.name === "BUILDER" && !this._collapsed)
        toggleIcon.visible &&= this._toolbar?.getBoolean("builders.club.enabled") ?? false;
      else if (toggleIcon.name === "GAMES")
        toggleIcon.visible &&= this._toolbar?.getBoolean("games_icon_enabled") ?? false;
      else if (toggleIcon.name === "CAMERA") {
        let property = this._toolbar?.getProperty("camera.launch.ui.position") ?? "";
        let isCameraAllowed = this._toolbar?.sessionDataManager?.isPerkAllowed(PerkEnum.CAMERA) ?? false;
        toggleIcon.visible = isRoomState && property === "bottom-icons" && isCameraAllowed;
      } else if (toggleIcon.name === "WIRED_MENU") {
        toggleIcon.visible = isRoomState && (this._toolbar?.roomEvents?.showToolbarMenuButton() ?? false);
      }
    this.checkSize();
  }
  iconVisibility(iconName, visible) {
    let icon = this._window?.findChildByName(iconName);
    if (icon != null) {
      icon.visible = visible;
    }
    this.checkSize();
  }
  calculateNewWidth() {
    let toggleIcons = [];
    this._window?.groupChildrenWithTag("TOGGLE", toggleIcons, -1);
    let iconCount = 1;
    for (let toggleIcon of toggleIcons)
      if (toggleIcon.visible) {
        iconCount += 1;
      }
    return iconCount;
  }
  setIconBitmap(iconType, bitmapData) {
    if (bitmapData == null) return;
    let iconName = "";
    if (iconType === HabboToolbarIconEnum.MEMENU) {
      iconName = BottomBarLeft.ME_MENU_ICON_NAME;
      this.setMeMenuIconBitmaps(bitmapData);
    }
    let icon = this._window?.findChildByName(iconName);
    if (icon != null) {
      this.setIconHoverState(icon);
    }
  }
  getIconLocation(iconType) {
    let iconName = this.getIconName(iconType);
    let iconWindow = iconName.length > 0 ? (this._window?.findChildByName(iconName) ?? null) : null;
    if (iconWindow != null && iconWindow.visible) {
      let flashRectangle = new FlashRectangle();
      iconWindow.getGlobalRectangle(flashRectangle);
      return flashRectangle;
    }
    iconWindow = this._memenu?.getIcon(iconType) ?? null;
    if (iconWindow != null) {
      let flashRectangle = new FlashRectangle();
      iconWindow.getGlobalRectangle(flashRectangle);
      return flashRectangle;
    }
    return this._progmenu?.getIconPosition(iconType) ?? null;
  }
  geIcon(iconType) {
    let iconName = this.getIconName(iconType);
    return (
      this._window?.findChildByName(iconName) ??
      this._memenu?.getIcon(iconType) ??
      this._progmenu?.getIcon(iconType) ??
      null
    );
  }
  getUnseenItemCounter(iconType) {
    let iconName = HabboToolbarIconEnum.getIconName(iconType);
    let unseenItemCounter = this._unseenItemCounters.getValue(iconType) ?? null;
    if (unseenItemCounter != null) return unseenItemCounter;
    unseenItemCounter = this._windowManager?.createUnseenItemCounter() ?? null;
    let iconWindow = this._window?.findChildByName(iconName);
    if (unseenItemCounter != null && iconWindow != null) {
      if (iconType === HabboToolbarIconEnum.MEMENU) {
        unseenItemCounter.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
      }
      iconWindow.addChild(unseenItemCounter);
      unseenItemCounter.x = iconWindow.width - unseenItemCounter.width - BottomBarLeft.COUNTER_MARGIN;
      unseenItemCounter.y = BottomBarLeft.COUNTER_MARGIN;
      this._unseenItemCounters.add(iconType, unseenItemCounter);
    }
    return unseenItemCounter;
  }
  setUnseenItemCount(iconType, count) {
    let unseenItemCounter = this.getUnseenItemCounter(iconType);
    if (unseenItemCounter == null) return;
    let countLabel = unseenItemCounter.findChildByName("count");
    if (count < 0) {
      unseenItemCounter.visible = true;
      if (countLabel != null) {
        countLabel.caption = " ";
      }
    } else {
      if (count > 0) {
        unseenItemCounter.visible = true;
        if (countLabel != null) {
          countLabel.caption = `${count}`;
        }
      } else {
        unseenItemCounter.visible = false;
      }
    }
  }
  isNewItemsNotificationEnabled() {
    return this._toolbar?.getBoolean("toolbar.new_additions.notification.enabled") ?? false;
  }
  animateToIcon(iconType, bitmapData, startX, startY) {
    let width = bitmapData?.width ?? 20;
    let height = bitmapData?.height ?? 20;
    let window = this._windowManager?.createWindow(
      "ToolBarTransition",
      "",
      WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
      0,
      0,
      new FlashRectangle(startX, startY, width, height),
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
    let iconName = this.getIconName(iconType);
    let iconWindow = iconName.length > 0 ? (this._window?.findChildByName(iconName) ?? null) : null;
    if (iconWindow == null) {
      window.dispose();
      return null;
    }
    let flashRectangle = new FlashRectangle();
    window.getGlobalRectangle(flashRectangle);
    let iconRectangle = new FlashRectangle();
    iconWindow.getGlobalRectangle(iconRectangle);
    let deltaX = flashRectangle.x - iconRectangle.x;
    let deltaY = flashRectangle.y - iconRectangle.y;
    let distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    let duration = 500 - Math.abs((1 / distance) * 100 * 500 * 0.5);
    let offsetX = 20;
    let motionTag = `ToolBarBouncing[ ${iconName} ]`;
    if (Motions.getMotionByTag(motionTag) == null) {
      Motions.runMotion(new Queue(new Wait(duration + 8), new DropBounce(iconWindow, 400, 12))).tag = motionTag;
    }
    return Motions.runMotion(
      new Queue(
        new EaseOut(
          new JumpBy(
            window,
            duration,
            iconRectangle.x - flashRectangle.x + offsetX,
            iconRectangle.y - flashRectangle.y,
            100,
            1,
          ),
          1,
        ),
        new Dispose(window),
      ),
    );
  }
  set onDuty(event) {
    let guideIcon = this._window?.findChildByName("guide_icon");
    if (guideIcon != null) {
      guideIcon.visible = event;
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
  linkReceived(link) {
    let parts = link.split("/");
    if (!(parts.length < 2))
      switch (parts[1]) {
        case "third-party-licenses":
          if (this._toolbar != null && parts.length === 2) {
            this._thirdPartyLicensesView?.dispose();
            this._thirdPartyLicensesView = new ThirdPartyLicensesView(this._toolbar);
          }
          break;
        case "memenu":
          this.memenu.toggleVisibility();
          break;
        case "highlight":
          if (parts.length <= 2) return;
          switch (parts[2]) {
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
  registerHintWindow(iconType) {
    let iconWindow = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(iconType));
    if (iconWindow != null) {
      this._windowManager?.registerHintWindow(HabboToolbarIconEnum.getIconName(iconType), iconWindow);
    }
  }
  disableCatalogIcon() {
    let catalogueIcon = this._window?.findChildByName(HabboToolbarIconEnum.getIconName(HabboToolbarIconEnum.CATALOGUE));
    if (catalogueIcon != null) {
      catalogueIcon.blend = 0.5;
      catalogueIcon.disable();
    }
  }
  onParentResized = __name((event) => {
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
    let toggleIcons = [];
    let layout = {};
    this._window?.groupChildrenWithTag("TOGGLE", toggleIcons, -1);
    for (let toggleIcon of toggleIcons) layout[toggleIcon.name] = { visible: toggleIcon.visible, x: toggleIcon.x };
    if (this._separatorLine != null) {
      layout[this._separatorLine.name] = { visible: this._separatorLine.visible, x: this._separatorLine.x };
    }
    return layout;
  }
  applyAnimatedToggleLayout(progress) {
    if (this._animationSourceLayout == null || this._animationTargetLayout == null || this._window == null) return;
    let toggleIcons = [];
    this._window.groupChildrenWithTag("TOGGLE", toggleIcons, -1);
    for (let toggleIcon of toggleIcons) {
      let sourceState = this._animationSourceLayout[toggleIcon.name];
      let targetState = this._animationTargetLayout[toggleIcon.name];
      let wasVisible = sourceState != null && sourceState.visible;
      let willBeVisible = targetState != null && targetState.visible;
      if (!wasVisible && !willBeVisible) {
        toggleIcon.visible = false;
        toggleIcon.blend = 1;
        continue;
      }
      toggleIcon.visible = true;
      let startX = sourceState != null ? sourceState.x : targetState != null ? targetState.x : toggleIcon.x;
      let targetX = targetState != null ? targetState.x : startX;
      toggleIcon.x = Math.trunc(Math.round(startX + (targetX - startX) * progress));
      if (wasVisible && willBeVisible) {
        toggleIcon.blend = 1;
      } else {
        if (wasVisible) {
          toggleIcon.blend = 1 - progress;
        } else {
          toggleIcon.blend = progress;
        }
      }
    }
    if (this._separatorLine != null) {
      let sourceState = this._animationSourceLayout[this._separatorLine.name];
      let targetState = this._animationTargetLayout[this._separatorLine.name];
      let wasVisible = sourceState != null && sourceState.visible;
      let willBeVisible = targetState != null && targetState.visible;
      if (!wasVisible && !willBeVisible) this._separatorLine.visible = false;
      else {
        this._separatorLine.visible = true;
        let startX = sourceState != null ? sourceState.x : targetState != null ? targetState.x : this._separatorLine.x;
        let endX = targetState != null ? targetState.x : startX;
        this._separatorLine.x = Math.trunc(Math.round(startX + (endX - startX) * progress));
      }
    }
  }
  clearAnimatedToggleLayout() {
    this._buttonContainer?.setAutoRearrange(true);
    if (this._window != null) {
      let toggleIcons = [];
      this._window.groupChildrenWithTag("TOGGLE", toggleIcons, -1);
      for (let toggleIcon of toggleIcons) toggleIcon.blend = 1;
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
    pendingCollapsed = false,
    pendingToolbarState = null,
    animationSourceLayout = null,
    animationTargetLayout = null,
  ) {
    if (this._animationTimer == null) {
      if (applyStateAfterAnimation && pendingToolbarState != null) {
        this._collapsed = pendingCollapsed;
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
    this._pendingCollapsed = pendingCollapsed;
    this._pendingToolbarState = pendingToolbarState;
    if (this._buttonContainer != null && animationSourceLayout != null && animationTargetLayout != null) {
      this._buttonContainer.setAutoRearrange(false);
      this.applyAnimatedToggleLayout(0);
    }
    this.applyAnimationFrame(animationStartWidth, animationStartAreaWidth);
    this._animationTimer.start();
  }
  applyAnimationFrame(width, areaWidth) {
    if (this._window != null) {
      this._window.width = Math.trunc(width);
      this._currentToolbarAreaWidth = Math.trunc(areaWidth);
      this._window.invalidate();
      this._toolbar?.roomUI?.toolbarAreaResized?.();
    }
  }
  onAnimationTimer = __name((event) => {
    if (this._window == null || this._animationTimer == null) return;
    this._animationElapsedMs += Math.trunc(this._animationTimer.delay);
    let progress = Math.min(1, this._animationElapsedMs / BottomBarLeft.COLLAPSE_ANIMATION_DURATION_MS);
    let easedProgress = 1 - Math.pow(1 - progress, 3);
    let width = Math.trunc(
      Math.round(this._animationStartWidth + (this._animationTargetWidth - this._animationStartWidth) * easedProgress),
    );
    let areaWidth = Math.trunc(
      Math.round(
        this._animationStartAreaWidth +
          (this._animationTargetAreaWidth - this._animationStartAreaWidth) * easedProgress,
      ),
    );
    this.applyAnimatedToggleLayout(easedProgress);
    this.applyAnimationFrame(width, areaWidth);
    if (progress >= 1) {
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
  getIconName(iconType) {
    switch (iconType) {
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
  setIconHoverState(icon) {
    if (icon.assetUri !== void 0) {
      let iconWithAsset = icon;
      iconWithAsset.assetUri = `${iconWithAsset.name}_normal`;
    } else if (icon.bitmap !== void 0) {
      let iconWithBitmap = icon;
      if (iconWithBitmap.name === BottomBarLeft.ME_MENU_ICON_NAME) {
        iconWithBitmap.bitmap = this._meMenuIconBitmap;
      }
    }
  }
  onIconClick = __name((event) => {
    let name = event.target.name;
    this._toolbar?.toggleWindowVisibility(name);
    this._windowManager?.hideMatchingHint(name);
  }, "onIconClick");
  onCollapseToolsBar = __name((event) => {
    if (this._animationTimer?.running) return;
    let width = this._window?.width ?? 0;
    let currentToolbarAreaWidth = this._currentToolbarAreaWidth;
    let restoredToolbarState =
      this._toolbarState.length > 0 ? this._toolbarState : HabboToolbarEnum.TOOLBAR_STATE_ROOM_VIEW;
    let collapsed = this._collapsed;
    let currentToolbarState = collapsed ? HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED : restoredToolbarState;
    let targetCollapsed = !collapsed;
    let targetToolbarState = targetCollapsed ? HabboToolbarEnum.TOOLBAR_STATE_COLLAPSED : restoredToolbarState;
    let currentLayout = this.captureToggleLayout();
    this._collapsed = targetCollapsed;
    this.setToolbarState(targetToolbarState);
    let targetWidth = this._window?.width ?? 0;
    let targetToolbarAreaWidth = this._currentToolbarAreaWidth;
    let targetLayout = this.captureToggleLayout();
    this._collapsed = collapsed;
    this.setToolbarState(currentToolbarState);
    this.startCollapseAnimation(
      width,
      targetWidth,
      currentToolbarAreaWidth,
      targetToolbarAreaWidth,
      true,
      targetCollapsed,
      targetToolbarState,
      currentLayout,
      targetLayout,
    );
  }, "onCollapseToolsBar");
};
