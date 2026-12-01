function clearNativeTextSurfaces() {
  for (let { surface: i } of nativeTextSurfaces.values()) i.width = i.height = 1;
  nativeTextSurfaces.clear();
  nativeTextSurfaceBytes = 0;
  nativeFontRevision++;
}
__name(clearNativeTextSurfaces, "clearNativeTextSurfaces");
