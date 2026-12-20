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
  onResolutionProgress(e, t, r, a, s, o) {
    this._progressView ??= new AchievementResolutionProgressView(this);
    this._progressView.show(e, t, r, a, s, o);
  }
  onResolutionCompleted(e, t) {
    this._completedView ??= new AchievementResolutionCompletedView(this);
    this._completedView.show(t, e);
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
  resetResolution(e) {
    if (!(!this._progressView?.visible || e !== this._progressView.stuffId)) {
      this.questEngine.windowManager.confirm(
        "${resolution.reset.confirmation.title}",
        "${resolution.reset.confirmation.text}",
        0,
        (...t) => {
          let r = t[0];
          let a = t[1];
          r?.dispose();
          if (a?.type === WindowEvent.WINDOW_EVENT_OK) {
            this.questEngine.send(new ResetResolutionAchievementMessageComposer(e));
            this.questEngine.send(new GetResolutionAchievementsMessageComposer(this._progressView?.stuffId ?? e, 0));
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
    let childByTag = this._window.findChildByTag("close");
    if (childByTag != null) {
      childByTag.procedure = (...t) => this.onWindowClose(t[0], t[1]);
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
  addClickListener(e) {
    let childByName = this._window?.findChildByName(e);
    childByName?.addEventListener(WindowMouseEvent.CLICK, (...r) => this.onMouseClick(r[0]));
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
          (...r) => {
            let a = r[0];
            let s = r[1];
            a?.dispose();
            if (s?.type === WindowEvent.WINDOW_EVENT_OK) {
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
    let childByName = this._window?.findChildByName("achievements");
    let xmlWindow = this.questEngine.getXmlWindow("AchievementSimple");
    if (!(childByName == null || xmlWindow == null)) {
      childByName.destroyGridItems();
      for (let r of this._achievements) {
        let a = xmlWindow.clone();
        a.id = r.achievementId;
        this.refreshBadgeImage(a, r);
        let childByName2 = a.findChildByName("bg_region");
        if (childByName2 != null) {
          childByName2.procedure = (...d) => this.onSelectAchievementProc(d[0], d[1]);
        }
        let childByName3 = a.findChildByName("bg_selected_bitmap");
        if (childByName3 != null) {
          childByName3.visible = false;
        }
        childByName.addGridItem(a);
      }
    }
  }
  hiliteGridItem(e, t) {
    let gridItemByID = this._window?.findChildByName("achievements")?.getGridItemByID(e);
    if (gridItemByID != null) {
      let childByName = gridItemByID.findChildByName("bg_selected_bitmap");
      if (childByName != null) {
        childByName.visible = t;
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
    let childByName = this._window.findChildByName("achievement.name");
    let childByName2 = this._window.findChildByName("achievement.description");
    let childByName3 = this._window.findChildByName("achievement.level");
    if (childByName != null) {
      childByName.caption = this.questEngine.localization.getBadgeName(achievement.badgeId);
    }
    if (childByName2 != null) {
      childByName2.caption = this.questEngine.localization.getBadgeDesc(achievement.badgeId);
    }
    if (childByName3 != null) {
      childByName3.caption = achievement.level.toString();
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
  disable(e) {
    if (this._window == null) return;
    this._window.setVisibleChildren(false, [AchievementsResolutionController.ELEM_SAVE_BUTTON]);
    this._window.setVisibleChildren(true, [AchievementsResolutionController.ELEM_DISABLED_INFO]);
    let childByName = this._window.findChildByName(AchievementsResolutionController.ELEM_DISABLED_INFO);
    if (childByName != null) {
      childByName.caption = `\${resolution.disabled.${e}}`;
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
  refreshBadgeImage(e, achievementResolutionData) {
    let childByName = e.findChildByName("achievement_pic_bitmap");
    let widget = childByName?.widget;
    let childByName2 = childByName?.rootWindow?.findChildByName("bitmap");
    if (childByName != null) {
      if (achievementResolutionData == null) {
        childByName.visible = false;
        return;
      }
      if (childByName2 != null) {
        childByName2.assetUri = "common_loading_icon";
      }
      if (widget != null) {
        widget.badgeId = achievementResolutionData.badgeId;
        widget.greyscale = !achievementResolutionData.enabled;
      }
      childByName.visible = true;
    }
  }
  refreshBadgeImageLarge(achievementResolutionData) {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("achievement_badge");
    let widget = childByName?.widget;
    let childByName2 = childByName?.rootWindow?.findChildByName("bitmap");
    if (childByName2 != null) {
      childByName2.assetUri = "common_loading_icon";
    }
    if (widget != null) {
      widget.badgeId = achievementResolutionData.badgeId;
      widget.greyscale = !achievementResolutionData.enabled;
    }
    if (childByName != null) {
      childByName.visible = true;
    }
  }
  findAchievement(e) {
    for (let t of this._achievements) if (t.achievementId === e) return t;
    return null;
  }
};
