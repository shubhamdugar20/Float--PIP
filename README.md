# Float

Float is a macOS picture-in-picture utility. Choose an open window and keep its live contents above your other work. The PiP hides while the selected window is active and returns when you switch away.

## Download

Download the latest **Float DMG** from the GitHub Releases page (link to be added when published). Open the DMG, drag Float to Applications, then eject the DMG and launch Float from Applications.

The current local builds are not signed or notarized. Public releases should be Developer ID signed and notarized before download links are shared.

## Permissions

Float needs **Screen & System Audio Recording** permission to display a selected window. It also uses macOS accessibility/Apple Events window information to hide PiP while the selected app is active. These permissions are used for the live preview and visibility behavior.

## Privacy

Float displays the selected window as a live stream. It does not save or upload video, read app contents for storage, or control the selected app. The selected window must remain open while PiP is active.

## Use

1. Open Float and select an app window or screen.
2. Drag the floating preview to move it; use the corner grip or resize control to change its size.
3. Switch back to the selected window to hide PiP; switch away to show it again.
4. Use the picker control to choose another source. Closing PiP returns to the picker.

## Build locally

```sh
npm ci
npm start
```

Create an unsigned local Apple Silicon DMG:

```sh
npm run package:mac:arm64
```

For public releases, first configure a **Developer ID Application** certificate and Apple notarization credentials as described in the release setup. Never commit signing certificates, API keys, or app-specific passwords.

## Known limitations

- Window visibility tracking relies on macOS accessibility information and may need permission approval.
- Screen capture and window-title behavior should be verified on each supported macOS version and app.
- Current packaged target is Apple Silicon (`arm64`); Intel builds use `npm run package:mac:x64`.

## License

No license has been selected yet. Until one is added, all rights are reserved; do not assume the source may be reused or redistributed.
