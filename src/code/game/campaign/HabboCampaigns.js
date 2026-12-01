var HabboCampaigns = class extends Component {
  static {
    __name(this, "HabboCampaigns");
  }
  _calendarView = null;
  _pendingOpenDay = -1;
  _calendarInitialized = false;
  constructor(e, t = 0, r = null) {
    super(e, t, r);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (e) => {
          this._communicationManager = e;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (e) => {
        this._sessionDataManager = e;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (e) => {
        this._windowManager = e;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (e) => {
        this._localizationManager = e;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (e) => {
        this._catalog = e;
      }),
      new ComponentDependency(new IIDRoomEngine(), (e) => {
        this._roomEngine = e;
      }),
    ]);
  }
  initComponent() {
    let e = __name((r) => this.onCampaignCalendarDataMessageEvent(r), "onCampaignCalendarDataMessageEventCallback");
    let t = __name(
      (r) => this.onCampaignCalendarDoorOpenedMessageEvent(r),
      "onCampaignCalendarDoorOpenedMessageEventCallback",
    );
    false;
    if (this._communicationManager != null) {
      this._calendarDataMessageEvent = new CampaignCalendarDataMessageEvent(e);
      this._calendarDoorOpenedMessageEvent = new CampaignCalendarDoorOpenedMessageEvent(t);
      this._communicationManager.addHabboConnectionMessageEvent(this._calendarDataMessageEvent);
      this._communicationManager.addHabboConnectionMessageEvent(this._calendarDoorOpenedMessageEvent);
    }
    this.context.addLinkEventTracker(this);
  }
  dispose() {
    this.hideCalendar();
    if (this._communicationManager != null) {
      if (this._calendarDataMessageEvent != null) {
        this._communicationManager.removeHabboConnectionMessageEvent(this._calendarDataMessageEvent);
      }
      if (this._calendarDoorOpenedMessageEvent != null) {
        this._communicationManager.removeHabboConnectionMessageEvent(this._calendarDoorOpenedMessageEvent);
      }
    }
    this.context.removeLinkEventTracker(this);
    this._calendarDataMessageEvent = null;
    this._calendarDoorOpenedMessageEvent = null;
    this._communicationManager = null;
    this._localizationManager = null;
    this._sessionDataManager = null;
    this._windowManager = null;
    this._roomEngine = null;
    super.dispose();
  }
  openPackage(e) {
    this._pendingOpenDay = e;
    false;
    if (this._calendarData != null) {
      this._communicationManager?.connection?.send(
        new OpenCampaignCalendarDoorComposer(this._calendarData.campaignName, e),
      );
    }
  }
  openPackageAsStaff(e) {
    this._pendingOpenDay = e;
    false;
    if (this._calendarData != null) {
      this._communicationManager?.connection?.send(
        new OpenCampaignCalendarDoorAsStaffComposer(this._calendarData.campaignName, e),
      );
    }
  }
  get linkPattern() {
    return "openView/";
  }
  linkReceived(e) {
    let t = e.split("/");
    if (t.length >= 2 && t[1] === "calendar") {
      this.showCalendar();
    }
  }
  hideCalendar() {
    this._calendarView?.dispose();
    this._calendarView = null;
  }
  get calendarData() {
    if (this._calendarData == null) throw new Error("Campaign calendar data is not available.");
    return this._calendarData;
  }
  get isAnyRoomController() {
    return this._sessionDataManager?.isAnyRoomController ?? false;
  }
  get localizationManager() {
    if (this._localizationManager == null) throw new Error("Localization manager is not available.");
    return this._localizationManager;
  }
  onCampaignCalendarDataMessageEvent = __name((e) => {
    false;
    this._calendarData = e.getParser().cloneData();
  }, "onCampaignCalendarDataMessageEvent");
  onCampaignCalendarDoorOpenedMessageEvent = __name((e) => {
    let t = e.getParser();
    if (t.doorOpened) {
      this.showProductNotification(t.productName ?? "", t.customImage ?? "", t.furnitureClassName ?? "");
    }
  }, "onCampaignCalendarDoorOpenedMessageEvent");
  showProductNotification(e, t, r) {
    let a = this._sessionDataManager?.getProductData(e) ?? null;
    if (!(a == null || this._calendarView == null || this._calendarData == null)) {
      this._calendarData.openedDays.push(this._pendingOpenDay);
      this._pendingOpenDay = -1;
      if (t.length > 0) {
        this._calendarView.setReceivedProduct(a, `${this.getImageGalleryUrl()}${t}`);
      } else {
        if (r.length > 0) {
          this._calendarView.setReceivedProduct(a);
          this.requestIconFromRoomEngine(this._calendarView, r);
        }
      }
    }
  }
  requestIconFromRoomEngine(e, t) {
    let r = null;
    let a = this._sessionDataManager?.getFloorItemDataByName(t) ?? null;
    if (a != null) {
      r = this._roomEngine?.getFurnitureIcon(a.id, e) ?? null;
    } else {
      a = this._sessionDataManager?.getWallItemDataByName(t) ?? null;
      if (a != null) {
        r = this._roomEngine?.getWallItemIcon(a.id, e) ?? null;
      }
    }
    if (r?.data != null) {
      e.imageReady(r.id, r.data);
    }
    return r;
  }
  showCalendar() {
    if (this._calendarView == null && this._calendarData != null && this._windowManager != null) {
      this._calendarView = new CalendarView(this, this._windowManager);
    }
  }
  getImageGalleryUrl() {
    return this.getProperty("image.library.url");
  }
};
