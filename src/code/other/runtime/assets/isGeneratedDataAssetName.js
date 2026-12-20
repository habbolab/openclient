function isGeneratedDataAssetName(name, libraryName) {
  return (
    name === "index" ||
    name === `${libraryName}_assets` ||
    name === `${libraryName}_logic` ||
    name === `${libraryName}_visualization` ||
    name === `${libraryName}_index`
  );
}
__name(isGeneratedDataAssetName, "isGeneratedDataAssetName");
