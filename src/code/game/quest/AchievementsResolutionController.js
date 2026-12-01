var AchievementsResolutionController = class AchievementsResolutionController {
  constructor(e) {
    this._questEngine = e;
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
  onResolutionAchievements(e, t, r) {
    this._stuffId = e;
    this._achievements = t;
    this._endTime = r;
    if (t.length !== 0) {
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
  onLevelUp(e) {
    if (this._progressView?.visible && e.type === this._progressView.achievementId) {
      this.questEngine.send(new GetResolutionAchievementsMessageComposer(this._progressView.stuffId, 0));
    }
  }
  onAchievement(e) {
    if (this._progressView?.visible && e.achievementId === this._progressView.achievementId) {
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
    let t = this._window?.findChildByName("countdown_widget")?.widget;
    if (t != null) {
      t.seconds = this._endTime;
      t.running = true;
    }
  }
  prepareWindow() {
    this._window = this.questEngine.getXmlWindow("AchievementsResolutions");
    if (this._window == null) return;
    let e = this._window.findChildByTag("close");
    if (e != null) {
      e.procedure = (...t) => this.onWindowClose(t[0], t[1]);
    }
    this._window.center();
    this._window.visible = true;
    this.addClickListener(AchievementsResolutionController.ELEM_CLOSE_BUTTON);
    this.addClickListener(AchievementsResolutionController.ELEM_SAVE_BUTTON);
    this.addClickListener(AchievementsResolutionController.ELEM_CANCEL_BUTTON);
  }
  onWindowClose(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.close();
    }
  }
  addClickListener(e) {
    let t = this._window?.findChildByName(e);
    t?.addEventListener(WindowMouseEvent.CLICK, (...r) => this.onMouseClick(r[0]));
  }
  onMouseClick(e) {
    switch (e.target?.name) {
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
    let e = this._window?.findChildByName("achievements");
    let t = this.questEngine.getXmlWindow("AchievementSimple");
    if (!(e == null || t == null)) {
      e.destroyGridItems();
      for (let r of this._achievements) {
        let a = t.clone();
        a.id = r.achievementId;
        this.refreshBadgeImage(a, r);
        let s = a.findChildByName("bg_region");
        if (s != null) {
          s.procedure = (...d) => this.onSelectAchievementProc(d[0], d[1]);
        }
        let o = a.findChildByName("bg_selected_bitmap");
        if (o != null) {
          o.visible = false;
        }
        e.addGridItem(a);
      }
    }
  }
  hiliteGridItem(e, t) {
    let a = this._window?.findChildByName("achievements")?.getGridItemByID(e);
    if (a != null) {
      let s = a.findChildByName("bg_selected_bitmap");
      if (s != null) {
        s.visible = t;
      }
    }
  }
  selectAchievement(e) {
    if (this._selectedAchievementId !== -1) {
      this.hiliteGridItem(this._selectedAchievementId, false);
    }
    let t = this.findAchievement(e);
    if (t == null || this._window == null) return;
    this._selectedAchievementId = e;
    this.hiliteGridItem(this._selectedAchievementId, true);
    let r = this._window.findChildByName("achievement.name");
    let a = this._window.findChildByName("achievement.description");
    let s = this._window.findChildByName("achievement.level");
    if (r != null) {
      r.caption = this.questEngine.localization.getBadgeName(t.badgeId);
    }
    if (a != null) {
      a.caption = this.questEngine.localization.getBadgeDesc(t.badgeId);
    }
    if (s != null) {
      s.caption = t.level.toString();
    }
    this.questEngine.localization.registerParameter(
      "resolution.achievement.target.value",
      "level",
      t.requiredLevel.toString(),
    );
    this.refreshBadgeImageLarge(t);
    if (t.enabled) {
      this.enable();
    } else {
      this.disable(t.state);
    }
  }
  disable(e) {
    if (this._window == null) return;
    this._window.setVisibleChildren(false, [AchievementsResolutionController.ELEM_SAVE_BUTTON]);
    this._window.setVisibleChildren(true, [AchievementsResolutionController.ELEM_DISABLED_INFO]);
    let t = this._window.findChildByName(AchievementsResolutionController.ELEM_DISABLED_INFO);
    if (t != null) {
      t.caption = `\${resolution.disabled.${e}}`;
    }
  }
  enable() {
    if (this._window != null) {
      this._window.setVisibleChildren(true, [AchievementsResolutionController.ELEM_SAVE_BUTTON]);
      this._window.setVisibleChildren(false, [AchievementsResolutionController.ELEM_DISABLED_INFO]);
    }
  }
  onSelectAchievementProc(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.selectAchievement(t.parent?.id ?? -1);
    }
  }
  refreshBadgeImage(e, t) {
    let r = e.findChildByName("achievement_pic_bitmap");
    let a = r?.widget;
    let o = r?.rootWindow?.findChildByName("bitmap");
    if (r != null) {
      if (t == null) {
        r.visible = false;
        return;
      }
      if (o != null) {
        o.assetUri = "common_loading_icon";
      }
      if (a != null) {
        a.badgeId = t.badgeId;
        a.greyscale = !t.enabled;
      }
      r.visible = true;
    }
  }
  refreshBadgeImageLarge(e) {
    if (this._window == null) return;
    let t = this._window.findChildByName("achievement_badge");
    let r = t?.widget;
    let s = t?.rootWindow?.findChildByName("bitmap");
    if (s != null) {
      s.assetUri = "common_loading_icon";
    }
    if (r != null) {
      r.badgeId = e.badgeId;
      r.greyscale = !e.enabled;
    }
    if (t != null) {
      t.visible = true;
    }
  }
  findAchievement(e) {
    for (let t of this._achievements) if (t.achievementId === e) return t;
    return null;
  }
};
