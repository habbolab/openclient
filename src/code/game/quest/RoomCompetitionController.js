var RoomCompetitionController = class RoomCompetitionController {
  constructor(questEngine) {
    this._questEngine = questEngine;
    this._hideTimer.addEventListener(TimerEvent.TIMER, this.onHideTimer);
  }
  static {
    __name(this, "RoomCompetitionController");
  }
  static INDENT_LEFT = 270;
  static INDENT_RIGHT = 200;
  static INDENT_TOP = 4;
  _window = null;
  _goalCode = "";
  _competitionGoalId = 0;
  _remainingVotes = 0;
  _submit = false;
  _dontShowAgain = false;
  _hideTimer = new Timer(3e3, 1);
  _result = 0;
  _pendingFurniImageWindows = new HabboMap();
  dispose() {
    this._questEngine = null;
    this._window?.dispose();
    this._window = null;
    this._hideTimer.removeEventListener(TimerEvent.TIMER, this.onHideTimer);
    this._hideTimer.reset();
    this._pendingFurniImageWindows.dispose();
    this._pendingFurniImageWindows = null;
  }
  get disposed() {
    return this._window == null;
  }
  onCompetitionVotingInfo(competitionVotingInfoMessageEvent) {
    let parser = competitionVotingInfoMessageEvent.getParser();
    this._remainingVotes = parser.votesRemaining;
    let isVotingAllowedForUser = parser.isVotingAllowedForUser;
    let resultCode = parser.resultCode;
    this.refreshContent(parser.goalId, false, parser.goalCode, `${resultCode}`);
    this.setInfoRegionProc(
      resultCode === CompetitionVotingResultCode.REQUIRED_PERK_MISSING ? this.onTalents : this.onAlertIgnored,
    );
    if (this.getActionButton != null) {
      this.getActionButton.procedure = this.onVote;
      this.getActionButton.visible = this._remainingVotes > 0 && isVotingAllowedForUser;
    }
    if (this.getButtonInfoText != null) {
      this.getButtonInfoText.visible = isVotingAllowedForUser;
    }
  }
  onCompetitionEntrySubmitResult(competitionEntrySubmitResultMessageEvent) {
    let t = ClassUtils.getParserAs(competitionEntrySubmitResultMessageEvent, CompetitionEntrySubmitResultMessageParser);
    if (t != null && t.result !== CompetitionEntrySubmitResultMessageParser.ROOM_TOO_OLD) {
      this.refreshContent(t.goalId, true, t.goalCode, `${t.result}`);
      this._result = t.result;
      if (this._result === CompetitionEntrySubmitResultMessageParser.ASK_FOR_CONFIRM) {
        this.setInfoRegionProc(null);
        if (this.getActionButton) {
          this.getActionButton.procedure = this.onConfirm;
        }
      } else {
        if (this._result === CompetitionEntrySubmitResultMessageParser.ASK_FOR_ACCEPT_RULES) {
          this.setInfoRegionProc(this.onGoToHotelView);
          if (this.getActionButton) {
            this.getActionButton.procedure = this.onAccept;
          }
        } else {
          if (this._result === CompetitionEntrySubmitResultMessageParser.ASK_FOR_SUBMIT) {
            this.setInfoRegionProc(this.onGoToHotelView);
            if (this.getActionButton) {
              this.getActionButton.procedure = this.onSubmit;
            }
          } else {
            if (this._result === CompetitionEntrySubmitResultMessageParser.PREREQUISITES_NOT_MET) {
              this.setInfoRegionProc(this.onCatalogLink);
              if (this.getActionButton) {
                this.getActionButton.visible = false;
              }
              this.refreshRequiredFurnis(competitionEntrySubmitResultMessageEvent);
              if (this.getRequiredFurnisWindow) {
                this.getRequiredFurnisWindow.visible = true;
              }
            } else {
              if (this._result === CompetitionEntrySubmitResultMessageParser.SUBMITTED) {
                this.setInfoRegionProc(this.onGoToHotelView);
                if (this.getActionButton) {
                  this.getActionButton.procedure = this.onClose;
                }
              } else {
                if (this._result === CompetitionEntrySubmitResultMessageParser.ROOM_DOOR_NOT_OPEN) {
                  this.setInfoRegionProc(null);
                  if (this.getActionButton != null) {
                    this.getActionButton.procedure = null;
                    this.getActionButton.visible = false;
                  }
                } else {
                  if (this._result === CompetitionEntrySubmitResultMessageParser.ROOM_TOO_OLD) {
                    this.setInfoRegionProc(null);
                    if (this.getActionButton != null) {
                      this.getActionButton.procedure = this.onOpenNavigator;
                      this.getActionButton.visible = true;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  refreshContent(competitionGoalId, submit, goalCode, a) {
    this._competitionGoalId = competitionGoalId;
    this._goalCode = goalCode;
    this._submit = submit;
    this.prepare();
    this.setTexts(submit ? "submit" : "vote", a);
    if (this.getActionButton != null) {
      this.getActionButton.visible = true;
    }
    this.setPromoImage();
    this.showAndPositionWindow();
    if (this.getRequiredFurnisWindow != null) {
      this.getRequiredFurnisWindow.visible = false;
    }
    if (this._window?.findChildByName("dont_show_again_container")) {
      this._window.findChildByName("dont_show_again_container").visible = false;
    }
    if (this._window?.findChildByName("normal_container")) {
      this._window.findChildByName("normal_container").visible = true;
    }
  }
  imageReady(e, bitmapData) {
    let value = this._pendingFurniImageWindows.getValue(e);
    if (value != null) {
      this.setRequiredFurniImage(value, bitmapData);
      this._pendingFurniImageWindows.remove(e);
    }
  }
  imageFailed(e) {}
  onRoomExit() {
    this.close();
  }
  onRoomEnter(roomEntryInfoMessageEvent) {
    this.close();
    let t = ClassUtils.getParserAs(roomEntryInfoMessageEvent, RoomEntryInfoMessageParser);
    if (t == null) return;
    let r =
      this._questEngine?.getInteger("new.identity", 0) === 0 || !this._questEngine?.getBoolean("new.identity.hide.ui");
    if (!this._dontShowAgain && r) {
      this._submit = t.owner;
      this._questEngine?.send(new RoomCompetitionInitMessageComposer());
    }
  }
  sendRoomCompetitionInit() {
    this._questEngine?.send(new RoomCompetitionInitMessageComposer());
  }
  onContextChanged() {
    if (this._window?.visible && this._submit) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_ACCEPTED,
        ),
      );
    }
  }
  set dontShowAgain(dontShowAgain) {
    this._dontShowAgain = dontShowAgain;
  }
  setText(windowModel, t, r) {
    if (windowModel == null || this._questEngine == null) return;
    let a = `${t}.${r}`;
    let s = this._questEngine.localization.getLocalization(a, "");
    if (s === "") {
      a = t;
      s = this._questEngine.localization.getLocalization(a, "");
    }
    if (s === "") {
      windowModel.visible = false;
      return;
    }
    windowModel.visible = true;
    this._questEngine.localization.registerParameter(a, "competition_name", this.getCompetitionName());
    this._questEngine.localization.registerParameter(a, "votes", `${this._remainingVotes}`);
    windowModel.caption = `\${${a}}`;
  }
  setInfoRegionProc(callback) {
    if (this.getInfoRegion != null) {
      this.getInfoRegion.procedure = callback;
      this.getInfoRegion.setParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR, callback != null);
    }
  }
  setPromoImage() {
    if (this.voteImage) {
      this.voteImage.visible = !this._submit;
    }
    if (this.submitImage) {
      this.submitImage.visible = this._submit;
    }
  }
  showAndPositionWindow() {
    if (this._window == null) return;
    this._window.visible = true;
    let rectangle = this._window.desktop.rectangle;
    this._window.x = RoomCompetitionController.INDENT_LEFT;
    this._window.y = RoomCompetitionController.INDENT_TOP;
    this._window.width =
      rectangle.width - RoomCompetitionController.INDENT_LEFT - RoomCompetitionController.INDENT_RIGHT;
    this._window.activate();
  }
  refreshRequiredFurnis(competitionEntrySubmitResultMessageEvent) {
    let t = ClassUtils.getParserAs(competitionEntrySubmitResultMessageEvent, CompetitionEntrySubmitResultMessageParser);
    if (t == null) return;
    let requiredFurnis = t.requiredFurnis ?? [];
    for (let i = 0; i < requiredFurnis.length; i++) {
      let s = requiredFurnis[i];
      let o = s.split("*");
      let d = o[0];
      let c = o.length > 1 ? o[1] : "";
      let requiredFurniWindow = this.getRequiredFurniWindow(i + 1);
      if (requiredFurniWindow == null) continue;
      requiredFurniWindow.visible = true;
      if (requiredFurniWindow.findChildByName("tick_icon")) {
        requiredFurniWindow.findChildByName("tick_icon").visible = !t.isMissing(s);
      }
      let genericRoomObjectImage =
        this._questEngine?.roomEngine?.getGenericRoomObjectImage(d, c, new Vector3d(180, 0, 0), 1, this) ?? null;
      if ((genericRoomObjectImage?.id ?? 0) !== 0) {
        this._pendingFurniImageWindows.add(genericRoomObjectImage.id, i);
      }
      this.setRequiredFurniImage(i, genericRoomObjectImage?.data ?? null);
    }
  }
  setRequiredFurniImage(e, bitmapData) {
    let requiredFurniWindow = this.getRequiredFurniWindow(e + 1);
    let childByName = requiredFurniWindow?.findChildByName("furni_icon");
    if (requiredFurniWindow == null || childByName == null) return;
    let bitmapData2 = new BitmapData(childByName.width, childByName.height, true, 0);
    if (bitmapData != null) {
      bitmapData2.copyPixels(
        bitmapData,
        bitmapData.rect,
        new FlashPoint((bitmapData2.width - bitmapData.width) / 2, (bitmapData2.height - bitmapData.height) / 2),
      );
    }
    childByName.bitmap = bitmapData2;
  }
  getCompetitionName() {
    let e = `roomcompetition.${this._goalCode}.name`;
    return this._questEngine?.localization.getLocalization(e, e) ?? e;
  }
  setTexts(e, t) {
    this.setText(this.captionText, `roomcompetition.caption.${e}`, t);
    this.setText(this.infoText, `roomcompetition.info.${e}`, t);
    this.setText(this.getActionButton, `roomcompetition.button.${e}`, t);
    this.setText(this.getButtonInfoText, `roomcompetition.buttoninfo.${e}`, t);
    this.onResize();
  }
  onResize() {
    if (this.getInfoRegion != null && this.captionText != null) {
      this.getInfoRegion.y = this.captionText.y + this.captionText.textHeight + 5;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
    this._goalCode = "";
  }
  prepare() {
    let questEngine = this._questEngine;
    if (this._window != null || questEngine == null) return;
    let t = 1;
    this._window = questEngine.getXmlWindow("RoomCompetition", t);
    if (this._window?.findChildByName("close_region")) {
      this._window.findChildByName("close_region").procedure = this.onClose;
    }
    questEngine.windowManager
      .getWindowContext(t)
      ?.getDesktopWindow()
      ?.addEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
    if (this._window?.findChildByName("dont_show_again_region")) {
      this._window.findChildByName("dont_show_again_region").procedure = this.onDontShowAgain;
    }
  }
  onCatalogLink = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.catalog?.openCatalogPage(
        this._questEngine.getProperty(`competition.${this._goalCode}.catalogPage`),
      );
    }
  }, "onCatalogLink");
  onOpenNavigator = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.navigator?.legacyNavigator?.openNavigator();
    }
  }, "onOpenNavigator");
  onGoToHotelView = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._questEngine?.toolbar?.events != null) {
      let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
      habboToolbarEvent.iconId = HabboToolbarIconEnum.RECEPTION;
      this._questEngine.toolbar.events.dispatchEvent?.(habboToolbarEvent);
    }
  }, "onGoToHotelView");
  onAlertIgnored = __name((e) => {}, "onAlertIgnored");
  onTalents = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK && this._questEngine != null) {
      this._questEngine.tracking?.trackTalentTrackOpen(
        this._questEngine.sessionDataManager.currentTalentTrack,
        "roomcompetition",
      );
      this._questEngine.send(
        new GetTalentTrackMessageComposer(this._questEngine.sessionDataManager.currentTalentTrack),
      );
    }
  }, "onTalents");
  onAccept = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_SUBMITTED,
        ),
      );
    }
  }, "onAccept");
  onSubmit = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_CONFIRMED,
        ),
      );
    }
  }, "onSubmit");
  onConfirm = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_COMMIT,
        ),
      );
    }
  }, "onConfirm");
  onVote = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(new VoteForRoomMessageComposer(this._goalCode));
    }
  }, "onVote");
  onClose = __name((e) => {
    if (e.type !== WindowMouseEvent.CLICK || this._window == null || this._questEngine == null) return;
    if (this._submit && this._result === CompetitionEntrySubmitResultMessageParser.SUBMITTED) {
      this.close();
      return;
    }
    let t = `roomcompetition.dontshowagain.info.${this._submit ? "submit" : "vote"}`;
    if (this._window.findChildByName("dont_show_info_txt")) {
      this._window.findChildByName("dont_show_info_txt").caption = this._questEngine.localization.getLocalization(t, t);
    }
    if (this._window.findChildByName("dont_show_again_container")) {
      this._window.findChildByName("dont_show_again_container").visible = true;
    }
    if (this._window.findChildByName("normal_container")) {
      this._window.findChildByName("normal_container").visible = false;
    }
    this._hideTimer.reset();
    this._hideTimer.start();
  }, "onClose");
  onDontShowAgain = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this._dontShowAgain = true;
      this.close();
    }
  }, "onDontShowAgain");
  onDesktopResized = __name(() => {
    if (this._window?.visible) {
      this.onResize();
    }
  }, "onDesktopResized");
  onHideTimer = __name(() => {
    this.close();
  }, "onHideTimer");
  get getInfoRegion() {
    return this._window?.findChildByName("info_region") ?? null;
  }
  get infoText() {
    return this._window?.findChildByName("info_txt") ?? null;
  }
  get getButtonInfoText() {
    return this._window?.findChildByName("button_info_txt") ?? null;
  }
  get getActionButton() {
    return this._window?.findChildByName("action_button") ?? null;
  }
  get captionText() {
    return this._window?.findChildByName("caption_txt");
  }
  get getRequiredFurnisWindow() {
    return this._window?.findChildByName("required_furnis_itemgrid") ?? null;
  }
  get voteImage() {
    return this._window?.findChildByName("vote_image") ?? null;
  }
  get submitImage() {
    return this._window?.findChildByName("submit_image") ?? null;
  }
  getRequiredFurniWindow(e) {
    let childByName = this._window?.findChildByName("required_furnis_itemgrid");
    let r = childByName?.getGridItemAt(0);
    if (childByName == null || r == null) return null;
    if (childByName.numGridItems < e)
      for (let i = 0; i < e - childByName.numGridItems; i++) childByName.addGridItem(r.clone());
    return childByName.getGridItemAt(e - 1);
  }
};
