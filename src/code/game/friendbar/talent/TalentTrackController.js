var TalentTrackController = class TalentTrackController {
  static {
    __name(this, "TalentTrackController");
  }
  static MODAL_DIALOG_LAYER = 3;
  static HORIZONTAL_MARGIN = 100;
  static LEVEL_PANE_PREFIX = "level_pane_";
  static BEGIN_PANE_PREFIX = "begin_";
  static NO_CITIZENSHIP_SUFFIX = "_no_citizenship";
  static PROGRESS_BAR_MARGIN = 40;
  _habboTalent;
  _disposed = false;
  _modalDialog = null;
  _window = null;
  _taskProgressPopup = null;
  _panorama = null;
  _talentTrack = null;
  _talentProgressMeter = null;
  _pendingGuideGroupId = -1;
  _desktopResizedListener = null;
  constructor(e) {
    this._habboTalent = e;
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get talentTrack() {
    return this._talentTrack;
  }
  initialize() {
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new TalentTrackMessageEvent((e) => {
        this.onTalentTrack(e);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new HabboGroupDetailsMessageEvent((e) => {
        this.onGroupDetails(e);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new EmailStatusResultEvent((e) => {
        this.onEmailStatus(e);
      }),
    );
    this._habboTalent?.communicationManager?.addHabboConnectionMessageEvent(
      new ChangeEmailResultEvent((e) => {
        this.onChangeEmailResult(e);
      }),
    );
  }
  dispose() {
    if (!this._disposed) {
      this._talentProgressMeter?.dispose();
      this.destroyTaskProgressDialog();
      this.destroyWindow();
      this._habboTalent = null;
      this._disposed = true;
    }
  }
  onTalentTrack(e) {
    let r = ClassUtils.asType(e, TalentTrackMessageEvent)?.getParser() ?? null;
    if (r != null) {
      this._talentTrack = r.getTalentTrack();
      this.createWindow();
    }
  }
  onGroupDetails(e) {
    if (e.data.groupId === this._pendingGuideGroupId) {
      this._pendingGuideGroupId = -1;
      this._habboTalent?.navigator?.goToPrivateRoom(e.data.roomId);
    }
  }
  onEmailStatus(e) {
    let t = this.getEmailContainer();
    if (t == null) return;
    let r = e.getParser();
    let a = this.getEmailText();
    if (a != null) {
      a.text = r.email;
    }
    let s = t.findChildByName("unverified_container");
    let o = t.findChildByName("verified_txt");
    if (s != null) {
      s.visible = !r.isVerified;
    }
    if (o != null) {
      o.visible = r.isVerified;
    }
  }
  onChangeEmailResult(e) {
    this.setEmailErrorStatus(true, e.getParser().result);
  }
  createWindow() {
    this.destroyWindow();
    this._modalDialog = this._habboTalent?.getModalXmlWindow("talent_track");
    this._window = this._modalDialog?.rootWindow;
    if (this._window == null || this._talentTrack == null) return;
    this._window.procedure = (a, s) => {
      this.onWindowEvent(a, s);
    };
    if (this._modalDialog?.background != null) {
      this._modalDialog.background.procedure = (a) => {
        this.onTrackBackgroundEvent(a);
      };
    }
    let e = __name((a) => {
      this.onDesktopResized(a);
    }, "onDesktopResizedCallback");
    this._desktopResizedListener = e;
    this._habboTalent?.windowManager
      ?.getWindowContext(TalentTrackController.MODAL_DIALOG_LAYER)
      ?.getDesktopWindow()
      .addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, e);
    this._panorama = this._window.findChildByName("panorama");
    let t = this._habboTalent?.citizenshipEnabled ?? false;
    for (let a of TalentEnum.asArray) {
      let s = this._panorama?.getListItemByName(TalentTrackController.BEGIN_PANE_PREFIX + a);
      if (s != null) {
        s.visible = a === this._talentTrack.name && t;
        this.showAvatarInContainer(s, s.visible);
      }
      if (a !== TalentEnum.CITIZENSHIP) {
        s = this._panorama?.getListItemByName(
          TalentTrackController.BEGIN_PANE_PREFIX + a + TalentTrackController.NO_CITIZENSHIP_SUFFIX,
        );
        if (s != null) {
          s.visible = a === this._talentTrack.name && !t;
          this.showAvatarInContainer(s, s.visible);
        }
      }
    }
    this.setCaption("frame_title", "${talent.track." + this._talentTrack.name + ".frame.title}");
    this.setCaption("frame_subtitle", "${talent.track." + this._talentTrack.name + ".frame.subtitle}");
    this.setCaption("progress_text", "${talent.track." + this._talentTrack.name + ".progress.title}");
    if (t && this._talentTrack.name !== TalentEnum.CITIZENSHIP) {
      this._talentTrack.removeFirstLevel();
    }
    let r = 0;
    for (let a = 0; a < this._talentTrack.levels.length; a++) {
      let s = this.createLevelPane(this._talentTrack.levels[a], a);
      if (s != null) {
        this._panorama?.addListItem(s);
      }
      if (this._talentTrack.levels[a].state === TalentTrack.STATE_ONGOING) {
        r = a;
      }
    }
    this._talentProgressMeter = new TalentProgressMeter(this._habboTalent, this);
    this.resizeWindow();
    this.scrollToLevel(r);
  }
  createLevelPane(e, t) {
    let r = this._window?.findChildByName("level_pane")?.clone();
    if (r == null) return null;
    r.name = TalentTrackController.LEVEL_PANE_PREFIX + t;
    this.setChildCaption(
      r,
      "level_title",
      "${talent.track." + this._talentTrack?.name + ".level." + e.level + ".title}",
    );
    this.setChildCaption(
      r,
      "level_description",
      "${talent.track." + this._talentTrack?.name + ".level." + e.level + ".description}",
    );
    let a = r.findChildByName("level_illustration");
    if (a != null) {
      a.caption = "${image.library.url}talent/" + this._talentTrack?.name + "_" + e.level + ".png";
    }
    let s = r.findChildByName("task_list_top");
    let o = r.findChildByName("task_list_bottom");
    for (let d of e.tasks) {
      let c = this.createTaskPane(d);
      if (c != null) {
        if ((s?.numListItems ?? 0) <= (o?.numListItems ?? 0)) {
          s?.addListItem(c);
        } else {
          o?.addListItem(c);
        }
      }
    }
    s?.arrangeListItems();
    o?.arrangeListItems();
    return r;
  }
  createTaskPane(e) {
    let t =
      e.state === TalentTrack.STATE_ACHIEVED
        ? "task_achieved"
        : e.state === TalentTrack.STATE_ONGOING
          ? "task_ongoing"
          : "task_locked";
    let r = this._window?.findChildByName(t)?.clone();
    if (r == null || e.badgeCode === "") return null;
    let a = r.findChildByName("badge");
    if (a?.widget != null && e.state !== TalentTrack.STATE_LOCKED) {
      a.widget.badgeId = e.badgeCode;
    }
    let s = r.findChildByName("title");
    let o = r.findChildByName("description");
    if (s != null) {
      s.caption = (this._habboTalent?.localizationManager?.getAchievementName(e.badgeCode) ?? "").toUpperCase();
    }
    if (o != null) {
      o.caption = this._habboTalent?.localizationManager?.getAchievementInstruction(e.badgeCode) ?? "";
    }
    let d = r.findChildByName("task_ongoing_region");
    if (d != null) {
      d.id = e.achievementId;
    }
    return r;
  }
  setCaption(e, t) {
    let r = this._window?.findChildByName(e);
    if (r != null) {
      r.caption = t;
    }
  }
  setChildCaption(e, t, r) {
    let a = e.findChildByName(t);
    if (a != null) {
      a.caption = r;
    }
  }
  showAvatarInContainer(e, t) {
    if (!t) return;
    let r = e.findChildByName("avatar_image");
    if (r?.widget != null) {
      r.widget.figure = this._habboTalent?.sessionManager?.figure ?? "";
    }
  }
  resizeWindow() {
    if (this._window != null) {
      this._window.x = TalentTrackController.HORIZONTAL_MARGIN;
      this._window.width = this._window.desktop.width - 2 * TalentTrackController.HORIZONTAL_MARGIN;
      this._talentProgressMeter?.resize();
      this._panorama?.arrangeListItems();
      this._window.invalidate();
    }
  }
  onDesktopResized(e) {
    this.resizeWindow();
  }
  onWindowEvent(e, t) {
    if (!(this._window == null || this._window.disposed || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
        case "header_button_close":
          this.destroyWindow();
          break;
        case "progress_container": {
          let r = e.localX;
          if (r < TalentTrackController.PROGRESS_BAR_MARGIN) {
            if (this._panorama) {
              this._panorama.scrollH = 0;
            }
          } else {
            if (r > (this._talentProgressMeter?.width ?? 0) - TalentTrackController.PROGRESS_BAR_MARGIN) {
              if (this._panorama) {
                this._panorama.scrollH = 1;
              }
            } else {
              this.scrollToLevel(Math.floor(r / Math.max(this._talentProgressMeter?.progressPerLevelWidth ?? 1, 1)));
            }
          }
          break;
        }
        case "task_ongoing_region":
          this.createTaskProgressDialog(t.id);
          break;
        case "citizenship_button":
          this._habboTalent?.tracking?.trackTalentTrackOpen(TalentEnum.CITIZENSHIP, "talentrack");
          this._habboTalent?.send(new GetTalentTrackMessageComposer(TalentEnum.CITIZENSHIP));
          break;
        case "button_track_citizenship":
          break;
        case "button_track_helper":
          break;
        case TalentTrackTask.SAFETY_QUIZ_GRADUATE_1:
          this.closeAndLog(t.name);
          this._habboTalent?.habboHelp?.showSafetyBooklet();
          break;
      }
  }
  onTrackBackgroundEvent(e) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.destroyWindow();
    }
  }
  scrollToLevel(e) {
    if (this._panorama == null) return;
    if (e === 0) {
      this._panorama.scrollH = 0;
      return;
    }
    let t = this._panorama.getListItemByName(TalentTrackController.LEVEL_PANE_PREFIX + e);
    if (t != null) {
      this._panorama.scrollH = MathUtil.map(
        t.x - 20,
        0,
        this._panorama.scrollableRegion.width - this._panorama.visibleRegion.width,
        0,
        1,
      );
    }
  }
  createTaskProgressDialog(e) {
    this.destroyTaskProgressDialog();
    let t = this._talentTrack?.findTaskByAchievementId(e) ?? null;
    if (t == null || t.badgeCode === "") return;
    if (t.badgeCode === TalentTrackTask.GUIDE_ADVERTISEMENT_READER_1) {
      this.setupTourAdvertisement();
      return;
    }
    this._taskProgressPopup = this._habboTalent?.getModalXmlWindow("task_progress_dialog");
    let r = this._taskProgressPopup?.rootWindow;
    if (r == null) return;
    let a = this._taskProgressPopup;
    if (a == null) return;
    a.background.procedure = (d) => {
      this.onTaskProgressBackgroundEvent(d);
    };
    r.procedure = (d, c) => {
      this.onTaskProgressWindowEvent(d, c);
    };
    this.setChildCaption(
      r,
      "instruction",
      this._habboTalent?.localizationManager?.getAchievementInstruction(t.badgeCode) ?? "",
    );
    this.setChildCaption(r, "title", this._habboTalent?.localizationManager?.getAchievementName(t.badgeCode) ?? "");
    this.setChildCaption(
      r,
      "progress_text",
      (this._habboTalent?.localizationManager?.getLocalization("talent.track.task.progress.dialog.progress") ?? "") +
        " " +
        t.currentScore +
        "/" +
        t.totalScore,
    );
    let s = r.findChildByName("badge");
    if (s?.widget != null) {
      s.widget.badgeId = t.badgeCode;
    }
    let o = r.findChildByName("action_link");
    if (o != null) {
      o.name = t.badgeCode;
    }
    if (t.badgeCode === TalentTrackTask.EMAIL_VERIFICATION_1 && this.emailChangeEnabled) {
      let d = this.getEmailContainer();
      if (d != null) {
        d.visible = true;
        let c = d.findChildByName("change_email_region");
        if (c != null) {
          c.procedure = (l) => {
            this.onChangeEmail(l);
          };
        }
        let f = this.getEmailText();
        if (f != null) {
          f.procedure = (l) => {
            this.onEmailTxt(l);
          };
        }
        this._habboTalent?.send(new GetEmailStatusComposer());
        this.setEmailErrorStatus(false);
      }
    }
  }
  onTaskProgressWindowEvent(e, t) {
    if (!(this._taskProgressPopup == null || this._taskProgressPopup.disposed || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
        case "header_button_close":
        case "thanks_button":
          this.destroyTaskProgressDialog();
          break;
        case TalentTrackTask.WAY_GRADUATE_1:
          this.closeAndLog(t.name);
          this._habboTalent?.habboHelp?.showHabboWay();
          break;
        case TalentTrackTask.GUIDE_GROUP_MEMBER_1: {
          this.closeAndLog(t.name);
          let r = this._habboTalent?.getInteger("guide.help.alpha.groupid", 0) ?? 0;
          if (r > 0) {
            this._pendingGuideGroupId = r;
            this._habboTalent?.send(new GetHabboGroupDetailsMessageComposer(r, false));
          }
          break;
        }
        case TalentTrackTask.SAFETY_QUIZ_GRADUATE_1:
          this.closeAndLog(t.name);
          this._habboTalent?.habboHelp?.showSafetyBooklet();
          break;
        case TalentTrackTask.ROOM_ENTRY_1:
        case TalentTrackTask.ROOM_ENTRY_2:
          this.closeAndLog(t.name);
          this._habboTalent?.navigator?.openNavigator(null);
          break;
        case TalentTrackTask.AVATAR_LOOKS_1:
          this.closeAndLog(t.name);
          this._habboTalent?.avatarEditor?.openEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR, null, null, true);
          this._habboTalent?.avatarEditor?.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
          break;
      }
  }
  setupTourAdvertisement() {
    this._taskProgressPopup = this._habboTalent?.getModalXmlWindow("tour_task_progress_dialog");
    let e = this._taskProgressPopup?.rootWindow;
    if (e?.findChildByName("take_tour_button") != null) {
      e.findChildByName("take_tour_button").procedure = (t) => {
        this.onTakeTour(t);
      };
    }
    if (e?.findChildByName("decline_tour_region") != null) {
      e.findChildByName("decline_tour_region").procedure = (t) => {
        this.onDeclineTour(t);
      };
    }
    if (e?.findChildByName("header_button_close") != null) {
      e.findChildByName("header_button_close").procedure = (t) => {
        this.onCloseTourAd(t);
      };
    }
  }
  onTakeTour(e) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.destroyWindow();
      this.destroyTaskProgressDialog();
      this._habboTalent?.send(new GuideAdvertisementReadMessageComposer());
      this._habboTalent?.habboHelp?.requestGuide();
      this._habboTalent?.tracking?.trackEventLog("Help", "", "tour.new_user.accept");
      this._habboTalent?.tracking?.trackGoogle("newbieTourWindow", "click_acceptTour");
    }
  }
  onCloseTourAd(e) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.destroyTaskProgressDialog();
    }
  }
  onDeclineTour(e) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.destroyWindow();
      this.destroyTaskProgressDialog();
      this._habboTalent?.send(new GuideAdvertisementReadMessageComposer());
      this._habboTalent?.tracking?.trackEventLog("Help", "", "tour.new_user.cancel");
      this._habboTalent?.tracking?.trackGoogle("newbieTourWindow", "click_refuseTour");
    }
  }
  onChangeEmail(e) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._habboTalent?.send(new ChangeEmailComposer(this.getEmailText()?.text ?? ""));
    }
  }
  onEmailTxt(e) {
    if (e.type === WindowEvent.WINDOW_EVENT_FOCUSED) {
      this.setEmailErrorStatus(false);
    }
  }
  onTaskProgressBackgroundEvent(e) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.destroyTaskProgressDialog();
    }
  }
  closeAndLog(e) {
    this.destroyWindow();
    this._habboTalent?.tracking?.trackEventLog(
      "Talent",
      this._talentTrack?.name ?? "",
      "talent.progress.click_activity",
      e,
    );
  }
  getEmailContainer() {
    return this._taskProgressPopup?.rootWindow != null
      ? this._taskProgressPopup.rootWindow.findChildByName("email_container")
      : null;
  }
  getEmailText() {
    return this.getEmailContainer()?.findChildByName("email_txt");
  }
  setEmailErrorStatus(e, t = 0) {
    let r = this.getEmailContainer();
    if (r == null) return;
    let a = e && t !== ChangeEmailResultParser.EMAIL_STATUS_OK;
    this.setChildCaption(r, "error_txt", "${welcome.gift.email.error." + t + "}");
    let s = r.findChildByName("error_txt");
    let o = r.findChildByName("error_border");
    let d = r.findChildByName("change_email_region");
    let c = r.findChildByName("changed_container");
    if (s != null) {
      s.visible = a;
    }
    if (o != null) {
      o.visible = a;
    }
    if (d != null) {
      d.visible = !e;
    }
    if (c != null) {
      c.visible = e && t === ChangeEmailResultParser.EMAIL_STATUS_OK;
    }
  }
  destroyTaskProgressDialog() {
    this._taskProgressPopup?.dispose();
    this._taskProgressPopup = null;
  }
  destroyWindow() {
    this._modalDialog?.dispose();
    this._modalDialog = null;
    this._window = null;
    if (this._desktopResizedListener != null) {
      this._habboTalent?.windowManager
        ?.getWindowContext(TalentTrackController.MODAL_DIALOG_LAYER)
        ?.getDesktopWindow()
        .removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this._desktopResizedListener);
      this._desktopResizedListener = null;
    }
  }
  get emailChangeEnabled() {
    return this._habboTalent?.getBoolean("talent.progress.emailchange.enabled") ?? false;
  }
};
