var HabboCampaigns = class extends Component {
  static {
    __name(this, "HabboCampaigns");
  }
  _calendarView = null;
  _pendingOpenDay = -1;
  _calendarInitialized = false;
  constructor(context, flags = 0, assetLibraryCollection = null) {
    super(context, flags, assetLibraryCollection);
  }
  get dependencies() {
    return super.dependencies.concat([
      new ComponentDependency(
        new IIDHabboCommunicationManager(),
        (communicationManager) => {
          this._communicationManager = communicationManager;
        },
        true,
      ),
      new ComponentDependency(new IIDSessionDataManager(), (sessionDataManager) => {
        this._sessionDataManager = sessionDataManager;
      }),
      new ComponentDependency(new IIDHabboWindowManager(), (windowManager) => {
        this._windowManager = windowManager;
      }),
      new ComponentDependency(new IIDHabboLocalizationManager(), (localizationManager) => {
        this._localizationManager = localizationManager;
      }),
      new ComponentDependency(new IIDHabboCatalog(), (catalog) => {
        this._catalog = catalog;
      }),
      new ComponentDependency(new IIDRoomEngine(), (roomEngine) => {
        this._roomEngine = roomEngine;
      }),
    ]);
  }
  initComponent() {
    let calendarDataCallback = __name(
      (event) => this.onCampaignCalendarDataMessageEvent(event),
      "onCampaignCalendarDataMessageEventCallback",
    );
    let doorOpenedCallback = __name(
      (event) => this.onCampaignCalendarDoorOpenedMessageEvent(event),
      "onCampaignCalendarDoorOpenedMessageEventCallback",
    );
    false;
    if (this._communicationManager != null) {
      this._calendarDataMessageEvent = new CampaignCalendarDataMessageEvent(calendarDataCallback);
      this._calendarDoorOpenedMessageEvent = new CampaignCalendarDoorOpenedMessageEvent(doorOpenedCallback);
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
  openPackage(pendingOpenDay) {
    this._pendingOpenDay = pendingOpenDay;
    false;
    if (this._calendarData != null) {
      this._communicationManager?.connection?.send(
        new OpenCampaignCalendarDoorComposer(this._calendarData.campaignName, pendingOpenDay),
      );
    }
  }
  openPackageAsStaff(pendingOpenDay) {
    this._pendingOpenDay = pendingOpenDay;
    false;
    if (this._calendarData != null) {
      this._communicationManager?.connection?.send(
        new OpenCampaignCalendarDoorAsStaffComposer(this._calendarData.campaignName, pendingOpenDay),
      );
    }
  }
  get linkPattern() {
    return "openView/";
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length >= 2 && parts[1] === "calendar") {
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
  onCampaignCalendarDataMessageEvent = __name((event) => {
    false;
    this._calendarData = event.getParser().cloneData();
  }, "onCampaignCalendarDataMessageEvent");
  onCampaignCalendarDoorOpenedMessageEvent = __name((event) => {
    let parser = event.getParser();
    if (parser.doorOpened) {
      this.showProductNotification(parser.productName ?? "", parser.customImage ?? "", parser.furnitureClassName ?? "");
    }
  }, "onCampaignCalendarDoorOpenedMessageEvent");
  showProductNotification(productName, customImage, furnitureClassName) {
    let productData = this._sessionDataManager?.getProductData(productName) ?? null;
    if (!(productData == null || this._calendarView == null || this._calendarData == null)) {
      this._calendarData.openedDays.push(this._pendingOpenDay);
      this._pendingOpenDay = -1;
      if (customImage.length > 0) {
        this._calendarView.setReceivedProduct(productData, `${this.getImageGalleryUrl()}${customImage}`);
      } else {
        if (furnitureClassName.length > 0) {
          this._calendarView.setReceivedProduct(productData);
          this.requestIconFromRoomEngine(this._calendarView, furnitureClassName);
        }
      }
    }
  }
  requestIconFromRoomEngine(unknownIHabboRoom1, furnitureClassName) {
    let icon = null;
    let itemData = this._sessionDataManager?.getFloorItemDataByName(furnitureClassName) ?? null;
    if (itemData != null) {
      icon = this._roomEngine?.getFurnitureIcon(itemData.id, unknownIHabboRoom1) ?? null;
    } else {
      itemData = this._sessionDataManager?.getWallItemDataByName(furnitureClassName) ?? null;
      if (itemData != null) {
        icon = this._roomEngine?.getWallItemIcon(itemData.id, unknownIHabboRoom1) ?? null;
      }
    }
    if (icon?.data != null) {
      unknownIHabboRoom1.imageReady(icon.id, icon.data);
    }
    return icon;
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
