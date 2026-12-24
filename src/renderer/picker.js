const sourcesEl = document.querySelector('#sources');
const refresh = document.querySelector('#refresh');
document.querySelector('#accessibility-settings').addEventListener('click', () => window.pip.openAccessibilitySettings());

async function loadSources() {
  sourcesEl.innerHTML = '<div class="loading">Looking for open windows…</div>';
  try {
    const result = await window.pip.listSources();
    const sources = result.sources ?? [];
    if (result.error) {
      sourcesEl.innerHTML = `<div class="loading">Window capture failed: ${result.error}</div>`;
      if (result.screenAccess !== 'granted') {
        const permissionButton = document.createElement('button');
        permissionButton.className = 'source-card permission-card';
        permissionButton.innerHTML = '<span class="source-meta"><span class="source-name">Allow Screen Recording</span><span class="source-kind">Open macOS Privacy &amp; Security settings</span></span>';
        permissionButton.addEventListener('click', () => window.pip.openScreenRecordingSettings());
        sourcesEl.appendChild(permissionButton);
      }
      return;
    }
    const filtered = sources.filter((source) => source.name && source.name !== 'WhatsApp PiP' && source.name !== 'PiP');
    sourcesEl.innerHTML = '';
    document.querySelector('#source-count').textContent = `${filtered.length} found`;
    if (result.screenAccess !== 'granted') {
      const warning = document.createElement('div');
      warning.className = 'loading';
      warning.textContent = `macOS Screen Recording access: ${result.screenAccess}. Windows may be listed while video capture is blocked.`;
      sourcesEl.appendChild(warning);
      const permissionButton = document.createElement('button');
      permissionButton.className = 'source-card permission-card';
      permissionButton.innerHTML = '<span class="source-meta"><span class="source-name">Open Screen Recording Settings</span><span class="source-kind">Enable WhatsApp PiP / Electron, then quit and reopen this app</span></span>';
      permissionButton.addEventListener('click', () => window.pip.openScreenRecordingSettings());
      sourcesEl.appendChild(permissionButton);
    }
    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'loading';
      empty.textContent = 'No windows found. Open an app, then refresh to try again.';
      sourcesEl.appendChild(empty);
    }
    filtered.forEach((source) => {
      const button = document.createElement('button');
      button.className = 'source-card';
      const isScreen = source.id.startsWith('screen:');
      button.innerHTML = `<img src="${source.thumbnail}" alt=""><span class="source-meta"><span class="source-name"></span><span class="source-kind">${isScreen ? 'FULL SCREEN · INCLUDES CALL WINDOWS' : 'APP WINDOW · CLICK TO PIN'}</span></span>`;
      button.querySelector('.source-name').textContent = source.name;
      button.addEventListener('click', () => window.pip.open(source.id));
      sourcesEl.appendChild(button);
    });
  } catch (error) { sourcesEl.textContent = `Unable to list windows: ${error instanceof Error ? error.message : String(error)}`; }
}
refresh.addEventListener('click', loadSources);
loadSources();
setInterval(() => { if (!document.hidden) void loadSources(); }, 5000);
