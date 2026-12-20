var OfficialRoomEntryManager = class OfficialRoomEntryManager {
  constructor(navigator) {
    this._navigator = navigator;
    this._userCountRenderer = new UserCountRenderer(navigator);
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
    let childByName = e.getChildByName("ad_footer");
    let childByName2 = childByName?.getChildByName("ad_cont");
    if (childByName == null || childByName2 == null) return;
    if (childByName2.numChildren < 1) {
      childByName2.addChild(this.createEntry(true));
    }
    let a = childByName2.getChildAt(0);
    if (a != null) {
      this.refreshEntry(a, true, this._navigator.data.adRoom);
      childByName.visible = true;
      this._navigator.data.adIndex++;
    }
  }
  createEntry(e) {
    let xmlWindow = this._navigator?.getXmlWindow("grs_official_room_row_phase_one");
    if (xmlWindow == null) throw new Error("Failed to build official room entry window");
    let r = e ? "" : "_b";
    let childByName = xmlWindow.findChildByName("image_cont");
    let childByName2 = xmlWindow.findChildByName("folder_cont");
    if (childByName != null) {
      this._navigator?.refreshButton(childByName, `rico_rnd_l${r}`, true, null, 0);
      this._navigator?.refreshButton(childByName, `rico_rnd_r${r}`, true, null, 0);
      let childByName2 = childByName.findChildByName("rico_rnd_m");
      if (childByName2 != null) {
        childByName2.bitmap = this._navigator?.getButtonImage("rico_rnd_m") ?? null;
        childByName2.disposesBitmap = false;
      }
    }
    if (childByName2 != null) {
      this._navigator?.refreshButton(childByName2, `rico_rnd_l${r}`, true, null, 0);
      this._navigator?.refreshButton(childByName2, `rico_rnd_r${r}`, true, null, 0);
      let childByName = childByName2.findChildByName("rico_rnd_m");
      if (childByName != null) {
        childByName.bitmap = this._navigator?.getButtonImage("rico_rnd_m") ?? null;
        childByName.disposesBitmap = false;
      }
    }
    xmlWindow.addEventListener(WindowMouseEvent.OVER, this.onCellMouseOver);
    xmlWindow.addEventListener(WindowMouseEvent.OUT, this.onCellMouseOut);
    xmlWindow.addEventListener(WindowMouseEvent.CLICK, this.onCellMouseClick);
    xmlWindow.color = e ? 4294967295 : 4292797682;
    return xmlWindow;
  }
  refreshEntry(e, t, officialRoomEntryData) {
    NavigatorUtil.hideChildren(e);
    if (!t) {
      e.height = 0;
      e.visible = false;
      return;
    }
    e.id = officialRoomEntryData.index;
    if (officialRoomEntryData.type === OfficialRoomEntryData.TYPE_FOLDER) {
      this.refreshFolderEntry(e, officialRoomEntryData);
    } else {
      this.refreshNormalEntry(e, officialRoomEntryData);
    }
    e.visible = true;
  }
  getPopupCaption(officialRoomEntryData) {
    return officialRoomEntryData.popupCaption != null && officialRoomEntryData.popupCaption !== ""
      ? officialRoomEntryData.popupCaption
      : officialRoomEntryData.guestRoomData != null
        ? officialRoomEntryData.guestRoomData.roomName
        : officialRoomEntryData.tag != null && officialRoomEntryData.tag !== ""
          ? officialRoomEntryData.tag
          : "NA";
  }
  getPopupDesc(officialRoomEntryData) {
    return officialRoomEntryData.popupCaption != null && officialRoomEntryData.popupCaption !== ""
      ? officialRoomEntryData.popupDesc
      : officialRoomEntryData.guestRoomData != null
        ? officialRoomEntryData.guestRoomData.description
        : "";
  }
  refreshNormalEntry(e, officialRoomEntryData) {
    this.refreshCell(e, officialRoomEntryData);
    this.refreshDetails(e, officialRoomEntryData);
    this.refreshUserCount(e, officialRoomEntryData);
    e.height = 68;
  }
  refreshFolderEntry(e, officialRoomEntryData) {
    let childByName = e.findChildByName("folder_cont");
    if (childByName == null) return;
    childByName.visible = true;
    let childByName2 = childByName.findChildByName("folder_name_text");
    let childByName3 = childByName.findChildByName("arrow_label");
    if (childByName2 != null) {
      childByName2.text = officialRoomEntryData.popupCaption;
    }
    if (childByName3 != null) {
      childByName3.text = officialRoomEntryData.open ? "${navigator.folder.hide}" : "${navigator.folder.show}";
    }
    this._navigator?.refreshButton(childByName, "arrow_down_white", officialRoomEntryData.open, null, 0);
    this._navigator?.refreshButton(childByName, "arrow_right_white", !officialRoomEntryData.open, null, 0);
    this.refreshFolderImage(childByName, officialRoomEntryData);
    e.height = 68;
    let o = e.findChildByName("folderNameContainer");
    if (!(o == null || childByName2 == null)) {
      if (childByName2.text === "") {
        o.visible = false;
        return;
      }
      o.visible = true;
      if (!this._navigator.isPerkAllowed?.("NAVIGATOR_PHASE_ONE_2014")) {
        o.width = childByName2.textWidth + 20;
      }
    }
  }
  refreshUserCount(e, officialRoomEntryData) {
    if (officialRoomEntryData.showDetails && officialRoomEntryData.type === OfficialRoomEntryData.TYPE_GUEST_ROOM) {
      this._userCountRenderer.refreshUserCount(
        officialRoomEntryData.maxUsers,
        e,
        officialRoomEntryData.userCount,
        "${navigator.usercounttooltip.users}",
        e.width - 3 - 34,
        e.height - 3 - 13,
      );
    }
  }
  refreshCell(e, officialRoomEntryData) {
    let childByName = e.findChildByName("image_cont");
    if (childByName != null) {
      childByName.visible = true;
      childByName.width = officialRoomEntryData.showDetails
        ? OfficialRoomEntryManager.IMAGE_WIDTH_NARROW
        : OfficialRoomEntryManager.IMAGE_WIDTH_WIDE;
      this.refreshPicText(childByName, officialRoomEntryData);
      this.refreshRoomImage(childByName, officialRoomEntryData);
    }
  }
  refreshPicText(e, officialRoomEntryData) {
    let childByName = e.findChildByName("picTextContainer");
    if (childByName == null) return;
    if (officialRoomEntryData.picText === "" || officialRoomEntryData.showDetails) {
      childByName.visible = false;
      return;
    }
    childByName.visible = true;
    let childByName2 = childByName.findChildByName("picText");
    if (childByName2 != null) {
      childByName2.text = officialRoomEntryData.picText;
      childByName2.height = childByName2.textHeight + 10;
      childByName.height = childByName2.height + 4;
    }
  }
  refreshFolderImage(e, officialRoomEntryData) {
    let childByName = e.findChildByName("folder_image");
    if (childByName != null) {
      childByName.visible = false;
      if (officialRoomEntryData.picRef !== "") {
        this.refreshCustomImage(officialRoomEntryData, childByName);
      }
    }
  }
  refreshRoomImage(e, officialRoomEntryData) {
    let childByName = e.findChildByName("room_image");
    if (childByName != null) {
      childByName.visible = false;
      if (officialRoomEntryData.picRef !== "") {
        this.refreshCustomImage(officialRoomEntryData, childByName);
      } else {
        if (officialRoomEntryData.guestRoomData != null) {
          this.refreshGuestRoomImage(officialRoomEntryData, childByName);
        } else {
          this.refreshEmptyImage(childByName);
        }
      }
    }
  }
  refreshCustomImage(officialRoomEntryData, bitmapWrapperController) {
    let r = `customImage.${officialRoomEntryData.picRef}`;
    if (bitmapWrapperController.tags[0] === r) {
      bitmapWrapperController.visible = true;
      return;
    }
    bitmapWrapperController.x = 0;
    bitmapWrapperController.visible = false;
    new OfficialRoomImageLoader(this._navigator, officialRoomEntryData.picRef, bitmapWrapperController).startLoad();
    bitmapWrapperController.tags.splice(0, bitmapWrapperController.tags.length);
    bitmapWrapperController.tags.push(r);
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
  setEnterArrowVisibility(windowModel, t) {
    let childByName = windowModel?.findChildByName("enter_room");
    if (childByName != null) {
      if (t) {
        this._navigator?.refreshButton(childByName, "enter_room_l", true, null, 0);
        this._navigator?.refreshButton(childByName, "enter_room_r", true, null, 0);
        let childByName2 = childByName.findChildByName("enter_room_m");
        if (childByName2 != null && childByName2.bitmap == null) {
          childByName2.bitmap = this._navigator?.getButtonImage("enter_room_m") ?? null;
          childByName2.disposesBitmap = false;
        }
        this._navigator?.refreshButton(childByName, "enter_room_a", true, null, 0);
      }
      childByName.visible = t;
    }
  }
  handleClick(windowModel) {
    let entry = this.getEntry(windowModel);
    if (!(entry == null || this._navigator == null)) {
      if (entry.guestRoomData != null) {
        if (entry.guestRoomData.doorMode === RoomSettingsFlatInfo.DOORMODE_PASSWORD) {
          this._navigator.passwordInput?.show(entry.guestRoomData);
        } else {
          this._navigator.goToRoom(entry.guestRoomData.flatId, true);
        }
      } else {
        if (entry.tag != null) {
          if (entry.tag === OfficialRoomEntryManager.HOTTEST_GROUPS_TAG) {
            this._navigator.performGuildBaseSearch();
          } else {
            this._navigator.mainViewCtrl?.startSearch(Tabs.TAB_SEARCH, Tabs.SEARCHTYPE_TAG_SEARCH, entry.tag);
          }
        } else {
          entry.toggleOpen();
          this._navigator.mainViewCtrl?.refresh();
        }
      }
    }
  }
  getEntry(windowModel) {
    let t = windowModel;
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
    let officialRooms = this._navigator?.data.officialRooms;
    if (officialRooms == null) return null;
    let r = e.id;
    for (let a of officialRooms.entries) if (a.index === r) return a;
    return null;
  }
  refreshDetails(e, officialRoomEntryData) {
    let childByName = e.findChildByName("details_container");
    if (childByName != null) {
      childByName.visible = officialRoomEntryData.showDetails;
      if (officialRoomEntryData.showDetails) {
        NavigatorUtil.hideChildren(childByName);
        this.refreshEntryCaption(childByName, officialRoomEntryData);
        this.refreshEntryDesc(childByName, officialRoomEntryData);
      }
    }
  }
  refreshEntryCaption(e, officialRoomEntryData) {
    let childByName = e.getChildByName("entry_caption");
    if (childByName != null) {
      childByName.visible = true;
      childByName.text = this.getPopupCaption(officialRoomEntryData);
    }
  }
  refreshEntryDesc(e, officialRoomEntryData) {
    let popupDesc = this.getPopupDesc(officialRoomEntryData);
    if (popupDesc === "") return;
    let childByName = e.getChildByName("entry_desc");
    if (childByName != null) {
      childByName.text = popupDesc;
      childByName.visible = true;
    }
  }
};
