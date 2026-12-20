function readWindowProperty(window, key) {
  let propertyHost = window;
  return (typeof propertyHost.getProperty == "function" ? propertyHost.getProperty(key) : window[key]) ?? null;
}
__name(readWindowProperty, "readWindowProperty");
