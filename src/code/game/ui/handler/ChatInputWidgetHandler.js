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
  set container(e) {
    this._container = e;
  }
  set widget(e) {
    this._widget = e;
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
  processWidgetMessage(e) {
    let r = this._container;
    if (r == null) return null;
    switch (e.type) {
      case RoomWidgetChatTypingMessage.TYPING_STATUS: {
        if (!(e instanceof RoomWidgetChatTypingMessage)) return null;
        let t = e;
        r.roomSession?.sendChatTypingMessage(t.isTyping);
        return null;
      }
      case RoomWidgetChatMessage.WIDGET_MESSAGE_CHAT:
        return e instanceof RoomWidgetChatMessage ? this.processChatMessage(e, r) : null;
      case RoomWidgetChatSelectAvatarMessage.WIDGET_MESSAGE_SELECT_AVATAR: {
        if (!(e instanceof RoomWidgetChatSelectAvatarMessage)) return null;
        let t = e;
        r.roomEngine?.selectAvatar(t.roomId, t.objectId);
        let i = r.roomSession?.userDataManager.getUserDataByIndex(t.objectId) ?? null;
        if (i != null) {
          r.moderation?.userSelected(i.webID, t.userName);
        }
        return null;
      }
      default:
        return null;
    }
  }
  processChatMessage(e, r) {
    if (r.roomSession == null || e.text === "") return null;
    let t = e.text;
    let i = e.text.split(" ");
    let s = i.length > 1 ? (i[1] ?? "") : "";
    if (i.length > 0) {
      let d = i[0]?.toLowerCase() ?? "";
      if (d.startsWith(":") && s === "x") {
        let c = r.roomEngine?.getSelectedAvatarId() ?? -1;
        if (c > -1) {
          let f = r.roomSession.userDataManager.getUserDataByIndex(c);
          if (f != null) {
            s = f.name;
            t = e.text.replace(" x", ` ${f.name}`);
          }
        }
      }
      switch (d) {
        // patch 005-zoom-command
        case ":zoom": {
          let level = Number.parseInt(s, 10);
          r.animateRoomCanvasScale?.(Math.pow(2, (Number.isNaN(level) ? 1 : level) - 1));
          r.getWidget?.(RoomWidgetEnum.ROOM_TOOLS)?._toolbarView?.updateZoomControls?.();
          return null;
        }
        // end patch 005-zoom-command
        case ":shake":
          RoomShakingEffect.init(250, 5e3);
          RoomShakingEffect.turnVisualizationOn();
          return null;
        case ":d":
        case ";d":
          if (r.sessionDataManager?.hasVip === true) {
            r.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.LAUGH.ordinal);
            r.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "laugh");
          }
          break;
        case "o/":
        case "_o/":
          r.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.WAVE.ordinal);
          return null;
        case ":kiss":
          if (r.sessionDataManager?.hasVip === true) {
            r.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.BLOW.ordinal);
            r.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "blow");
            return null;
          }
          break;
        case ":jump":
          if (r.sessionDataManager?.hasVip === true) {
            r.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.JUMP.ordinal);
            r.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "jump");
            return null;
          }
          break;
        case ":67":
          if (
            r.config?.getBoolean(ChatInputWidgetHandler.EXPRESSION_67_ENABLED_KEY) &&
            r.sessionDataManager?.hasVip === true
          ) {
            r.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.EXPRESSION_67.ordinal);
            r.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "67");
            return null;
          }
          break;
        case ":idle":
          r.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.IDLE.ordinal);
          r.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "idle");
          return null;
        case "_b":
          r.roomSession.sendAvatarExpressionMessage(AvatarExpressionEnum.RESPECT.ordinal);
          r.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "respect");
          return null;
        case ":showstats":
          r.roomEngine?.setFpsCounterEnabled(true);
          return null;
        case ":ping":
          if (r.roomSession != null) {
            r.roomSessionManager?.events?.dispatchEvent?.(
              new RoomSessionChatEvent(
                RoomSessionChatEvent.ROOM_SESSION_CHAT_EVENT,
                r.roomSession,
                r.roomSession.ownUserRoomId,
                "",
                RoomSessionChatEvent.CHAT_TYPE_PING,
                SystemChatStyleEnum.GENERIC,
                null,
                r.habboTracking?.latencyPingMs ?? -1,
              ),
            );
          }
          return null;
        case ":fps": {
          let c = r.roomEngine?.context?.displayObjectContainer_;
          if (c?.stage != null) {
            c.stage.setFrameRate(MathUtil.clamp(Number(s) | 0, 5, 1e4));
          }
          return null;
        }
        case ":sign":
          r.roomSession.sendSignMessage(Number(s));
          r.habboTracking?.trackEventLog("OwnAvatarMenu", "chat", "sign", "", Number(s));
          return null;
        case ":drop":
        case ":dropitem":
          r.processWidgetMessage(new RoomWidgetRequestWidgetMessage(RoomWidgetUserActionMessage.DROP_CARRY_ITEM));
          return null;
        case ":chooser":
          if (
            !(r.roomEngine?.activeRoomHasChooserDisabled ?? false) ||
            r.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER
          ) {
            r.processWidgetMessage(
              new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_USER_CHOOSER),
            );
          }
          return null;
        case ":furni":
          if (
            r.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER ||
            r.sessionDataManager?.isAmbassador === true
          ) {
            r.processWidgetMessage(
              new RoomWidgetRequestWidgetMessage(RoomWidgetRequestWidgetMessage.REQUEST_FURNI_CHOOSER),
            );
          }
          return null;
        case ":pickall":
          r.sessionDataManager?.pickAllFurniture?.(r.roomSession.roomId);
          return null;
        case ":pickallbc":
          r.sessionDataManager?.pickAllBuilderFurniture?.(r.roomSession.roomId);
          return null;
        case ":resetscores":
          r.sessionDataManager?.resetScores?.(r.roomSession.roomId);
          return null;
        case ":ejectall":
          r.sessionDataManager?.ejectAllFurniture?.(r.roomSession.roomId, t);
          return null;
        case ":ejectpets":
          r.sessionDataManager?.ejectPets?.(r.roomSession.roomId);
          return null;
        case ":reload":
          if (r.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER) {
            r.windowManager?.confirm(
              "${wiredmenu.settings.room_state.reload}",
              "${wiredmenu.settings.room_state.reload.warning}",
              0,
              this.onReloadConfirmed,
            );
          }
          return null;
        case ":rollback": {
          if (r.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_OWNER) {
            let c = r.windowManager?.confirm(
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
          r.sessionDataManager?.sendSpecialCommandMessage?.(d === ":mpgame" ? t : d);
          return null;
        case ":news":
          if (r.config?.getBoolean("client.news.embed.enabled") === true) {
            HabboWebTools.openNews();
            return null;
          }
          break;
        case ":mail":
          if (r.config?.getBoolean("client.minimail.embed.enabled") === true) {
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
          r.userDefinedRoomEvents?.resetCache();
          return null;
        case ":ss":
          break;
        case ":qss":
          break;
        case ":gd":
          break;
        case ":csmm":
          if (r.sessionDataManager?.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true) {
            r.gameManager?.forceFullStatusRequest();
            return null;
          }
          break;
        case ":tgl": {
          if (!false) break;
          HabboWebTools.showGame(s);
          let c = new Timer(15e3, 1);
          c.addEventListener(TimerEvent.TIMER_COMPLETE, () => HabboWebTools.hideGame());
          c.start();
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
          r.roomSession.sendChatMessage(c.slice(l, l + f).join(" "));
          return null;
        }
        case ":kick":
          if (r.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER) {
            let c = r.roomSession.userDataManager.getUserDataByName(s);
            if (c != null) {
              r.roomSession.kickUser(c.webID);
            }
          }
          return null;
        case ":shutup":
        case ":mute":
          if (r.roomSession.roomControllerLevel >= RoomControllerLevelEnum.ROOM_CONTROLLER) {
            let c = r.roomSession.userDataManager.getUserDataByName(s);
            if (c != null) {
              r.roomSession.muteUser(c.webID, 2);
            }
          }
          return null;
        case ":ignore": {
          let c = s.length > 0 ? r.roomSession.userDataManager.getUserDataByName(s) : null;
          if (c != null) {
            r.sessionDataManager?.ignoreUser?.(c.webID);
          }
          return null;
        }
        case ":unignore": {
          let c = s.length > 0 ? r.roomSession.userDataManager.getUserDataByName(s) : null;
          if (c != null) {
            r.sessionDataManager?.unignoreUser?.(c.webID);
          }
          return null;
        }
        case ":floor":
        case ":bcfloor":
          if (r.roomSession.roomControllerLevel >= RoomControllerLevelEnum.GUILD_ADMIN) {
            r.windowManager?.displayFloorPlanEditor();
          }
          return null;
        case ":lang":
          r.localization?.activateLocalizationDefinition?.(s);
          return null;
        case ":uc":
          if (r.sessionDataManager?.hasSecurity?.(SecurityLevelEnum.EMPLOYEE) === true) {
            if (s === "hotel") {
              r.roomSession.sendPeerUsersClassificationMessage?.(i[2] ?? "");
            } else {
              r.roomSession.sendRoomUsersClassificationMessage?.(s);
            }
          }
          return null;
        case ":visit":
          r.roomSession.sendVisitUserMessage(s);
          return null;
        case ":roomid":
          r.roomSession.sendVisitFlatMessage(Number.parseInt(s));
          return null;
        case ":link":
          r.roomEngine?.context?.createLinkEvent(s);
          return null;
        case ":rewardtrack":
          break;
        case ":cam":
        case ":camera":
          if (r.sessionDataManager?.isPerkAllowed?.("CAMERA") === true) {
            let c = new HabboToolbarEvent(HabboToolbarEvent.CAMERA_TOGGLE);
            c.iconName = HabboToolbarEvent.CAMERA_LAUNCH_ORIGIN_CHAT;
            r.toolbar?.events.dispatchEvent?.(c);
          }
          return null;
        case ":fs":
        case ":fullscreen":
          r.windowManager?.toggleFullScreen();
          return null;
        case ":screenshot": {
          let c = r.navigator?.enteredGuestRoomData?.roomName ?? "";
          if (c.length === 0) {
            let f = new Date();
            c = `Habbo ${`${f.getFullYear()}-${f.getMonth()}-${f.getDate()} ${f.getHours()}.${f.getMinutes()}.${f.getSeconds()}`}`;
          }
          r.roomEngine?.createScreenShot(r.roomSession.roomId, r.getFirstCanvasId(), `${c}.png`);
          return null;
        }
        case ":iddqd":
        case ":flip":
          if (r.roomEngine != null) {
            r.roomEngine.events.dispatchEvent(new RoomEngineZoomEvent(r.roomEngine.activeRoomId, -1, true));
          }
          return null;
        case ":hidemouse":
          if (this._isMouseVisible) {
            Mouse.hide();
            r.roomEngine?.setTileCursorState(r.roomEngine.activeRoomId, 0);
          } else {
            Mouse.show();
            r.roomEngine?.setTileCursorState(r.roomEngine.activeRoomId, 1);
          }
          if (r.roomEngine != null) {
            r.roomEngine.toggleTileCursorVisibility(r.roomEngine.activeRoomId, !this._isMouseVisible);
          }
          this._isMouseVisible = !this._isMouseVisible;
          return null;
        case ":wf":
        case ":wired":
          r.roomEngine?.context?.createLinkEvent("wiredmenu/open");
          return null;
        case ":var":
        case ":variables":
          r.roomEngine?.context?.createLinkEvent("wiredmenu/open/variable_overview");
          return null;
        case ":inspect":
        case ":inspection":
          r.roomEngine?.context?.createLinkEvent("wiredmenu/open/inspection");
          return null;
        case ":playtest":
          r.userDefinedRoomEvents?.switchPlayTestMode();
          return null;
        case ":donate":
          r.roomEngine?.context?.createLinkEvent("selfdonation/open");
          return null;
      }
    }
    let o = e.styleId;
    switch (
      (r.freeFlowChat != null &&
        (r.freeFlowChat.preferedChatStyle !== e.styleId &&
          e.styleId !== -1 &&
          (r.freeFlowChat.preferedChatStyle = e.styleId),
        (o = r.freeFlowChat.preferedChatStyle)),
      e.chatType)
    ) {
      case RoomWidgetChatMessage.CHAT_TYPE_SPEAK:
        r.roomSession.sendChatMessage(t, o);
        break;
      case RoomWidgetChatMessage.CHAT_TYPE_SHOUT:
        r.roomSession.sendShoutMessage(t, o);
        break;
      case RoomWidgetChatMessage.CHAT_TYPE_WHISPER:
        r.roomSession.sendWhisperMessage(e.recipientName, t, o);
        break;
    }
    r.habboTracking?.trackEventLogOncePerSession("Tutorial", "interaction", "avatar.chat");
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
  processEvent(e) {
    let r = this._container;
    if (r?.events == null) return;
    let t = null;
    switch (e.type) {
      case RoomSessionChatEvent.ROOM_SESSION_FLOODCONTROL_EVENT: {
        let i = e;
        t = new RoomWidgetFloodControlEvent(Number.parseInt(i.text));
        break;
      }
      case HideRoomWidgetEvent.HIDE_ROOM_WIDGET:
        this.handleHideWidgetEvent(e);
        return;
      case FriendBarResizeEvent.FRIENDBAR_RESIZE_EVENT:
        this._widget?.checkChatInputPosition();
        return;
      case SessionDataToWidgetEvent.PURCHASABLE_STYLES_UPDATED:
        this._widget?.refreshChatStyles();
        return;
    }
    if (t != null) {
      r.events.dispatchEvent?.(t);
    }
  }
  onRollbackConfirmed = __name((e, r) => {
    if (r.type === "WE_OK") {
      this._container?.connection?.send(new WiredUpdateRoomComposer(true));
    }
    e.dispose();
  }, "onRollbackConfirmed");
  onReloadConfirmed = __name((e, r) => {
    if (r.type === "WE_OK") {
      this._container?.connection?.send(new WiredUpdateRoomComposer(false));
    }
    e.dispose();
  }, "onReloadConfirmed");
  handleHideWidgetEvent(e) {
    if (e.widgetType === this.type) {
      this._widget?.hide();
    }
  }
};
