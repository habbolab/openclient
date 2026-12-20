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
    let parser = ClassUtils.getParserAs(
      competitionEntrySubmitResultMessageEvent,
      CompetitionEntrySubmitResultMessageParser,
    );
    if (parser != null && parser.result !== CompetitionEntrySubmitResultMessageParser.ROOM_TOO_OLD) {
      this.refreshContent(parser.goalId, true, parser.goalCode, `${parser.result}`);
      this._result = parser.result;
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
  refreshContent(competitionGoalId, submit, goalCode, resultCode) {
    this._competitionGoalId = competitionGoalId;
    this._goalCode = goalCode;
    this._submit = submit;
    this.prepare();
    this.setTexts(submit ? "submit" : "vote", resultCode);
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
  imageReady(requestId, bitmapData) {
    let value = this._pendingFurniImageWindows.getValue(requestId);
    if (value != null) {
      this.setRequiredFurniImage(value, bitmapData);
      this._pendingFurniImageWindows.remove(requestId);
    }
  }
  imageFailed(requestId) {}
  onRoomExit() {
    this.close();
  }
  onRoomEnter(roomEntryInfoMessageEvent) {
    this.close();
    let parser = ClassUtils.getParserAs(roomEntryInfoMessageEvent, RoomEntryInfoMessageParser);
    if (parser == null) return;
    let canShow =
      this._questEngine?.getInteger("new.identity", 0) === 0 || !this._questEngine?.getBoolean("new.identity.hide.ui");
    if (!this._dontShowAgain && canShow) {
      this._submit = parser.owner;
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
  setText(windowModel, keyPrefix, resultCode) {
    if (windowModel == null || this._questEngine == null) return;
    let key = `${keyPrefix}.${resultCode}`;
    let text = this._questEngine.localization.getLocalization(key, "");
    if (text === "") {
      key = keyPrefix;
      text = this._questEngine.localization.getLocalization(key, "");
    }
    if (text === "") {
      windowModel.visible = false;
      return;
    }
    windowModel.visible = true;
    this._questEngine.localization.registerParameter(key, "competition_name", this.getCompetitionName());
    this._questEngine.localization.registerParameter(key, "votes", `${this._remainingVotes}`);
    windowModel.caption = `\${${key}}`;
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
    let parser = ClassUtils.getParserAs(
      competitionEntrySubmitResultMessageEvent,
      CompetitionEntrySubmitResultMessageParser,
    );
    if (parser == null) return;
    let requiredFurnis = parser.requiredFurnis ?? [];
    for (let i = 0; i < requiredFurnis.length; i++) {
      let requiredFurni = requiredFurnis[i];
      let parts = requiredFurni.split("*");
      let furniType = parts[0];
      let furniParam = parts.length > 1 ? parts[1] : "";
      let requiredFurniWindow = this.getRequiredFurniWindow(i + 1);
      if (requiredFurniWindow == null) continue;
      requiredFurniWindow.visible = true;
      if (requiredFurniWindow.findChildByName("tick_icon")) {
        requiredFurniWindow.findChildByName("tick_icon").visible = !parser.isMissing(requiredFurni);
      }
      let genericRoomObjectImage =
        this._questEngine?.roomEngine?.getGenericRoomObjectImage(
          furniType,
          furniParam,
          new Vector3d(180, 0, 0),
          1,
          this,
        ) ?? null;
      if ((genericRoomObjectImage?.id ?? 0) !== 0) {
        this._pendingFurniImageWindows.add(genericRoomObjectImage.id, i);
      }
      this.setRequiredFurniImage(i, genericRoomObjectImage?.data ?? null);
    }
  }
  setRequiredFurniImage(index, bitmapData) {
    let requiredFurniWindow = this.getRequiredFurniWindow(index + 1);
    let furniIcon = requiredFurniWindow?.findChildByName("furni_icon");
    if (requiredFurniWindow == null || furniIcon == null) return;
    let bitmapData2 = new BitmapData(furniIcon.width, furniIcon.height, true, 0);
    if (bitmapData != null) {
      bitmapData2.copyPixels(
        bitmapData,
        bitmapData.rect,
        new FlashPoint((bitmapData2.width - bitmapData.width) / 2, (bitmapData2.height - bitmapData.height) / 2),
      );
    }
    furniIcon.bitmap = bitmapData2;
  }
  getCompetitionName() {
    let key = `roomcompetition.${this._goalCode}.name`;
    return this._questEngine?.localization.getLocalization(key, key) ?? key;
  }
  setTexts(mode, resultCode) {
    this.setText(this.captionText, `roomcompetition.caption.${mode}`, resultCode);
    this.setText(this.infoText, `roomcompetition.info.${mode}`, resultCode);
    this.setText(this.getActionButton, `roomcompetition.button.${mode}`, resultCode);
    this.setText(this.getButtonInfoText, `roomcompetition.buttoninfo.${mode}`, resultCode);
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
    let contextId = 1;
    this._window = questEngine.getXmlWindow("RoomCompetition", contextId);
    if (this._window?.findChildByName("close_region")) {
      this._window.findChildByName("close_region").procedure = this.onClose;
    }
    questEngine.windowManager
      .getWindowContext(contextId)
      ?.getDesktopWindow()
      ?.addEventListener?.(WindowEvent.WINDOW_EVENT_RESIZED, this.onDesktopResized);
    if (this._window?.findChildByName("dont_show_again_region")) {
      this._window.findChildByName("dont_show_again_region").procedure = this.onDontShowAgain;
    }
  }
  onCatalogLink = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._questEngine?.catalog?.openCatalogPage(
        this._questEngine.getProperty(`competition.${this._goalCode}.catalogPage`),
      );
    }
  }, "onCatalogLink");
  onOpenNavigator = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._questEngine?.navigator?.legacyNavigator?.openNavigator();
    }
  }, "onOpenNavigator");
  onGoToHotelView = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._questEngine?.toolbar?.events != null) {
      let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
      habboToolbarEvent.iconId = HabboToolbarIconEnum.RECEPTION;
      this._questEngine.toolbar.events.dispatchEvent?.(habboToolbarEvent);
    }
  }, "onGoToHotelView");
  onAlertIgnored = __name((event) => {}, "onAlertIgnored");
  onTalents = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK && this._questEngine != null) {
      this._questEngine.tracking?.trackTalentTrackOpen(
        this._questEngine.sessionDataManager.currentTalentTrack,
        "roomcompetition",
      );
      this._questEngine.send(
        new GetTalentTrackMessageComposer(this._questEngine.sessionDataManager.currentTalentTrack),
      );
    }
  }, "onTalents");
  onAccept = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_SUBMITTED,
        ),
      );
    }
  }, "onAccept");
  onSubmit = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_NOT_CONFIRMED,
        ),
      );
    }
  }, "onSubmit");
  onConfirm = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(
        new SubmitRoomToCompetitionMessageComposer(
          this._goalCode,
          SubmitRoomToCompetitionMessageComposer.CONFIRM_LEVEL_COMMIT,
        ),
      );
    }
  }, "onConfirm");
  onVote = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this._questEngine?.send(new VoteForRoomMessageComposer(this._goalCode));
    }
  }, "onVote");
  onClose = __name((event) => {
    if (event.type !== WindowMouseEvent.CLICK || this._window == null || this._questEngine == null) return;
    if (this._submit && this._result === CompetitionEntrySubmitResultMessageParser.SUBMITTED) {
      this.close();
      return;
    }
    let key = `roomcompetition.dontshowagain.info.${this._submit ? "submit" : "vote"}`;
    if (this._window.findChildByName("dont_show_info_txt")) {
      this._window.findChildByName("dont_show_info_txt").caption = this._questEngine.localization.getLocalization(
        key,
        key,
      );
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
  onDontShowAgain = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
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
  getRequiredFurniWindow(windowNumber) {
    let requiredFurnisItemgrid = this._window?.findChildByName("required_furnis_itemgrid");
    let templateItem = requiredFurnisItemgrid?.getGridItemAt(0);
    if (requiredFurnisItemgrid == null || templateItem == null) return null;
    if (requiredFurnisItemgrid.numGridItems < windowNumber)
      for (let i = 0; i < windowNumber - requiredFurnisItemgrid.numGridItems; i++)
        requiredFurnisItemgrid.addGridItem(templateItem.clone());
    return requiredFurnisItemgrid.getGridItemAt(windowNumber - 1);
  }
};
