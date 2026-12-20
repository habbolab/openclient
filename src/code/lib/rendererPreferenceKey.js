var rendererPreferenceKey = "habbo.classic.graphics.renderer";
function readRendererPreference() {
  try {
    return localStorage.getItem(rendererPreferenceKey) === "webgpu" ? "webgpu" : "webgl";
  } catch {
    return "webgl";
  }
}
__name(readRendererPreference, "readRendererPreference");
async function initializeGraphicsApplication(options, preferredRenderer = readRendererPreference(), reloadPage) {
  let baseOptions = { ...options, webgl: { ...options.webgl, useBackBuffer: true } };
  let rendererOrder = [preferredRenderer, preferredRenderer === "webgl" ? "webgpu" : "webgl", "canvas"];
  let errors = [];
  for (let rendererBackend of rendererOrder) {
    let applicationExport = new ApplicationExport();
    try {
      await applicationExport.init({ ...baseOptions, preference: [rendererBackend] });
    } catch (error) {
      applicationExport.renderer?.destroy();
      applicationExport.stage.destroy({ children: true });
      errors.push(`${rendererBackendLabels[rendererBackend]}: ${graphicsErrorMessage(error)}`);
      continue;
    }
    installRendererSettings(applicationExport, preferredRenderer, reloadPage);
    return applicationExport;
  }
  let unavailableMessage = await describeUnavailableRenderer(preferredRenderer, options);
  throw new Error(
    ["Could not initialize a graphics renderer.", ...errors, unavailableMessage].join(`
`),
  );
}
__name(initializeGraphicsApplication, "initializeGraphicsApplication");
