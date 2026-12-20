var MeMenuWidgetHandler = class {
  static {
    __name(this, "MeMenuWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  _inventory = null;
  _toolbar = null;
  _catalog = null;
  _messenger = null;
  _widget = null;
  constructor() {}
  set widget(widget) {
    this._widget = widget;
  }
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.ME_MENU_WIDGET;
  }
  set container(container) {
    if (this._container != null) {
      this._inventory?.events.removeEventListener?.(
        HabboInventoryEffectsEvent.EFFECTS_CHANGED,
        this.onAvatarEffectsChanged,
      );
      this._inventory?.events.removeEventListener?.(
        HabboInventoryHabboClubEvent.HABBO_CLUB_CHANGED,
        this.onHabboClubSubscriptionChanged,
      );
      this._toolbar?.events.removeEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
      this._container.habboHelp?.events.removeEventListener?.(
        HabboHelpTutorialEvent.LIGHT_CLOTHES_ICON,
        this.onHelpTutorialEvent,
      );
      this._container.habboHelp?.events.removeEventListener?.(
        HabboHelpTutorialEvent.AVATAR_EDITOR_TUTORIAL_START,
        this.onHelpTutorialEvent,
      );
      this._container.catalog?.events.removeEventListener?.(PurseEvent.CREDIT_BALANCE, this.onCreditBalance);
      this._messenger?.events.removeEventListener?.(
        MiniMailMessageEvent.NEW_MESSAGE_NOTIFICATION,
        this.onMiniMailNewMessage,
      );
      this._messenger?.events.removeEventListener?.(MiniMailMessageEvent.UNREAD, this.onMiniMailUnreadCount);
    }
    this._container = container;
    if (this._container != null) {
      this._inventory = this._container.inventory;
      this._inventory?.events.addEventListener?.(
        HabboInventoryEffectsEvent.EFFECTS_CHANGED,
        this.onAvatarEffectsChanged,
      );
      this._inventory?.events.addEventListener?.(
        HabboInventoryHabboClubEvent.HABBO_CLUB_CHANGED,
        this.onHabboClubSubscriptionChanged,
      );
      this._toolbar = this._container.toolbar;
      this._toolbar?.events.addEventListener?.(HabboToolbarEvent.TOOLBAR_CLICK, this.onHabboToolbarEvent);
      this._container.habboHelp?.events.addEventListener?.(
        HabboHelpTutorialEvent.LIGHT_CLOTHES_ICON,
        this.onHelpTutorialEvent,
      );
      this._container.habboHelp?.events.addEventListener?.(
        HabboHelpTutorialEvent.AVATAR_EDITOR_TUTORIAL_START,
        this.onHelpTutorialEvent,
      );
      this._catalog = this._container.catalog;
      this._catalog?.events.addEventListener?.(PurseEvent.CREDIT_BALANCE, this.onCreditBalance);
      this._messenger = this._container.messenger;
      this._messenger?.events.addEventListener?.(
        MiniMailMessageEvent.NEW_MESSAGE_NOTIFICATION,
        this.onMiniMailNewMessage,
      );
      this._messenger?.events.addEventListener?.(MiniMailMessageEvent.UNREAD, this.onMiniMailUnreadCount);
    }
  }
  get container() {
    return this._container;
  }
  dispose() {
    this._container?.avatarEditor?.close(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
    this._previewerDisposed = true;
    this.container = null;
    this._inventory = null;
    this._toolbar = null;
    this._catalog = null;
    this._messenger = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetAvatarExpressionMessage.WIDGET_MESSAGE_AVATAR_EXPRESSION,
      RoomWidgetDanceMessage.WIDGET_MESSAGE_DANCE,
      RoomWidgetChangePostureMessage.WIDGET_MESSAGE_CHANGE_POSTURE,
      RoomWidgetGetEffectsMessage.WIDGET_MESSAGE_GET_EFFECTS,
      RoomWidgetSelectEffectMessage.WIDGET_MESSAGE_SELECT_EFFECT,
      RoomWidgetSelectEffectMessage.WIDGET_MESSAGE_UNSELECT_EFFECT,
      RoomWidgetSelectEffectMessage.WIDGET_MESSAGE_UNSELECT_ALL_EFFECTS,
      RoomWidgetOpenInventoryMessage.WIDGET_MESSAGE_OPEN_INVENTORY,
      RoomWidgetOpenCatalogMessage.WIDGET_MESSAGE_OPEN_CATALOG,
      RoomWidgetStopEffectMessage.WIDGET_MESSAGE_STOP_EFFECT,
      RoomWidgetNavigateToRoomMessage.WIDGET_MESSAGE_NAVIGATE_TO_ROOM,
      RoomWidgetNavigateToRoomMessage.WIDGET_MESSAGE_NAVIGATE_HOME,
      RoomWidgetAvatarEditorMessage.WIDGET_MESSAGE_OPEN_AVATAR_EDITOR,
      RoomWidgetAvatarEditorMessage.WIDGET_MESSAGE_GET_WARDROBE,
      RoomWidgetSelectOutfitMessage.SELECT_OUTFIT,
      RoomWidgetShowOwnRoomsMessage.SHOW_OWN_ROOMS,
      RoomWidgetRequestWidgetMessage.REQUEST_ME_MENU,
      RoomWidgetMeMenuMessage.WIDGET_MESSAGE_ME_MENU_OPENED,
      RoomWidgetGetSettingsMessage.GET_SETTINGS,
      RoomWidgetStoreSettingsMessage.STORE_ALL_SETTINGS,
      RoomWidgetStoreSettingsMessage.STORE_SOUND_SETTING,
      RoomWidgetStoreSettingsMessage.PREVIEW_SOUND_SETTING,
      RoomWidgetAvatarEditorMessage.WIDGET_MESSAGE_AVATAR_EDITOR_VIEW_DISPOSED,
      RoomWidgetRequestWidgetMessage.REQUEST_EFFECTS,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    if (roomWidgetMessage == null) return null;
    switch (roomWidgetMessage.type) {
      case RoomWidgetRequestWidgetMessage.REQUEST_ME_MENU: {
        if (this._container?.toolbar?.events != null) {
          let habboToolbarEvent = new HabboToolbarEvent(HabboToolbarEvent.TOOLBAR_CLICK);
          habboToolbarEvent.iconId = HabboToolbarIconEnum.MEMENU;
          this._container.toolbar.events.dispatchEvent?.(habboToolbarEvent);
        }
        break;
      }
      case RoomWidgetAvatarExpressionMessage.WIDGET_MESSAGE_AVATAR_EXPRESSION: {
        if (!(roomWidgetMessage instanceof RoomWidgetAvatarExpressionMessage)) break;
        let expressionMessage = roomWidgetMessage;
        this._container?.roomSession?.sendAvatarExpressionMessage(expressionMessage.animation.ordinal);
        break;
      }
      case RoomWidgetDanceMessage.WIDGET_MESSAGE_DANCE: {
        if (!(roomWidgetMessage instanceof RoomWidgetDanceMessage)) break;
        let danceMessage = roomWidgetMessage;
        this._container?.roomSession?.sendDanceMessage(danceMessage.style);
        break;
      }
      case RoomWidgetChangePostureMessage.WIDGET_MESSAGE_CHANGE_POSTURE: {
        if (!(roomWidgetMessage instanceof RoomWidgetChangePostureMessage)) break;
        let postureMessage = roomWidgetMessage;
        this._container?.roomSession?.sendChangePostureMessage(postureMessage.posture);
        break;
      }
      case RoomWidgetGetEffectsMessage.WIDGET_MESSAGE_GET_EFFECTS: {
        let avatarEffects = this._inventory?.getAvatarEffects() ?? [];
        this._container?.events?.dispatchEvent?.(new RoomWidgetUpdateEffectsUpdateEvent(avatarEffects));
        break;
      }
      case RoomWidgetSelectEffectMessage.WIDGET_MESSAGE_SELECT_EFFECT: {
        if (!(roomWidgetMessage instanceof RoomWidgetSelectEffectMessage)) break;
        let selectMessage = roomWidgetMessage;
        this._inventory?.setEffectSelected(selectMessage.effectType);
        break;
      }
      case RoomWidgetSelectEffectMessage.WIDGET_MESSAGE_UNSELECT_EFFECT: {
        if (!(roomWidgetMessage instanceof RoomWidgetSelectEffectMessage)) break;
        let unselectMessage = roomWidgetMessage;
        this._inventory?.setEffectDeselected(unselectMessage.effectType);
        break;
      }
      case RoomWidgetOpenCatalogMessage.WIDGET_MESSAGE_OPEN_CATALOG: {
        if (!(roomWidgetMessage instanceof RoomWidgetOpenCatalogMessage)) break;
        if (roomWidgetMessage.pageKey === RoomWidgetOpenCatalogMessage.CATALOG_CLUB) {
          this._catalog?.openClubCenter();
        }
        break;
      }
      case RoomWidgetOpenInventoryMessage.WIDGET_MESSAGE_OPEN_INVENTORY: {
        if (!(roomWidgetMessage instanceof RoomWidgetOpenInventoryMessage)) break;
        switch (roomWidgetMessage.inventoryType) {
          case RoomWidgetOpenInventoryMessage.INVENTORY_EFFECTS:
            this._catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_SPECIAL_EFFECTS);
            break;
          case RoomWidgetOpenInventoryMessage.INVENTORY_BADGES:
            this._inventory?.toggleInventoryPage(InventoryCategory.BADGES);
            break;
          case RoomWidgetOpenInventoryMessage.INVENTORY_FURNITURE:
            this._inventory?.toggleInventoryPage(InventoryCategory.FURNITURE);
            break;
          case RoomWidgetOpenInventoryMessage.INVENTORY_CLOTHES:
            break;
          default:
            break;
        }
        break;
      }
      case RoomWidgetSelectEffectMessage.WIDGET_MESSAGE_UNSELECT_ALL_EFFECTS:
      case RoomWidgetStopEffectMessage.WIDGET_MESSAGE_STOP_EFFECT:
        this._inventory?.deselectAllEffects(true);
        break;
      case RoomWidgetNavigateToRoomMessage.WIDGET_MESSAGE_NAVIGATE_HOME:
        this._container?.navigator?.goToHomeRoom();
        break;
      case RoomWidgetShowOwnRoomsMessage.SHOW_OWN_ROOMS:
        this._container?.navigator?.showOwnRooms();
        break;
      case RoomWidgetMeMenuMessage.WIDGET_MESSAGE_ME_MENU_OPENED: {
        if (this._container?.events == null) return null;
        if (this._inventory != null) {
          let hasClub = this._container.sessionDataManager?.hasClub ?? false;
          this._container.events.dispatchEvent?.(
            new RoomWidgetHabboClubUpdateEvent(
              this._inventory.clubDays,
              this._inventory.clubPeriods,
              this._inventory.clubPastPeriods,
              hasClub,
              this._inventory.clubLevel,
            ),
          );
        }
        let purse = this._catalog?.getPurse();
        if (purse != null) {
          this._container.events.dispatchEvent?.(
            new RoomWidgetPurseUpdateEvent(RoomWidgetPurseUpdateEvent.CREDIT_BALANCE, purse.credits),
          );
        }
        if (this._container.roomSession?.userDataManager != null && this._container.roomEngine != null) {
          let userId = this._container.sessionDataManager?.userId ?? -1;
          let userData = this._container.roomSession.userDataManager.getUserData(userId);
          if (userData == null) return null;
          this._container.roomEngine.selectAvatar(0, userData.roomObjectId);
        }
        break;
      }
      case RoomWidgetAvatarEditorMessage.WIDGET_MESSAGE_OPEN_AVATAR_EDITOR:
        this._container?.avatarEditor?.openEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR, null, null, true);
        this._container?.avatarEditor?.loadOwnAvatarInEditor(AvatarEditorInstanceId.OWN_AVATAR_EDITOR);
        this._container?.habboHelp?.events.dispatchEvent?.(
          new HabboHelpTutorialEvent(HabboHelpTutorialEvent.DONE_AVATAR_EDITOR_OPENING),
        );
        break;
      case RoomWidgetGetSettingsMessage.GET_SETTINGS:
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetSettingsUpdateEvent(
            RoomWidgetSettingsUpdateEvent.SETTINGS,
            this._container.soundManager?.traxVolume ?? 1,
            this._container.soundManager?.furniVolume ?? 1,
            this._container.soundManager?.genericVolume ?? 1,
            this._container.soundManager?._r9d1c425126fae4 ?? 1,
          ),
        );
        break;
      case RoomWidgetStoreSettingsMessage.STORE_SOUND_SETTING: {
        if (!(roomWidgetMessage instanceof RoomWidgetStoreSettingsMessage)) break;
        let settingsMessage = roomWidgetMessage;
        if (this._container?.soundManager != null) {
          this._container.soundManager.traxVolume = settingsMessage.traxVolume;
          this._container.soundManager._r9d1c425126fae4 = settingsMessage._r9d1c425126fae4;
          this._container.soundManager.furniVolume = settingsMessage.furniVolume;
          this._container.soundManager.genericVolume = settingsMessage.genericVolume;
          this._container.events?.dispatchEvent?.(
            new RoomWidgetSettingsUpdateEvent(
              RoomWidgetSettingsUpdateEvent.SETTINGS,
              this._container.soundManager.traxVolume,
              this._container.soundManager.furniVolume,
              this._container.soundManager.genericVolume,
              this._container.soundManager._r9d1c425126fae4,
            ),
          );
        }
        break;
      }
      case RoomWidgetStoreSettingsMessage.PREVIEW_SOUND_SETTING: {
        if (!(roomWidgetMessage instanceof RoomWidgetStoreSettingsMessage)) break;
        let settingsMessage = roomWidgetMessage;
        this._container?.soundManager?.previewVolume(
          settingsMessage.genericVolume,
          settingsMessage.furniVolume,
          settingsMessage.traxVolume,
          settingsMessage._r9d1c425126fae4,
        );
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetSettingsUpdateEvent(
            RoomWidgetSettingsUpdateEvent.SETTINGS,
            this._container.soundManager?.traxVolume ?? 1,
            this._container.soundManager?.furniVolume ?? 1,
            this._container.soundManager?.genericVolume ?? 1,
            this._container.soundManager?._r9d1c425126fae4 ?? 1,
          ),
        );
        break;
      }
      case RoomWidgetAvatarEditorMessage.WIDGET_MESSAGE_AVATAR_EDITOR_VIEW_DISPOSED:
        this._container?.habboHelp?.events.dispatchEvent?.(
          new HabboHelpTutorialEvent(HabboHelpTutorialEvent.DONE_AVATAR_EDITOR_CLOSING),
        );
        break;
      default:
        break;
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
  onHabboToolbarEvent = __name((event) => {
    if (!(this.disposed || this._container?.events == null) && event.type === HabboToolbarEvent.TOOLBAR_CLICK)
      switch (event.iconId) {
        case HabboToolbarIconEnum.MEMENU:
          break;
      }
  }, "onHabboToolbarEvent");
  onAvatarEffectsChanged = __name((event = null) => {
    let avatarEffects = this._inventory?.getAvatarEffects() ?? [];
    this._container?.events?.dispatchEvent?.(new RoomWidgetUpdateEffectsUpdateEvent(avatarEffects));
  }, "onAvatarEffectsChanged");
  onHabboClubSubscriptionChanged = __name((event = null) => {
    if (this._inventory != null) {
      let hasClub = this._container?.sessionDataManager?.hasClub ?? false;
      this._container?.events?.dispatchEvent?.(
        new RoomWidgetHabboClubUpdateEvent(
          this._inventory.clubDays,
          this._inventory.clubPeriods,
          this._inventory.clubPastPeriods,
          hasClub,
          this._inventory.clubLevel,
        ),
      );
    }
  }, "onHabboClubSubscriptionChanged");
  onCreditBalance = __name((event) => {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetPurseUpdateEvent(RoomWidgetPurseUpdateEvent.CREDIT_BALANCE, event.balance),
    );
  }, "onCreditBalance");
  onHelpTutorialEvent = __name((event) => {
    switch (event.type) {
      case HabboHelpTutorialEvent.AVATAR_EDITOR_TUTORIAL_START:
        this._container?.events?.dispatchEvent?.(
          new RoomWidgetTutorialEvent(RoomWidgetTutorialEvent.AVATAR_EDITOR_TUTORIAL_START),
        );
        break;
      case HabboHelpTutorialEvent.LIGHT_CLOTHES_ICON:
        this._container?.events?.dispatchEvent?.(new RoomWidgetTutorialEvent(RoomWidgetTutorialEvent.AE_HIGHLIGHT));
        break;
    }
  }, "onHelpTutorialEvent");
  onMiniMailNewMessage = __name((event) => {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetMiniMailUpdateEvent(RoomWidgetMiniMailUpdateEvent.NEW_MESSAGE_NOTIFICATION),
    );
  }, "onMiniMailNewMessage");
  onMiniMailUnreadCount = __name((event) => {
    this._container?.events?.dispatchEvent?.(
      new RoomWidgetMiniMailUpdateEvent(RoomWidgetMiniMailUpdateEvent.UNREAD_MINI_MAIL),
    );
  }, "onMiniMailUnreadCount");
};
