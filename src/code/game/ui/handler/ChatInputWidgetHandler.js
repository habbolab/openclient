var ChatInputWidgetHandler = class ChatInputWidgetHandler {
  static {
    __name(this, "ChatInputWidgetHandler");
  }
  static EXPRESSION_67_ENABLED_KEY = "avatar.expression.67.enabled";
  _previewerDisposed = false;
  _isMouseVisible = true;
  _container = null;
  _widget = null;
  get container() {
    return this._container;
  }
  set container(container) {
    this._container = container;
  }
  set widget(widget) {
    this._widget = widget;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.CHAT_INPUT_WIDGET;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
    this._widget = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetChatTypingMessage.TYPING_STATUS,
      RoomWidgetChatMessage.WIDGET_MESSAGE_CHAT,
      RoomWidgetChatSelectAvatarMessage.WIDGET_MESSAGE_SELECT_AVATAR,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    let container = this._container;
    if (container == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetChatTypingMessage.TYPING_STATUS: {
        if (!(roomWidgetMessage instanceof RoomWidgetChatTypingMessage)) return null;
        let typingMessage = roomWidgetMessage;
        container.roomSession?.sendChatTypingMessage(typingMessage.isTyping);
        return null;
      }
      case RoomWidgetChatMessage.WIDGET_MESSAGE_CHAT:
        return roomWidgetMessage instanceof RoomWidgetChatMessage
          ? this.processChatMessage(roomWidgetMessage, container)
          : null;
      case RoomWidgetChatSelectAvatarMessage.WIDGET_MESSAGE_SELECT_AVATAR: {
        if (!(roomWidgetMessage instanceof RoomWidgetChatSelectAvatarMessage)) return null;
        let selectAvatarMessage = roomWidgetMessage;
        container.roomEngine?.selectAvatar(selectAvatarMessage.roomId, selectAvatarMessage.objectId);
        let userDataByIndex =
          container.roomSession?.userDataManager.getUserDataByIndex(selectAvatarMessage.objectId) ?? null;
        if (userDataByIndex != null) {
          container.moderation?.userSelected(userDataByIndex.webID, selectAvatarMessage.userName);
        }
        return null;
      }
      default:
        return null;
    }
  }
  processChatMessage(chatMessage, container) {
    if (container.roomSession == null || chatMessage.text === "") return null;
    let text = chatMessage.text;
    let words = chatMessage.text.split(" ");
    let argument = words.length > 1 ? (words[1] ?? "") : "";
    if (words.length > 0) {
      let command = words[0]?.toLowerCase() ?? "";
      if (command.startsWith(":") && argument === "x") {
        let selectedAvatarId = container.roomEngine?.getSelectedAvatarId() ?? -1;
        if (selectedAvatarId > -1) {
          let userDataByIndex = container.roomSession.userDataManager.getUserDataByIndex(selectedAvatarId);
          if (userDataByIndex != null) {
            argument = userDataByIndex.name;
            text = chatMessage.text.replace(" x", ` ${userDataByIndex.name}`);
          }
        }
      }
      switch (command) {
        // patch 005-zoom-command
        case ":zoom": {
          let level = Number.parseInt(argument, 10);
          container.animateRoomCanvasScale?.(Math.pow(2, (Number.isNaN(level) ? 1 : level) - 1));
          container.getWidget?.(RoomWidgetEnum.ROOM_TOOLS)?._toolbarView?.updateZoomControls?.();
          return null;
        }
        // end patch 005-zoom-command
        case ":shake":
          RoomShakingEffect.init(250, 5e3);
          RoomShakingEffect.turnVisualizationOn();
          return null;
        case ":d":
        case ";d":
          if (container.sessionDataManager?.hasVip === true) {
            container.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.LAUGH.ordinal);
            container.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "laugh");
          }
          break;
        case "o/":
        case "_o/":
          container.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.WAVE.ordinal);
          return null;
        case ":kiss":
          if (container.sessionDataManager?.hasVip === true) {
            container.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.BLOW.ordinal);
            container.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "blow");
            return null;
          }
          break;
        case ":jump":
          if (container.sessionDataManager?.hasVip === true) {
            container.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.JUMP.ordinal);
            container.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "jump");
            return null;
          }
          break;
        case ":67":
          if (
            container.config?.getBoolean(ChatInputWidgetHandler.EXPRESSION_67_ENABLED_KEY) &&
            container.sessionDataManager?.hasVip === true
          ) {
            container.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.EXPRESSION_67.ordinal);
            container.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "67");
            return null;
          }
          break;
        case ":idle":
          container.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.IDLE.ordinal);
          container.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "idle");
          return null;
        case "_b":
          container.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.RESPECT.ordinal);
          container.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "respect");
          return null;
        case ":showstats":
          container.roomEngine?.setFpsCounterEnabled(true);
          return null;
        case ":ping":
          if (container.roomSession != null) {
            container.roomSessionManager?.events?.dispatchEvent?.(
              new RoomSessionChatEvent(
                RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
                container.roomSession,
                container.roomSession.ownUserRoomId,
                "",
                RoomSessionChatEvent.CHAT_TYPE_PING,
                SystemChatStyleEnum.GENERIC,
                null,
                container.habboTracking?.latencyPingMs ?? -1,
              ),
            );
          }
          return null;
        case ":fps": {
          let displayObjectContainer_ = container.roomEngine?.context?.displayObjectContainer_;
          if (displayObjectContainer_?.stage != null) {
            displayObjectContainer_.stage.setFrameRate(MathUtil.clamp(Number(argument) | 0, 5, 1e4));
          }
          return null;
        }
        case ":sign":
          container.roomSession.sendSignMessage(Number(argument));
          container.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "sign", "", Number(argument));
          return null;
        case ":drop":
        case ":dropitem":
          container.processWidgetMessage(
            new RoomWidgetRequestWidgetMessage(RoomWidgetUserActionMessage.DROP_CARRY_ITEM),
          );
          return null;
        case ":chooser":
          if (
            !(container.roomEngine?.activeRoomHasChooserDisabled ?? false) ||
            container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER
          ) {
            container.processWidgetMessage(
              new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER),
            );
          }
          return null;
        case ":furni":
          if (
            container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
            container.sessionDataManager?.isAmbassador === true
          ) {
            container.processWidgetMessage(
              new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER),
            );
          }
          return null;
        case ":pickall":
          container.sessionDataManager?.pickAllFurniture?.(container.roomSession.roomId);
          return null;
        case ":pickallbc":
          container.sessionDataManager?.pickAllBuilderFurniture?.(container.roomSession.roomId);
          return null;
        case ":resetscores":
          container.sessionDataManager?.resetScores?.(container.roomSession.roomId);
          return null;
        case ":ejectall":
          container.sessionDataManager?.ejectAllFurniture?.(container.roomSession.roomId, text);
          return null;
        case ":ejectpets":
          container.sessionDataManager?.ejectPets?.(container.roomSession.roomId);
          return null;
        case ":reload":
          if (container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER) {
            container.windowManager?.confirm(
              "${wiredmenu.settings.room_state.reload}",
              "${wiredmenu.settings.room_state.reload.warning}",
              0,
              this.onReloadConfirmed,
            );
          }
          return null;
        case ":rollback": {
          if (container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER) {
            let confirmWindow = container.windowManager?.confirm(
              "${wiredmenu.settings.room_state.roll_back}",
              "${wiredmenu.settings.room_state.roll_back.warning}",
              0,
              this.onRollbackConfirmed,
            );
            if (confirmWindow != null) {
              confirmWindow.titleBarColor = 13909337;
            }
          }
          return null;
        }
        case ":moonwalk":
        case ":habnam":
        case ":yyxxabxa":
        case ":mutepets":
        case ":mpgame":
          container.sessionDataManager?.sendSpecialCommandMessage?.(command === ":mpgame" ? text : command);
          return null;
        case ":news":
          if (container.config?.getBoolean("client.news.embed.enabled") === true) {
            HabboWebTools.openNews();
            return null;
          }
          break;
        case ":mail":
          if (container.config?.getBoolean("client.minimail.embed.enabled") === true) {
            HabboWebTools.openMinimail("#mail/inbox/");
            return null;
          }
          break;
        case ":crashme":
          false;
          break;
        case ":resethunt":
          false;
          break;
        case ":wiredreset":
          container.userDefinedRoomEvents?.resetCache();
          return null;
        case ":qss":
          break;
        case ":gd":
          break;
        case ":csmm":
          if (container.sessionDataManager?.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true) {
            container.gameManager?.forceFullStatusRequest();
            return null;
          }
          break;
        case ":tgl": {
          if (!false) break;
          HabboWebTools.showGame(argument);
          let timer = new Timer(15e3, 1);
          timer.addEventListener(TimerEvent.TIMER_COMPLETE, () => HabboWebTools.hideGame());
          timer.start();
          return null;
        }
        case ":li": {
          if (!false) break;
          let loremWords =
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. In nec quam est. Morbi fringilla suscipit auctor. Phasellus et sem non nulla fermentum lacinia. In malesuada adipiscing nibh at facilisis. In egestas eros in felis ultricies ac faucibus risus fermentum. Vivamus at erat justo. Proin congue, nisl ac tempor pulvinar, ante.".split(
              " ",
            );
          let wordCount = Math.min(Number(argument), loremWords.length);
          if (wordCount === 0) {
            wordCount = 10;
          }
          let startIndex = Math.floor(Math.random() * (loremWords.length - wordCount));
          container.roomSession.sendChatMessage(loremWords.slice(startIndex, startIndex + wordCount).join(" "));
          return null;
        }
        case ":kick":
          if (container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER) {
            let userDataByName = container.roomSession.userDataManager.getUserDataByName(argument);
            if (userDataByName != null) {
              container.roomSession.kickUser(userDataByName.webID);
            }
          }
          return null;
        case ":shutup":
        case ":mute":
          if (container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER) {
            let userDataByName = container.roomSession.userDataManager.getUserDataByName(argument);
            if (userDataByName != null) {
              container.roomSession.muteUser(userDataByName.webID, 2);
            }
          }
          return null;
        case ":ignore": {
          let ignoredUserData =
            argument.length > 0 ? container.roomSession.userDataManager.getUserDataByName(argument) : null;
          if (ignoredUserData != null) {
            container.sessionDataManager?.ignoreUser?.(ignoredUserData.webID);
          }
          return null;
        }
        case ":unignore": {
          let unignoredUserData =
            argument.length > 0 ? container.roomSession.userDataManager.getUserDataByName(argument) : null;
          if (unignoredUserData != null) {
            container.sessionDataManager?.unignoreUser?.(unignoredUserData.webID);
          }
          return null;
        }
        case ":floor":
        case ":bcfloor":
          if (container.roomSession.roomControllerLevel >= RoomControllerLevelEnum.GUILD_ADMIN) {
            container.windowManager?.displayFloorPlanEditor();
          }
          return null;
        case ":lang":
          container.localization?.activateLocalizationDefinition?.(argument);
          return null;
        case ":picnicshow":
          if (container.sessionDataManager?.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true) {
            let requestedName = chatMessage.text.slice(command.length).trim().toLowerCase();
            let previewTarget =
              requestedName === "staff" || requestedName === "stop"
                ? requestedName
                : requestedName === ""
                  ? sydneyStop
                  : allStops.find((stop) => stop.city.toLowerCase() === requestedName);
            if (previewTarget) {
              container.previewPicnicShow(previewTarget);
            }
          }
          return null;
        case ":uc":
          if (container.sessionDataManager?.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true) {
            if (argument === "hotel") {
              container.roomSession.sendPeerUsersClassificationMessage?.(words[2] ?? "");
            } else {
              container.roomSession.sendRoomUsersClassificationMessage?.(argument);
            }
          }
          return null;
        case ":visit":
          container.roomSession.sendVisitUserMessage(argument);
          return null;
        case ":roomid": {
          let targetRoomId = Number.parseInt(argument);
          if (targetRoomId !== container.roomSession.roomId) {
            container.roomSession.sendVisitFlatMessage(targetRoomId);
          }
          return null;
        }
        case ":link":
          container.roomEngine?.context?.createLinkEvent(argument);
          return null;
        case ":rewardtrack":
          break;
        case ":cam":
        case ":camera":
          if (container.sessionDataManager?.isPerkAllowed?.("CAMERA") === true) {
            let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
            habboToolbarEvent.iconName = HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_CHAT;
            container.toolbar?.events.dispatchEvent?.(habboToolbarEvent);
          }
          return null;
        case ":fs":
        case ":fullscreen":
          container.windowManager?.toggleFullScreen();
          return null;
        case ":ss":
        case ":screenshot": {
          let roomName = container.navigator?.enteredGuestRoomData?.roomName ?? null;
          let options = words.slice(1).map((option) => option.toLowerCase());
          let includeBackground = options.includes("bg") || options.includes("background");
          container.roomEngine?.saveRoomScreenshot(
            container.roomSession.roomId,
            container.getFirstCanvasId(),
            roomName,
            {
              bgColor: includeBackground ? (4278190080 | container.roomBackgroundFill) >>> 0 : 0,
              overlayColor: container.roomOverlayColor,
              captureFullCanvas: options.includes("view"),
              layer: options.find((option) => option === "me" || option === "avatars" || option === "noavatars"),
              screenshotOwnUserId: container.roomSession.ownUserRoomId,
              excludeOwnUser: options.includes("nome"),
              noShadows: options.includes("noshadows"),
              crop: options.includes("crop"),
            },
          );
          return null;
        }
        case ":iddqd":
        case ":flip":
          if (container.roomEngine != null) {
            container.roomEngine.events.dispatchEvent(
              new RoomEngineZoomEvent(container.roomEngine.activeRoomId, -1, true),
            );
          }
          return null;
        case ":hidemouse":
          if (this._isMouseVisible) {
            Mouse.hide();
            container.roomEngine?.setTileCursorState(container.roomEngine.activeRoomId, 0);
          } else {
            Mouse.show();
            container.roomEngine?.setTileCursorState(container.roomEngine.activeRoomId, 1);
          }
          if (container.roomEngine != null) {
            container.roomEngine.toggleTileCursorVisibility(container.roomEngine.activeRoomId, !this._isMouseVisible);
          }
          this._isMouseVisible = !this._isMouseVisible;
          return null;
        case ":wf":
        case ":wired":
          container.roomEngine?.context?.createLinkEvent("wiredmenu/open");
          return null;
        case ":var":
        case ":variables":
          container.roomEngine?.context?.createLinkEvent("wiredmenu/open/variable_overview");
          return null;
        case ":inspect":
        case ":inspection":
          container.roomEngine?.context?.createLinkEvent("wiredmenu/open/inspection");
          return null;
        case ":playtest":
          container.userDefinedRoomEvents?.switchPlayTestMode();
          return null;
        case ":wireddonate":
          break;
        case ":donate":
          container.roomEngine?.context?.createLinkEvent("selfdonation/open");
          return null;
      }
    }
    let styleId = chatMessage.styleId;
    switch (
      (container.freeFlowChat != null &&
        (container.freeFlowChat.preferedChatStyle !== chatMessage.styleId &&
          chatMessage.styleId !== -1 &&
          (container.freeFlowChat.preferedChatStyle = chatMessage.styleId),
        (styleId = container.freeFlowChat.preferedChatStyle)),
      chatMessage.chatType)
    ) {
      case RoomWidgetChatMessage.CHAT_TYPE_SPEAK:
        container.roomSession.sendChatMessage(text, styleId);
        break;
      case RoomWidgetChatMessage.CHAT_TYPE_SHOUT:
        container.roomSession.sendShoutMessage(text, styleId);
        break;
      case RoomWidgetChatMessage.CHAT_TYPE_WHISPER:
        container.roomSession.sendWhisperMessage(chatMessage.recipientName, text, styleId);
        break;
    }
    container.habboTracking?.trackEventLogOncePerSession("Tutorial", "interaction", "avatar.chat");
    return null;
  }
  getProcessedEvents() {
    return [
      RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT,
      HideRoomWidgetEvent.HIDE_ROOM_WIDGET,
      FriendBarResizeEvent.FRIENDBAR_RESIZE_EVENT,
      SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED,
    ];
  }
  update() {}
  processEvent(event) {
    let container = this._container;
    if (container?.events == null) return;
    let widgetEvent = null;
    switch (event.type) {
      case RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT: {
        let floodControlEvent = event;
        widgetEvent = new RoomWidgetFloodControlEvent(Number.parseInt(floodControlEvent.text));
        break;
      }
      case HideRoomWidgetEvent.HIDE_ROOM_WIDGET:
        this.handleHideWidgetEvent(event);
        return;
      case FriendBarResizeEvent.FRIENDBAR_RESIZE_EVENT:
        this._widget?.checkChatInputPosition();
        return;
      case SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED:
        this._widget?.refreshChatStyles();
        return;
    }
    if (widgetEvent != null) {
      container.events.dispatchEvent?.(widgetEvent);
    }
  }
  onRollbackConfirmed = __name((confirmWindow, windowEvent) => {
    if (windowEvent.type === "WE_OK") {
      this._container?.connection?.send(new WiredUpdateRoomComposer(true));
    }
    confirmWindow.dispose();
  }, "onRollbackConfirmed");
  onReloadConfirmed = __name((confirmWindow, windowEvent) => {
    if (windowEvent.type === "WE_OK") {
      this._container?.connection?.send(new WiredUpdateRoomComposer(false));
    }
    confirmWindow.dispose();
  }, "onReloadConfirmed");
  handleHideWidgetEvent(hideRoomWidgetEvent) {
    if (hideRoomWidgetEvent.widgetType === this.type) {
      this._widget?.hide();
    }
  }
};
