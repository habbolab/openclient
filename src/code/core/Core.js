var Core = class {
  static {
    __name(this, "Core");
  }
  static CORE_SETUP_FRAME_UPDATE_SIMPLE = 0;
  static CORE_SETUP_FRAME_UPDATE_COMPLEX = 1;
  static CORE_SETUP_FRAME_UPDATE_PROFILER = 2;
  static CORE_SETUP_FRAME_UPDATE_EXPERIMENT = 4;
  static CORE_SETUP_FRAME_UPDATE_MASK = 15;
  static CORE_SETUP_DEBUG = 15;
  static ERROR_CATEGORY_DOWNLOAD_CONFIGURATION = 1;
  static ERROR_CATEGORY_DOWNLOAD_LIBRARY = 2;
  static ERROR_CATEGORY_DOWNLOAD_CRITICAL_ASSET = 3;
  static ERROR_CATEGORY_PREPARE_COMPONENT = 4;
  static ERROR_CATEGORY_COMPONENT_RESOURCE_LOAD_ERROR = 5;
  static ERROR_CATEGORY_INTERFACE_AVAILABILITY = 6;
  static ERROR_CATEGORY_PRODUCT_DATA = 7;
  static ERROR_CATEGORY_DOWNLOAD_LOCALIZATION = 8;
  static ERROR_CATEGORY_FINALIZE_PRELOADING = 9;
  static ERROR_CATEGORY_INITIALIZE_CORE = 10;
  static ERROR_CATEGORY_DOWNLOAD_FONT = 11;
  static ERROR_CATEGORY_FURNIDATA_DOWNLOAD = 12;
  static ERROR_CATEGORY_DOWNLOAD_EXTERNAL_VARIABLES = 20;
  static ERROR_CATEGORY_DOWNLOAD_EXTERNAL_VARIABLES_OVERRIDE = 21;
  static ERROR_CATEGORY_COMMMUNICATION_INIT = 29;
  static ERROR_CATEGORY_CONNECT_TO_PROXY = 30;
  static ERROR_UNCAUGHT_ERROR = 40;
  static ERROR_CATEGORY_INTENTIONAL_DEBUG_CRASH = 99;
  static _instance = null;
  static get version() {
    return "0.0.3";
  }
  static get instance() {
    return this._instance;
  }
  static instantiate(displayObjectContainer, t, r = null, a = null) {
    if (this._instance == null) {
      this._instance = new CoreComponentContext(displayObjectContainer, r ?? new DefaultCoreErrorReporter(), t, a);
    }
    return this._instance;
  }
  static registerInstance(instance) {
    this._instance = instance;
  }
  static error(e, t, r = -1, error = null) {
    this._instance?.error(e, t, r, error);
  }
  static warning(e) {
    this._instance?.warning(e);
  }
  static debug(e) {
    this._instance?.debug(e);
  }
  static crash(e, t, error = null) {
    this._instance?.error(e, true, t, error);
  }
  static purge() {
    this._instance?.purge();
  }
  static dispose() {
    this._instance?.dispose();
    this._instance = null;
  }
};
