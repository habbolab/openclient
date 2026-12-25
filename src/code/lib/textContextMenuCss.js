var textContextMenuCss = `
  .text-context-menu {
    position: fixed;
    inset: auto;
    margin: 0;
    min-width: 154px;
    max-width: 100vw;
    max-height: 100vh;
    box-sizing: border-box;
    overflow: auto;
    padding: 3px 0;
    border: 1px solid #ccc;
    border-radius: 4px;
    background: #f7f7f7;
    color: #141414;
    box-shadow: 0 2px 6px #0005;
  }
  .text-context-menu button {
    display: block;
    width: 100%;
    padding: 4px 14px;
    border: 0;
    background: transparent;
    color: inherit;
    font: 12px system-ui, sans-serif;
    text-align: start;
  }
  .text-context-menu button:disabled { color: #767676; }
  .text-context-menu button:enabled:hover,
  .text-context-menu button:focus-visible { background: #dce8f8; }
`;
