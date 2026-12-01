function getAirApplicationVersion() {
  return airDesktopHost?.application?.versionNumber ?? null;
}
__name(getAirApplicationVersion, "getAirApplicationVersion");
