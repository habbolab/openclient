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
  static instantiate(displayObjectContainer, setupFlags, errorReporter = null, startupArguments = null) {
    if (this._instance == null) {
      this._instance = new CoreComponentContext(
        displayObjectContainer,
        errorReporter ?? new DefaultCoreErrorReporter(),
        setupFlags,
        startupArguments,
      );
    }
    return this._instance;
  }
  static registerInstance(instance) {
    this._instance = instance;
  }
  static error(message, critical, category = -1, error = null) {
    this._instance?.error(message, critical, category, error);
  }
  static warning(message) {
    this._instance?.warning(message);
  }
  static debug(message) {
    this._instance?.debug(message);
  }
  static _rbf0f706b66f175(message, category, error = null) {
    this._instance?.error(message, true, category, error);
  }
  static purge() {
    this._instance?.purge();
  }
  static dispose() {
    this._instance?.dispose();
    this._instance = null;
  }
};
