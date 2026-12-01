var OfficialRoomEntryManager = class OfficialRoomEntryManager {
  constructor(e) {
    this._navigator = e;
    this._userCountRenderer = new UserCountRenderer(e);
  }
  static {
    __name(this, "OfficialRoomEntryManager");
  }
  static HOTTEST_GROUPS_TAG = "hottest_groups";
  static IMAGE_WIDTH_WIDE = 267;
  static IMAGE_WIDTH_NARROW = 65;
  _userCountRenderer;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._userCountRenderer.dispose();
    this._navigator = null;
    this._disposed = true;
  }
  refreshAdFooter(e) {
    if (this._navigator?.data.adRoom == null) return;
    let t = e.getChildByName("ad_footer");
    let r = t?.getChildByName("ad_cont");
    if (t == null || r == null) return;
    if (r.numChildren < 1) {
      r.addChild(this.createEntry(true));
    }
    let a = r.getChildAt(0);
    if (a != null) {
      this.refreshEntry(a, true, this._navigator.data.adRoom);
      t.visible = true;
      this._navigator.data.adIndex++;
    }
  }
  createEntry(e) {
    let t = this._navigator?.getXmlWindow("grs_official_room_row_phase_one");
    if (t == null) throw new Error("Failed to build official room entry window");
    let r = e ? "" : "_b";
    let a = t.findChildByName("image_cont");
    let s = t.findChildByName("folder_cont");
    if (a != null) {
      this._navigator?.refreshButton(a, `rico_rnd_l${r}`, true, null, 0);
      this._navigator?.refreshButton(a, `rico_rnd_r${r}`, true, null, 0);
      let o = a.findChildByName("rico_rnd_m");
      if (o != null) {
        o.bitmap = this._navigator?.getButtonImage("rico_rnd_m") ?? null;
        o.disposesBitmap = false;
      }
    }
    if (s != null) {
      this._navigator?.refreshButton(s, `rico_rnd_l${r}`, true, null, 0);
      this._navigator?.refreshButton(s, `rico_rnd_r${r}`, true, null, 0);
      let o = s.findChildByName("rico_rnd_m");
      if (o != null) {
        o.bitmap = this._navigator?.getButtonImage("rico_rnd_m") ?? null;
        o.disposesBitmap = false;
      }
    }
    t.addEventListener(WindowMouseEvent.OVER, this.onCellMouseOver);
    t.addEventListener(WindowMouseEvent.OUT, this.onCellMouseOut);
    t.addEventListener(WindowMouseEvent.CLICK, this.onCellMouseClick);
    t.color = e ? 4294967295 : 4292797682;
    return t;
  }
  refreshEntry(e, t, r) {
    NavigatorUtil.hideChildren(e);
    if (!t) {
      e.height = 0;
      e.visible = false;
      return;
    }
    e.id = r.index;
    if (r.type === OfficialRoomEntryData.TYPE_FOLDER) {
      this.refreshFolderEntry(e, r);
    } else {
      this.refreshNormalEntry(e, r);
    }
    e.visible = true;
  }
  getPopupCaption(e) {
    return e.popupCaption != null && e.popupCaption !== ""
      ? e.popupCaption
      : e.guestRoomData != null
        ? e.guestRoomData.roomName
        : e.tag != null && e.tag !== ""
          ? e.tag
          : "NA";
  }
  getPopupDesc(e) {
    return e.popupCaption != null && e.popupCaption !== ""
      ? e.popupDesc
      : e.guestRoomData != null
        ? e.guestRoomData.description
        : "";
  }
  refreshNormalEntry(e, t) {
    this.refreshCell(e, t);
    this.refreshDetails(e, t);
    this.refreshUserCount(e, t);
    e.height = 68;
  }
  refreshFolderEntry(e, t) {
    let r = e.findChildByName("folder_cont");
    if (r == null) return;
    r.visible = true;
    let a = r.findChildByName("folder_name_text");
    let s = r.findChildByName("arrow_label");
    if (a != null) {
      a.text = t.popupCaption;
    }
    if (s != null) {
      s.text = t.open ? "${navigator.folder.hide}" : "${navigator.folder.show}";
    }
    this._navigator?.refreshButton(r, "arrow_down_white", t.open, null, 0);
    this._navigator?.refreshButton(r, "arrow_right_white", !t.open, null, 0);
    this.refreshFolderImage(r, t);
    e.height = 68;
    let o = e.findChildByName("folderNameContainer");
    if (!(o == null || a == null)) {
      if (a.text === "") {
        o.visible = false;
        return;
      }
      o.visible = true;
      if (!this._navigator.isPerkAllowed?.("NAVIGATOR_PHASE_ONE_2014")) {
        o.width = a.textWidth + 20;
      }
    }
  }
  refreshUserCount(e, t) {
    if (t.showDetails && t.type === OfficialRoomEntryData.TYPE_GUEST_ROOM) {
      this._userCountRenderer.refreshUserCount(
        t.maxUsers,
        e,
        t.userCount,
        "${navigator.usercounttooltip.users}",
        e.width - 3 - 34,
        e.height - 3 - 13,
      );
    }
  }
  refreshCell(e, t) {
    let r = e.findChildByName("image_cont");
    if (r != null) {
      r.visible = true;
      r.width = t.showDetails ? OfficialRoomEntryManager.IMAGE_WIDTH_NARROW : OfficialRoomEntryManager.IMAGE_WIDTH_WIDE;
      this.refreshPicText(r, t);
      this.refreshRoomImage(r, t);
    }
  }
  refreshPicText(e, t) {
    let r = e.findChildByName("picTextContainer");
    if (r == null) return;
    if (t.picText === "" || t.showDetails) {
      r.visible = false;
      return;
    }
    r.visible = true;
    let a = r.findChildByName("picText");
    if (a != null) {
      a.text = t.picText;
      a.height = a.textHeight + 10;
      r.height = a.height + 4;
    }
  }
  refreshFolderImage(e, t) {
    let r = e.findChildByName("folder_image");
    if (r != null) {
      r.visible = false;
      if (t.picRef !== "") {
        this.refreshCustomImage(t, r);
      }
    }
  }
  refreshRoomImage(e, t) {
    let r = e.findChildByName("room_image");
    if (r != null) {
      r.visible = false;
      if (t.picRef !== "") {
        this.refreshCustomImage(t, r);
      } else {
        if (t.guestRoomData != null) {
          this.refreshGuestRoomImage(t, r);
        } else {
          this.refreshEmptyImage(r);
        }
      }
    }
  }
  refreshCustomImage(e, t) {
    let r = `customImage.${e.picRef}`;
    if (t.tags[0] === r) {
      t.visible = true;
      return;
    }
    t.x = 0;
    t.visible = false;
    new OfficialRoomImageLoader(this._navigator, e.picRef, t).startLoad();
    t.tags.splice(0, t.tags.length);
    t.tags.push(r);
  }
  refreshGuestRoomImage(e, t) {
    let a = `guestRoom.${e.guestRoomData?.thumbnail.getAsString() ?? ""}`;
    if (t.tags[0] === a) {
      t.visible = true;
      return;
    }
    t.x = 0;
    t.width = 64;
    t.bitmap = new BitmapData(64, 64);
    t.bitmap.fillRect(t.bitmap.rect, 4294967295);
    t.tags.splice(0, t.tags.length);
    t.tags.push(a);
    t.visible = true;
  }
  refreshEmptyImage(e) {
    let t = "empty";
    if (e.tags[0] === t) {
      e.visible = true;
      return;
    }
    e.x = 0;
    e.width = 64;
    e.bitmap = new BitmapData(64, 64, false, 4291611852);
    e.tags.splice(0, e.tags.length);
    e.tags.push(t);
    e.visible = true;
  }
  onCellMouseOver = __name((e) => {
    this.setEnterArrowVisibility(e.target, true);
  }, "onCellMouseOver");
  onCellMouseOut = __name((e) => {
    this.setEnterArrowVisibility(e.target, false);
  }, "onCellMouseOut");
  onCellMouseClick = __name((e) => {
    this.handleClick(e.target);
  }, "onCellMouseClick");
  setEnterArrowVisibility(e, t) {
    let a = e?.findChildByName("enter_room");
    if (a != null) {
      if (t) {
        this._navigator?.refreshButton(a, "enter_room_l", true, null, 0);
        this._navigator?.refreshButton(a, "enter_room_r", true, null, 0);
        let s = a.findChildByName("enter_room_m");
        if (s != null && s.bitmap == null) {
          s.bitmap = this._navigator?.getButtonImage("enter_room_m") ?? null;
          s.disposesBitmap = false;
        }
        this._navigator?.refreshButton(a, "enter_room_a", true, null, 0);
      }
      a.visible = t;
    }
  }
  handleClick(e) {
    let t = this.getEntry(e);
    if (!(t == null || this._navigator == null)) {
      if (t.guestRoomData != null) {
        if (t.guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD) {
          this._navigator.passwordInput?.show(t.guestRoomData);
        } else {
          this._navigator.goToRoom(t.guestRoomData.flatId, true);
        }
      } else {
        if (t.tag != null) {
          if (t.tag === OfficialRoomEntryManager.HOTTEST_GROUPS_TAG) {
            this._navigator.performGuildBaseSearch();
          } else {
            this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_TAG_SEARCH, t.tag);
          }
        } else {
          t.toggleOpen();
          this._navigator.mainViewCtrl?.refresh();
        }
      }
    }
  }
  getEntry(e) {
    let t = e;
    return t == null || t.name !== "cont"
      ? null
      : t.parent?.name === "ad_cont"
        ? this.findAdEntry()
        : this.findEntryInOfficialRoomList(t);
  }
  findAdEntry() {
    return this._navigator?.data.adRoom ?? null;
  }
  findEntryInOfficialRoomList(e) {
    let t = this._navigator?.data.officialRooms;
    if (t == null) return null;
    let r = e.id;
    for (let a of t.entries) if (a.index === r) return a;
    return null;
  }
  refreshDetails(e, t) {
    let r = e.findChildByName("details_container");
    if (r != null) {
      r.visible = t.showDetails;
      if (t.showDetails) {
        NavigatorUtil.hideChildren(r);
        this.refreshEntryCaption(r, t);
        this.refreshEntryDesc(r, t);
      }
    }
  }
  refreshEntryCaption(e, t) {
    let r = e.getChildByName("entry_caption");
    if (r != null) {
      r.visible = true;
      r.text = this.getPopupCaption(t);
    }
  }
  refreshEntryDesc(e, t) {
    let r = this.getPopupDesc(t);
    if (r === "") return;
    let a = e.getChildByName("entry_desc");
    if (a != null) {
      a.text = r;
      a.visible = true;
    }
  }
};
