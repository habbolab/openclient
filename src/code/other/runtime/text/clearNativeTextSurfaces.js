function clearNativeTextSurfaces() {
  for (let { surface } of nativeTextSurfaces.values()) surface.width = surface.height = 1;
  nativeTextSurfaces.clear();
  nativeTextSurfaceBytes = 0;
  nativeFontRevision++;
}
__name(clearNativeTextSurfaces, "clearNativeTextSurfaces");
