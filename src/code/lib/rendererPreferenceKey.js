var rendererPreferenceKey = "habbo.classic.graphics.renderer";
function readRendererPreference() {
  try {
    return localStorage.getItem(rendererPreferenceKey) === "webgpu" ? "webgpu" : "webgl";
  } catch {
    return "webgl";
  }
}
__name(readRendererPreference, "readRendererPreference");
async function initializeGraphicsApplication(i, e = readRendererPreference(), t) {
  let r = { ...i, webgl: { ...i.webgl, useBackBuffer: true } };
  let a = [e, e === "webgl" ? "webgpu" : "webgl", "canvas"];
  let s = [];
  for (let d of a) {
    let applicationExport = new ApplicationExport();
    try {
      await applicationExport.init({ ...r, preference: [d] });
    } catch (error) {
      applicationExport.renderer?.destroy();
      applicationExport.stage.destroy({ children: true });
      s.push(`${rendererBackendLabels[d]}: ${graphicsErrorMessage(error)}`);
      continue;
    }
    installRendererSettings(applicationExport, e, t);
    return applicationExport;
  }
  let o = await describeUnavailableRenderer(e, i);
  throw new Error(
    ["Could not initialize a graphics renderer.", ...s, o].join(`
`),
  );
}
__name(initializeGraphicsApplication, "initializeGraphicsApplication");
