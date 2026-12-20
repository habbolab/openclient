var LibraryLoaderEvent = class LibraryLoaderEvent extends FlashEvent {
  constructor(type, status, bytesTotal, bytesLoaded, elapsedTime) {
    super(type, false, false);
    this.status = status;
    this.bytesTotal = bytesTotal;
    this.bytesLoaded = bytesLoaded;
    this.elapsedTime = elapsedTime;
  }
  static {
    __name(this, "LibraryLoaderEvent");
  }
  static LIBRARY_LOADER_EVENT_COMPLETE = "LIBRARY_LOADER_EVENT_COMPLETE";
  static LIBRARY_LOADER_EVENT_PROGRESS = "LIBRARY_LOADER_EVENT_PROGRESS";
  static LIBRARY_LOADER_EVENT_UNLOAD = "LIBRARY_LOADER_EVENT_UNLOAD";
  static LIBRARY_LOADER_EVENT_STATUS = "LIBRARY_LOADER_EVENT_STATUS";
  static LIBRARY_LOADER_EVENT_ERROR = "LIBRARY_LOADER_EVENT_ERROR";
  static LIBRARY_LOADER_EVENT_DEBUG = "LIBRARY_LOADER_EVENT_DEBUG";
  static LIBRARY_LOADER_EVENT_DISPOSE = "LIBRARY_LOADER_EVENT_DISPOSE";
  clone() {
    return new LibraryLoaderEvent(this.type, this.status, this.bytesTotal, this.bytesLoaded, this.elapsedTime);
  }
};
