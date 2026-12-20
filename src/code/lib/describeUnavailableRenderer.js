async function describeUnavailableRenderer(requestedRenderer, options) {
  let lines = [
    `Requested renderer: ${requestedRenderer}`,
    `Secure context: ${globalThis.isSecureContext}`,
    `User agent: ${navigator.userAgent}`,
    "Fresh backend checks after initialization failure (Pixi may cache its own results):",
  ];
  try {
    let context = document
      .createElement("canvas")
      .getContext("webgl", {
        stencil: true,
        failIfMajorPerformanceCaveat: options.failIfMajorPerformanceCaveat ?? false,
      });
    let stencil = context?.getContextAttributes()?.stencil ?? false;
    lines.push(
      context == null
        ? "WebGL: no context returned"
        : `WebGL: context created; stencil=${stencil}; contextLost=${context.isContextLost()}`,
    );
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch (error) {
    lines.push(`WebGL: ${graphicsErrorMessage(error)}`);
  }
  try {
    if (navigator.gpu == null) lines.push("WebGPU: navigator.gpu unavailable");
    else {
      let adapter = await graphicsProbeWithTimeout(navigator.gpu.requestAdapter(), "requestAdapter");
      if (adapter == null) lines.push("WebGPU: requestAdapter returned null");
      else {
        let info = adapter.info;
        lines.push(
          `WebGPU adapter: ${[info.vendor, info.architecture, info.device].filter(Boolean).join(" ") || "unknown"}`,
        );
        (await graphicsProbeWithTimeout(adapter.requestDevice(), "requestDevice")).destroy();
        lines.push("WebGPU: requestDevice succeeded; rendering not checked");
      }
    }
  } catch (error) {
    lines.push(`WebGPU: ${graphicsErrorMessage(error)}`);
  }
  return lines.join(`
`);
}
__name(describeUnavailableRenderer, "describeUnavailableRenderer");
function graphicsProbeWithTimeout(probe, label) {
  let timeoutId;
  return Promise.race([
    probe,
    new Promise((resolve, reject) => {
      timeoutId = setTimeout(() => reject(new Error(`${label} timed out after 3 seconds`)), 3e3);
    }),
  ]).finally(() => clearTimeout(timeoutId));
}
__name(graphicsProbeWithTimeout, "graphicsProbeWithTimeout");
function graphicsErrorMessage(error) {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}
__name(graphicsErrorMessage, "graphicsErrorMessage");
function readRendererName(renderer) {
  if ("gl" in renderer) {
    let gl = renderer.gl;
    let extension = gl.getExtension("WEBGL_debug_renderer_info");
    let parameter = gl.getParameter(extension?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    return typeof parameter == "string" && parameter.length > 0 ? parameter : null;
  }
  if ("gpu" in renderer) {
    let info = renderer.gpu.adapter.info;
    return info == null
      ? null
      : info.description || [info.vendor, info.architecture, info.device].filter(Boolean).join(" ") || null;
  }
  return null;
}
__name(readRendererName, "readRendererName");
function showRendererFallbackNotice() {
  let host = RendererSettings.host;
  if (host == null || host.backend === "canvas" || host.preference === host.backend) return;
  let element = document.createElement("div");
  element.setAttribute("role", "status");
  element.style.cssText =
    "position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:10000;max-width:90vw;padding:12px;background:#222;color:white;font:14px sans-serif;border:1px solid #aaa;border-radius:6px";
  element.append(
    `${rendererBackendLabels[host.preference]} is unavailable. Using ${rendererBackendLabels[host.backend]} for this session. `,
  );
  let element2 = document.createElement("button");
  element2.textContent = "OK";
  element2.addEventListener("click", () => element.remove());
  element.append(element2);
  document.body.append(element);
}
__name(showRendererFallbackNotice, "showRendererFallbackNotice");
