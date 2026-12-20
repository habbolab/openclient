function writeWindowProperty(window, key, value) {
  let propertyHost = window;
  if (typeof propertyHost.setProperty == "function") {
    propertyHost.setProperty(key, value);
    return;
  }
  window[key] = value;
}
__name(writeWindowProperty, "writeWindowProperty");
