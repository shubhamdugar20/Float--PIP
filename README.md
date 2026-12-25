# Float

Float is a macOS picture-in-picture utility. Choose an open window and keep its live contents above your other work. The PiP hides while the selected window is active and returns when you switch away.

![Float window picker preview](./assets/float-picker-preview.png)

WhatsApp call shown in Float PiP while working in VS Code:

![WhatsApp video call in Float PiP over VS Code](./assets/whatsapp-pip-preview.png)

## Download

Download `Float-0.2.1-arm64.dmg` from the [latest GitHub Release](https://github.com/shubhamdugar20/Float--PIP/releases/latest). This build is for Apple Silicon Macs (M1 and later).

### Install on macOS

1. Download the DMG and open it.
2. Drag **Float** into **Applications**, then eject the mounted DMG.
3. Open Float from Applications. This build is not notarized, so macOS may block it with a message that Apple cannot verify it is free of malware.
4. To allow it, open Float once and dismiss the warning. Then open **Apple menu → System Settings → Privacy & Security** and scroll down to the **Security** section. Find the message that Float was blocked and click **Open Anyway**. Confirm **Open Anyway** in the next dialog, then launch Float again from Applications.
5. If **Open Anyway** is not shown, Control-click (or right-click) **Float.app** in Applications, choose **Open**, and confirm **Open**. Only do this if you trust the app and downloaded it from this repository's Releases page.
6. If macOS still says the app is damaged, and you trust this download, open Terminal and run `xattr -dr com.apple.quarantine /Applications/Float.app`, then try launching Float again. This removes macOS's download quarantine flag; it does not notarize the app or make an untrusted download safe.

Only bypass these warnings if you trust this app and obtained it from this repository's Releases page. macOS's warning is expected for this ad-hoc-signed, unnotarized build; it does not itself verify that the download is safe. Future releases should be Developer ID signed and notarized.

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

For signed public releases, configure a **Developer ID Application** certificate and Apple notarization credentials. Never commit signing certificates, API keys, or app-specific passwords.

## Known limitations

- Window visibility tracking relies on macOS accessibility information and may need permission approval.
- Screen capture and window-title behavior should be verified on each supported macOS version and app.
- Current packaged target is Apple Silicon (`arm64`); Intel builds use `npm run package:mac:x64`.

## License

This project is licensed under the MIT License; see [LICENSE](./LICENSE).
