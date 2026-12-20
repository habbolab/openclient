var AchievementsResolutionController = class AchievementsResolutionController {
  constructor(questEngine) {
    this._questEngine = questEngine;
  }
  static {
    __name(this, "AchievementsResolutionController");
  }
  static ELEM_CANCEL_BUTTON = "cancel_button";
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_DISABLED_INFO = "disabled.reason";
  static ELEM_OK_BUTTON = "ok_button";
  static ELEM_SAVE_BUTTON = "save_button";
  _achievements = [];
  _completedView = null;
  _endTime = -1;
  _progressView = null;
  _selectedAchievementId = -1;
  _stuffId = 0;
  _window = null;
  dispose() {
    this._questEngine = null;
    if (this._window != null) {
      this._window.findChildByName("achievements")?.destroyGridItems();
      this._window.dispose();
      this._window = null;
    }
    this._progressView?.dispose();
    this._progressView = null;
    this._completedView?.dispose();
    this._completedView = null;
  }
  get disposed() {
    return this._questEngine == null;
  }
  get questEngine() {
    if (this._questEngine == null) throw new Error("Quest engine has been disposed.");
    return this._questEngine;
  }
  onResolutionAchievements(stuffId, achievements, endTime) {
    this._stuffId = stuffId;
    this._achievements = achievements;
    this._endTime = endTime;
    if (achievements.length !== 0) {
      this.refresh();
      if (this._window != null) {
        this._window.visible = true;
      }
      this._selectedAchievementId = this._achievements[0].achievementId;
      this.populateAchievementGrid();
      this.selectAchievement(this._selectedAchievementId);
    }
  }
  onResolutionProgress(stuffId, achievementId, badgeCode, progress, total, secondsLeft) {
    this._progressView ??= new AchievementResolutionProgressView(this);
    this._progressView.show(stuffId, achievementId, badgeCode, progress, total, secondsLeft);
  }
  onResolutionCompleted(badgeCode, stuffCode) {
    this._completedView ??= new AchievementResolutionCompletedView(this);
    this._completedView.show(stuffCode, badgeCode);
  }
  onLevelUp(achievementLevelUpData) {
    if (this._progressView?.visible && achievementLevelUpData.type === this._progressView.achievementId) {
      this.questEngine.send(new GetResolutionAchievementsMessageComposer(this._progressView.stuffId, 0));
    }
  }
  onAchievement(achievementData) {
    if (this._progressView?.visible && achievementData.achievementId === this._progressView.achievementId) {
      this.questEngine.send(new GetResolutionAchievementsMessageComposer(this._progressView.stuffId, 0));
    }
  }
  resetResolution(stuffId) {
    if (!(!this._progressView?.visible || stuffId !== this._progressView.stuffId)) {
      this.questEngine.windowManager.confirm(
        "${resolution.reset.confirmation.title}",
        "${resolution.reset.confirmation.text}",
        0,
        (...args) => {
          let confirmWindow = args[0];
          let windowEvent = args[1];
          confirmWindow?.dispose();
          if (windowEvent?.type === WindowEvent.WINDOW_EVENT_OK) {
            this.questEngine.send(new ResetResolutionAchievementMessageComposer(stuffId));
            this.questEngine.send(
              new GetResolutionAchievementsMessageComposer(this._progressView?.stuffId ?? stuffId, 0),
            );
          }
        },
      );
    }
  }
  isVisible() {
    return this._window?.visible === true;
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  refresh() {
    if (this._window == null) {
      this.prepareWindow();
    }
    let widget = this._window?.findChildByName("countdown_widget")?.widget;
    if (widget != null) {
      widget.seconds = this._endTime;
      widget.running = true;
    }
  }
  prepareWindow() {
    this._window = this.questEngine.getXmlWindow("AchievementsResolutions");
    if (this._window == null) return;
    let close = this._window.findChildByTag("close");
    if (close != null) {
      close.procedure = (...args) => this.onWindowClose(args[0], args[1]);
    }
    this._window.center();
    this._window.visible = true;
    this.addClickListener(AchievementsResolutionController.ELEM_CLOSE_BUTTON);
    this.addClickListener(AchievementsResolutionController.ELEM_SAVE_BUTTON);
    this.addClickListener(AchievementsResolutionController.ELEM_CANCEL_BUTTON);
  }
  onWindowClose(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }
  addClickListener(elementName) {
    let childByName = this._window?.findChildByName(elementName);
    childByName?.addEventListener(WindowMouseEvent.CLICK, (...args) => this.onMouseClick(args[0]));
  }
  onMouseClick(windowMouseEvent) {
    switch (windowMouseEvent.target?.name) {
      case AchievementsResolutionController.ELEM_CLOSE_BUTTON:
      case AchievementsResolutionController.ELEM_CANCEL_BUTTON:
        this.close();
        break;
      case AchievementsResolutionController.ELEM_OK_BUTTON:
        break;
      case AchievementsResolutionController.ELEM_SAVE_BUTTON:
        this.close();
        this.questEngine.windowManager.confirm(
          "${resolution.confirmation.title}",
          "${resolution.confirmation.text}",
          0,
          (...args) => {
            let confirmWindow = args[0];
            let windowEvent = args[1];
            confirmWindow?.dispose();
            if (windowEvent?.type === WindowEvent.WINDOW_EVENT_OK) {
              this.questEngine.send(
                new GetResolutionAchievementsMessageComposer(this._stuffId, this._selectedAchievementId),
              );
            } else {
              if (this._window != null) {
                this._window.visible = true;
              }
            }
          },
        );
        break;
    }
  }
  populateAchievementGrid() {
    let achievements = this._window?.findChildByName("achievements");
    let xmlWindow = this.questEngine.getXmlWindow("AchievementSimple");
    if (!(achievements == null || xmlWindow == null)) {
      achievements.destroyGridItems();
      for (let achievement of this._achievements) {
        let gridItem = xmlWindow.clone();
        gridItem.id = achievement.achievementId;
        this.refreshBadgeImage(gridItem, achievement);
        let backgroundRegion = gridItem.findChildByName("bg_region");
        if (backgroundRegion != null) {
          backgroundRegion.procedure = (...args) => this.onSelectAchievementProc(args[0], args[1]);
        }
        let backgroundSelectedBitmap = gridItem.findChildByName("bg_selected_bitmap");
        if (backgroundSelectedBitmap != null) {
          backgroundSelectedBitmap.visible = false;
        }
        achievements.addGridItem(gridItem);
      }
    }
  }
  hiliteGridItem(achievementId, selected) {
    let gridItemByID = this._window?.findChildByName("achievements")?.getGridItemByID(achievementId);
    if (gridItemByID != null) {
      let backgroundSelectedBitmap = gridItemByID.findChildByName("bg_selected_bitmap");
      if (backgroundSelectedBitmap != null) {
        backgroundSelectedBitmap.visible = selected;
      }
    }
  }
  selectAchievement(selectedAchievementId) {
    if (this._selectedAchievementId !== -1) {
      this.hiliteGridItem(this._selectedAchievementId, false);
    }
    let achievement = this.findAchievement(selectedAchievementId);
    if (achievement == null || this._window == null) return;
    this._selectedAchievementId = selectedAchievementId;
    this.hiliteGridItem(this._selectedAchievementId, true);
    let achievementName = this._window.findChildByName("achievement.name");
    let achievementDescription = this._window.findChildByName("achievement.description");
    let achievementLevel = this._window.findChildByName("achievement.level");
    if (achievementName != null) {
      achievementName.caption = this.questEngine.localization.getBadgeName(achievement.badgeId);
    }
    if (achievementDescription != null) {
      achievementDescription.caption = this.questEngine.localization.getBadgeDesc(achievement.badgeId);
    }
    if (achievementLevel != null) {
      achievementLevel.caption = achievement.level.toString();
    }
    this.questEngine.localization.registerParameter(
      "resolution.achievement.target.value",
      "level",
      achievement.requiredLevel.toString(),
    );
    this.refreshBadgeImageLarge(achievement);
    if (achievement.enabled) {
      this.enable();
    } else {
      this.disable(achievement.state);
    }
  }
  disable(state) {
    if (this._window == null) return;
    this._window.setVisibleChildren(false, [AchievementsResolutionController.ELEM_SAVE_BUTTON]);
    this._window.setVisibleChildren(true, [AchievementsResolutionController.ELEM_DISABLED_INFO]);
    let childByName = this._window.findChildByName(AchievementsResolutionController.ELEM_DISABLED_INFO);
    if (childByName != null) {
      childByName.caption = `\${resolution.disabled.${state}}`;
    }
  }
  enable() {
    if (this._window != null) {
      this._window.setVisibleChildren(true, [AchievementsResolutionController.ELEM_SAVE_BUTTON]);
      this._window.setVisibleChildren(false, [AchievementsResolutionController.ELEM_DISABLED_INFO]);
    }
  }
  onSelectAchievementProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.selectAchievement(windowModel.parent?.id ?? -1);
    }
  }
  refreshBadgeImage(container, achievementResolutionData) {
    let achievementPicBitmap = container.findChildByName("achievement_pic_bitmap");
    let widget = achievementPicBitmap?.widget;
    let bitmap = achievementPicBitmap?.rootWindow?.findChildByName("bitmap");
    if (achievementPicBitmap != null) {
      if (achievementResolutionData == null) {
        achievementPicBitmap.visible = false;
        return;
      }
      if (bitmap != null) {
        bitmap.assetUri = "common_loading_icon";
      }
      if (widget != null) {
        widget.badgeId = achievementResolutionData.badgeId;
        widget.greyscale = !achievementResolutionData.enabled;
      }
      achievementPicBitmap.visible = true;
    }
  }
  refreshBadgeImageLarge(achievementResolutionData) {
    if (this._window == null) return;
    let achievementBadge = this._window.findChildByName("achievement_badge");
    let widget = achievementBadge?.widget;
    let bitmap = achievementBadge?.rootWindow?.findChildByName("bitmap");
    if (bitmap != null) {
      bitmap.assetUri = "common_loading_icon";
    }
    if (widget != null) {
      widget.badgeId = achievementResolutionData.badgeId;
      widget.greyscale = !achievementResolutionData.enabled;
    }
    if (achievementBadge != null) {
      achievementBadge.visible = true;
    }
  }
  findAchievement(achievementId) {
    for (let achievement of this._achievements) if (achievement.achievementId === achievementId) return achievement;
    return null;
  }
};
