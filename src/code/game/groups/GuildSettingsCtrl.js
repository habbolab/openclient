var GuildSettingsCtrl = class GuildSettingsCtrl {
  static {
    __name(this, "GuildSettingsCtrl");
  }
  static TYPE_REGULAR = 0;
  static TYPE_EXCLUSIVE = 1;
  static TYPE_PRIVATE = 2;
  static TYPE_LARGE = 3;
  static TYPE_LARGE_EXCLUSIVE = 4;
  static RIGHTS_MEMBERS = 0;
  static RIGHTS_ADMINS = 1;
  _data = null;
  _guildSelector = null;
  _rbTypeRegular = null;
  _rbTypeExclusive = null;
  _rbTypePrivate = null;
  _cbMemberRights = null;
  prepare(window) {
    let settingsContainer = window.findChildByName("step_cont_5");
    if (settingsContainer != null) {
      this._guildSelector = settingsContainer.findChildByName("group_type_selector");
      this._rbTypeRegular = settingsContainer.findChildByName("rb_type_regular");
      this._rbTypeExclusive = settingsContainer.findChildByName("rb_type_exclusive");
      this._rbTypePrivate = settingsContainer.findChildByName("rb_type_private");
      this._cbMemberRights = settingsContainer.findChildByName("cb_member_rights");
      if (this._rbTypeRegular != null) {
        this._rbTypeRegular.procedure = this.onRegularGuildType;
      }
      if (this._rbTypeExclusive != null) {
        this._rbTypeExclusive.procedure = this.onExclusiveGuildType;
      }
      if (this._rbTypePrivate != null) {
        this._rbTypePrivate.procedure = this.onPrivateGuildType;
      }
      if (this._cbMemberRights != null) {
        this._cbMemberRights.procedure = this.onMembersHaveRights;
      }
    }
  }
  refresh(guildEditData) {
    switch (((this._data = new GuildSettingsData(guildEditData)), this._data.guildType)) {
      case GuildSettingsCtrl.TYPE_REGULAR:
        if (this._guildSelector != null && this._rbTypeRegular != null) {
          this._guildSelector.setSelected(this._rbTypeRegular);
        }
        break;
      case GuildSettingsCtrl.TYPE_EXCLUSIVE:
        if (this._guildSelector != null && this._rbTypeExclusive != null) {
          this._guildSelector.setSelected(this._rbTypeExclusive);
        }
        break;
      case GuildSettingsCtrl.TYPE_PRIVATE:
        if (this._guildSelector != null && this._rbTypePrivate != null) {
          this._guildSelector.setSelected(this._rbTypePrivate);
        }
        break;
      default:
        if (this._guildSelector != null && this._rbTypeRegular != null) {
          this._guildSelector.setSelected(this._rbTypeRegular);
        }
        break;
    }
    if (this._data.rightsLevel === GuildSettingsCtrl.RIGHTS_MEMBERS) {
      this._cbMemberRights?.select();
    } else {
      this._cbMemberRights?.unselect();
    }
    this._guildSelector?.invalidate();
  }
  resetModified() {
    if (this._data?.isModified) {
      this._data.resetModified();
    }
  }
  get guildType() {
    return this._data?.guildType ?? GuildSettingsCtrl.TYPE_REGULAR;
  }
  get rightsLevel() {
    return this._data?.rightsLevel ?? GuildSettingsCtrl.RIGHTS_ADMINS;
  }
  get isInitialized() {
    return this._data != null;
  }
  onRegularGuildType = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_SELECT && this._data != null) {
      this._data.guildType = GuildSettingsCtrl.TYPE_REGULAR;
    }
  }, "onRegularGuildType");
  onExclusiveGuildType = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_SELECT && this._data != null) {
      this._data.guildType = GuildSettingsCtrl.TYPE_EXCLUSIVE;
    }
  }, "onExclusiveGuildType");
  onPrivateGuildType = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_SELECT && this._data != null) {
      this._data.guildType = GuildSettingsCtrl.TYPE_PRIVATE;
    }
  }, "onPrivateGuildType");
  onMembersHaveRights = __name((event, target) => {
    if (this._data != null) {
      if (event.type === WindowEvent.WINDOW_EVENT_SELECT) {
        this._data.rightsLevel = GuildSettingsCtrl.RIGHTS_MEMBERS;
      }
      if (event.type === WindowEvent.WINDOW_EVENT_UNSELECT) {
        this._data.rightsLevel = GuildSettingsCtrl.RIGHTS_ADMINS;
      }
    }
  }, "onMembersHaveRights");
};
