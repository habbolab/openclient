var FileReference = class extends EventDispatcher {
  static {
    __name(this, "FileReference");
  }
  save(byteArray, defaultFileName = "") {
    let bytes = Uint8Array.from(byteArray.toUint8Array());
    if (globalThis.__flashSaveFile != null) {
      this.dispatchSaveResult(globalThis.__flashSaveFile(bytes, defaultFileName));
      return;
    }
    if (typeof window < "u" && window.showSaveFilePicker != null) {
      this.dispatchSaveResult(
        window.showSaveFilePicker({ suggestedName: defaultFileName }).then(async (fileHandle) => {
          let writable = await fileHandle.createWritable();
          try {
            await writable.write(bytes);
            await writable.close();
          } catch (error) {
            throw (await writable.abort(), error);
          }
          return true;
        }),
      );
      return;
    }
    if (typeof document > "u") throw new Error("File saving requires a browser or native host.");
    let objectURL = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
    let element = document.createElement("a");
    element.href = objectURL;
    element.download = defaultFileName;
    element.hidden = true;
    document.body.appendChild(element);
    try {
      element.click();
    } finally {
      element.remove();
      setTimeout(() => URL.revokeObjectURL(objectURL), 0);
    }
  }
  dispatchSaveResult(saveResult) {
    saveResult.then(
      (saved) => this.dispatchEvent(new FlashEvent(saved ? FlashEvent.COMPLETE : FlashEvent.CANCEL)),
      (reason) => {
        if (reason instanceof DOMException && reason.name === "AbortError") {
          this.dispatchEvent(new FlashEvent(FlashEvent.CANCEL));
        } else {
          this.dispatchEvent(
            new IOErrorEvent(
              IOErrorEvent.IO_ERROR,
              false,
              false,
              reason instanceof Error ? reason.message : String(reason),
            ),
          );
        }
      },
    );
  }
};
