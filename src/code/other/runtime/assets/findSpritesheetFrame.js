function findSpritesheetFrame(frames, libraryName, frameName, imageName) {
  let baseName = stripFileExtension(imageName);
  let candidates = [
    libraryName !== "" ? `${libraryName}_${frameName}` : "",
    baseName !== "" ? `${baseName}_${frameName}` : "",
    frameName,
  ];
  for (let candidate of candidates) {
    if (candidate === "") continue;
    let frame = frames[candidate];
    if (frame != null) return frame;
  }
  return null;
}
__name(findSpritesheetFrame, "findSpritesheetFrame");
