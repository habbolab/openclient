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
        let r = roomWidgetMessage;
        container.roomSession?.sendChatTypingMessage(r.isTyping);
        return null;
      }
      case RoomWidgetChatMessage.WIDGET_MESSAGE_CHAT:
        return roomWidgetMessage instanceof RoomWidgetChatMessage
          ? this.processChatMessage(roomWidgetMessage, container)
          : null;
      case RoomWidgetChatSelectAvatarMessage.WIDGET_MESSAGE_SELECT_AVATAR: {
        if (!(roomWidgetMessage instanceof RoomWidgetChatSelectAvatarMessage)) return null;
        let r = roomWidgetMessage;
        container.roomEngine?.selectAvatar(r.roomId, r.objectId);
        let userDataByIndex = container.roomSession?.userDataManager.getUserDataByIndex(r.objectId) ?? null;
        if (userDataByIndex != null) {
          container.moderation?.userSelected(userDataByIndex.webID, r.userName);
        }
        return null;
      }
      default:
        return null;
    }
  }
  processChatMessage(e, t) {
    if (t.roomSession == null || e.text === "") return null;
    let r = e.text;
    let a = e.text.split(" ");
    let s = a.length > 1 ? (a[1] ?? "") : "";
    if (a.length > 0) {
      let d = a[0]?.toLowerCase() ?? "";
      if (d.startsWith(":") && s === "x") {
        let selectedAvatarId = t.roomEngine?.getSelectedAvatarId() ?? -1;
        if (selectedAvatarId > -1) {
          let userDataByIndex = t.roomSession.userDataManager.getUserDataByIndex(selectedAvatarId);
          if (userDataByIndex != null) {
            s = userDataByIndex.name;
            r = e.text.replace(" x", ` ${userDataByIndex.name}`);
          }
        }
      }
      switch (d) {
        // patch 005-zoom-command
        case ":zoom": {
          let level = Number.parseInt(s, 10);
          t.animateRoomCanvasScale?.(Math.pow(2, (Number.isNaN(level) ? 1 : level) - 1));
          t.getWidget?.(RoomWidgetEnum.ROOM_TOOLS)?._toolbarView?.updateZoomControls?.();
          return null;
        }
        // end patch 005-zoom-command
        case ":shake":
          RoomShakingEffect.init(250, 5e3);
          RoomShakingEffect.turnVisualizationOn();
          return null;
        case ":d":
        case ";d":
          if (t.sessionDataManager?.hasVip === true) {
            t.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.LAUGH.ordinal);
            t.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "laugh");
          }
          break;
        case "o/":
        case "_o/":
          t.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.WAVE.ordinal);
          return null;
        case ":kiss":
          if (t.sessionDataManager?.hasVip === true) {
            t.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.BLOW.ordinal);
            t.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "blow");
            return null;
          }
          break;
        case ":jump":
          if (t.sessionDataManager?.hasVip === true) {
            t.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.JUMP.ordinal);
            t.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "jump");
            return null;
          }
          break;
        case ":67":
          if (
            t.config?.getBoolean(ChatInputWidgetHandler.EXPRESSION_67_ENABLED_KEY) &&
            t.sessionDataManager?.hasVip === true
          ) {
            t.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.EXPRESSION_67.ordinal);
            t.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "67");
            return null;
          }
          break;
        case ":idle":
          t.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.IDLE.ordinal);
          t.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "idle");
          return null;
        case "_b":
          t.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.RESPECT.ordinal);
          t.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "respect");
          return null;
        case ":showstats":
          t.roomEngine?.setFpsCounterEnabled(true);
          return null;
        case ":ping":
          if (t.roomSession != null) {
            t.roomSessionManager?.events?.dispatchEvent?.(
              new RoomSessionChatEvent(
                RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
                t.roomSession,
                t.roomSession.ownUserRoomId,
                "",
                RoomSessionChatEvent.CHAT_TYPE_PING,
                SystemChatStyleEnum.GENERIC,
                null,
                t.habboTracking?.latencyPingMs ?? -1,
              ),
            );
          }
          return null;
        case ":fps": {
          let displayObjectContainer_ = t.roomEngine?.context?.displayObjectContainer_;
          if (displayObjectContainer_?.stage != null) {
            displayObjectContainer_.stage.setFrameRate(MathUtil.clamp(Number(s) | 0, 5, 1e4));
          }
          return null;
        }
        case ":sign":
          t.roomSession.sendSignMessage(Number(s));
          t.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "sign", "", Number(s));
          return null;
        case ":drop":
        case ":dropitem":
          t.processWidgetMessage(new RoomWidgetRequestWidgetMessage(RoomWidgetUserActionMessage.DROP_CARRY_ITEM));
          return null;
        case ":chooser":
          if (
            !(t.roomEngine?.activeRoomHasChooserDisabled ?? false) ||
            t.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER
          ) {
            t.processWidgetMessage(
              new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER),
            );
          }
          return null;
        case ":furni":
          if (
            t.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
            t.sessionDataManager?.isAmbassador === true
          ) {
            t.processWidgetMessage(
              new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER),
            );
          }
          return null;
        case ":pickall":
          t.sessionDataManager?.pickAllFurniture?.(t.roomSession.roomId);
          return null;
        case ":pickallbc":
          t.sessionDataManager?.pickAllBuilderFurniture?.(t.roomSession.roomId);
          return null;
        case ":resetscores":
          t.sessionDataManager?.resetScores?.(t.roomSession.roomId);
          return null;
        case ":ejectall":
          t.sessionDataManager?.ejectAllFurniture?.(t.roomSession.roomId, r);
          return null;
        case ":ejectpets":
          t.sessionDataManager?.ejectPets?.(t.roomSession.roomId);
          return null;
        case ":reload":
          if (t.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER) {
            t.windowManager?.confirm(
              "${wiredmenu.settings.room_state.reload}",
              "${wiredmenu.settings.room_state.reload.warning}",
              0,
              this.onReloadConfirmed,
            );
          }
          return null;
        case ":rollback": {
          if (t.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER) {
            let c = t.windowManager?.confirm(
              "${wiredmenu.settings.room_state.roll_back}",
              "${wiredmenu.settings.room_state.roll_back.warning}",
              0,
              this.onRollbackConfirmed,
            );
            if (c != null) {
              c.titleBarColor = 13909337;
            }
          }
          return null;
        }
        case ":moonwalk":
        case ":habnam":
        case ":yyxxabxa":
        case ":mutepets":
        case ":mpgame":
          t.sessionDataManager?.sendSpecialCommandMessage?.(d === ":mpgame" ? r : d);
          return null;
        case ":news":
          if (t.config?.getBoolean("client.news.embed.enabled") === true) {
            HabboWebTools.openNews();
            return null;
          }
          break;
        case ":mail":
          if (t.config?.getBoolean("client.minimail.embed.enabled") === true) {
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
          t.userDefinedRoomEvents?.resetCache();
          return null;
        case ":qss":
          break;
        case ":gd":
          break;
        case ":csmm":
          if (t.sessionDataManager?.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true) {
            t.gameManager?.forceFullStatusRequest();
            return null;
          }
          break;
        case ":tgl": {
          if (!false) break;
          HabboWebTools.showGame(s);
          let timer = new Timer(15e3, 1);
          timer.addEventListener(TimerEvent.TIMER_COMPLETE, () => HabboWebTools.hideGame());
          timer.start();
          return null;
        }
        case ":li": {
          if (!false) break;
          let c =
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. In nec quam est. Morbi fringilla suscipit auctor. Phasellus et sem non nulla fermentum lacinia. In malesuada adipiscing nibh at facilisis. In egestas eros in felis ultricies ac faucibus risus fermentum. Vivamus at erat justo. Proin congue, nisl ac tempor pulvinar, ante.".split(
              " ",
            );
          let f = Math.min(Number(s), c.length);
          if (f === 0) {
            f = 10;
          }
          let l = Math.floor(Math.random() * (c.length - f));
          t.roomSession.sendChatMessage(c.slice(l, l + f).join(" "));
          return null;
        }
        case ":kick":
          if (t.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER) {
            let userDataByName = t.roomSession.userDataManager.getUserDataByName(s);
            if (userDataByName != null) {
              t.roomSession.kickUser(userDataByName.webID);
            }
          }
          return null;
        case ":shutup":
        case ":mute":
          if (t.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER) {
            let userDataByName = t.roomSession.userDataManager.getUserDataByName(s);
            if (userDataByName != null) {
              t.roomSession.muteUser(userDataByName.webID, 2);
            }
          }
          return null;
        case ":ignore": {
          let c = s.length > 0 ? t.roomSession.userDataManager.getUserDataByName(s) : null;
          if (c != null) {
            t.sessionDataManager?.ignoreUser?.(c.webID);
          }
          return null;
        }
        case ":unignore": {
          let c = s.length > 0 ? t.roomSession.userDataManager.getUserDataByName(s) : null;
          if (c != null) {
            t.sessionDataManager?.unignoreUser?.(c.webID);
          }
          return null;
        }
        case ":floor":
        case ":bcfloor":
          if (t.roomSession.roomControllerLevel >= RoomControllerLevelEnum.GUILD_ADMIN) {
            t.windowManager?.displayFloorPlanEditor();
          }
          return null;
        case ":lang":
          t.localization?.activateLocalizationDefinition?.(s);
          return null;
        case ":uc":
          if (t.sessionDataManager?.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true) {
            if (s === "hotel") {
              t.roomSession.sendPeerUsersClassificationMessage?.(a[2] ?? "");
            } else {
              t.roomSession.sendRoomUsersClassificationMessage?.(s);
            }
          }
          return null;
        case ":visit":
          t.roomSession.sendVisitUserMessage(s);
          return null;
        case ":roomid": {
          let c = Number.parseInt(s);
          if (c !== t.roomSession.roomId) {
            t.roomSession.sendVisitFlatMessage(c);
          }
          return null;
        }
        case ":link":
          t.roomEngine?.context?.createLinkEvent(s);
          return null;
        case ":rewardtrack":
          break;
        case ":cam":
        case ":camera":
          if (t.sessionDataManager?.isPerkAllowed?.("CAMERA") === true) {
            let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
            habboToolbarEvent.iconName = HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_CHAT;
            t.toolbar?.events.dispatchEvent?.(habboToolbarEvent);
          }
          return null;
        case ":fs":
        case ":fullscreen":
          t.windowManager?.toggleFullScreen();
          return null;
        case ":ss":
        case ":screenshot": {
          let roomName = t.navigator?.enteredGuestRoomData?.roomName ?? null;
          let f = a.slice(1).map((f) => f.toLowerCase());
          let l = f.includes("bg") || f.includes("background");
          t.roomEngine?._rd39ae8a7ddd4b3(t.roomSession.roomId, t.getFirstCanvasId(), roomName, {
            bgColor: l ? (4278190080 | t.roomBackgroundColor) >>> 0 : 0,
            _r67c1baeb6e659e: f.includes("view"),
            layer: f.find((t) => t === "me" || t === "avatars" || t === "noavatars"),
            _r812267fa081f2b: t.roomSession.ownUserRoomId,
            _ra9d7cfc7cbd0cb: f.includes("nome"),
            _rd2188930f6c6bb: f.includes("noshadows"),
            crop: f.includes("crop"),
          });
          return null;
        }
        case ":iddqd":
        case ":flip":
          if (t.roomEngine != null) {
            t.roomEngine.events.dispatchEvent(new RoomEngineZoomEvent(t.roomEngine.activeRoomId, -1, true));
          }
          return null;
        case ":hidemouse":
          if (this._isMouseVisible) {
            Mouse.hide();
            t.roomEngine?.setTileCursorState(t.roomEngine.activeRoomId, 0);
          } else {
            Mouse.show();
            t.roomEngine?.setTileCursorState(t.roomEngine.activeRoomId, 1);
          }
          if (t.roomEngine != null) {
            t.roomEngine.toggleTileCursorVisibility(t.roomEngine.activeRoomId, !this._isMouseVisible);
          }
          this._isMouseVisible = !this._isMouseVisible;
          return null;
        case ":wf":
        case ":wired":
          t.roomEngine?.context?.createLinkEvent("wiredmenu/open");
          return null;
        case ":var":
        case ":variables":
          t.roomEngine?.context?.createLinkEvent("wiredmenu/open/variable_overview");
          return null;
        case ":inspect":
        case ":inspection":
          t.roomEngine?.context?.createLinkEvent("wiredmenu/open/inspection");
          return null;
        case ":playtest":
          t.userDefinedRoomEvents?.switchPlayTestMode();
          return null;
        case ":wireddonate":
          break;
        case ":donate":
          t.roomEngine?.context?.createLinkEvent("selfdonation/open");
          return null;
      }
    }
    let o = e.styleId;
    switch (
      (t.freeFlowChat != null &&
        (t.freeFlowChat.preferedChatStyle !== e.styleId &&
          e.styleId !== -1 &&
          (t.freeFlowChat.preferedChatStyle = e.styleId),
        (o = t.freeFlowChat.preferedChatStyle)),
      e.chatType)
    ) {
      case RoomWidgetChatMessage.CHAT_TYPE_SPEAK:
        t.roomSession.sendChatMessage(r, o);
        break;
      case RoomWidgetChatMessage.CHAT_TYPE_SHOUT:
        t.roomSession.sendShoutMessage(r, o);
        break;
      case RoomWidgetChatMessage.CHAT_TYPE_WHISPER:
        t.roomSession.sendWhisperMessage(e.recipientName, r, o);
        break;
    }
    t.habboTracking?.trackEventLogOncePerSession("Tutorial", "interaction", "avatar.chat");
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
    let r = null;
    switch (event.type) {
      case RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT: {
        let a = event;
        r = new RoomWidgetFloodControlEvent(Number.parseInt(a.text));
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
    if (r != null) {
      container.events.dispatchEvent?.(r);
    }
  }
  onRollbackConfirmed = __name((e, t) => {
    if (t.type === "WE_OK") {
      this._container?.connection?.send(new WiredUpdateRoomComposer(true));
    }
    e.dispose();
  }, "onRollbackConfirmed");
  onReloadConfirmed = __name((e, t) => {
    if (t.type === "WE_OK") {
      this._container?.connection?.send(new WiredUpdateRoomComposer(false));
    }
    e.dispose();
  }, "onReloadConfirmed");
  handleHideWidgetEvent(hideRoomWidgetEvent) {
    if (hideRoomWidgetEvent.widgetType === this.type) {
      this._widget?.hide();
    }
  }
};
