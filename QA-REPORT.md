# Luna's Club — full debug and release QA report

## Summary

The remake was debugged against the actual project directory using static checks and automated Chromium browser tests. The original Luna SVG rig remains byte-for-byte identical to the supplied ZIP.

## Bugs fixed

1. **Final-candle click bubbling:** extinguishing the last candle could also trigger the cake's slice-feeding click handler. Candle clicks now stop propagation. Verified that extinguishing all 12 candles leaves the fed-slice count at zero until the user explicitly feeds Luna.
2. **Microphone resource cleanup:** leaving the cake page now stops active microphone tracks, cancels its animation/timer work, closes the audio context, and hides the meter. A permission request that resolves after navigation is also handled safely: the late stream is immediately stopped.
3. **Cake entrance race:** a previous entrance animation could complete after leaving and reopening the party, hiding the newly opened intro. Tween groups and the delayed stage entrance are now cancellable and protected by an animation token.
4. **Arcade game lifecycle:** leaving the Games route or changing game tabs now resets Treat Catch and Laser Chase to their playable start overlays instead of leaving a frozen in-progress screen.
5. **Fullscreen ownership:** Games fullscreen exit now checks which element actually owns fullscreen rather than relying on the route that has already changed.
6. **Star Map failures:** missing image URLs now render a clear in-card fallback explaining where the `photos/` folder belongs. All seven supplied photographs exist and load in the project.
7. **Mobile layout:** the cake music control is repositioned on narrow screens; the cake scene title is suppressed at very narrow widths to avoid colliding with the candle row; the Star Map no longer jumps its header out of view when a memory is selected.
8. **Footer spacing:** the small signature line now sits more comfortably above the floating navigation dock.

## Static checks

- `node --check` passes for `app.js`, `bgm.js`, `fx.js`, `luna-rig.js`, and `wardrobe.js`.
- `style.css` parses with no CSS syntax errors.
- `index.html` has no duplicate IDs.
- All 10 local script, stylesheet, icon, and manifest references found in the HTML resolve to files in the project.
- All seven Star Map photo paths resolve to files in `photos/`.
- `manifest.json` parses successfully.
- `luna-rig.js` is byte-for-byte identical to the original supplied ZIP (SHA-256: `9e36a47d85dde9bf324897715818ee258a836032127662863da796dd6d47d69d`).
- The release ZIP passes `ZipFile.testzip()`.

## Browser tests (Chromium)

- Site boots on the Club route and renders the Luna SVG instances.
- Club accessories and cat interactions respond.
- All six wardrobe categories populate; the catalogue reports 62 items.
- Polaroid snapshot opens, produces a PNG preview, and exposes a PNG download.
- Treat Catch starts and accepts keyboard input.
- Knock Off completes its 7-item round and displays the result state.
- Laser Chase starts and registers a laser hit.
- All 12 constellation stars can be lit; all seven photos load; Star 12 signature appears.
- The mobile Star Map keeps its heading in view when a star is selected.
- Cake party opens with 12 candles, four flavour choices and six balloons; flavour switching, candle extinguishing, explicit feeding, relighting and balloon popping work.
- Final-candle extinguishing does not feed a slice automatically.
- Active microphone stream is stopped and its AudioContext closed when leaving Cake.
- A delayed microphone permission result after navigation has its stream stopped immediately.
- A deliberately missing photo renders the fallback card.
- Reopening Cake during an in-progress intro does not let a stale animation hide the new intro.
- Treat Catch and Laser Chase reset to the start screen after leaving and re-entering Games.
- Games fullscreen exits when navigating away.
- Responsive checks covered 20 route/viewport combinations: widths 320, 390, 768, and 1440 px across the four main routes (including two heights at 320 px). No horizontal overflow was detected.
- The full browser audit reported no page errors and no failed local asset requests (38 requests served).
- Final visual snapshots were captured at 1440×900 and 390×844 for Cake and Star Map.

## Limits of this test

- Browser automation used Chromium. It does not replace testing in Safari, Firefox, iOS Safari, or Android Chrome on physical devices.
- Microphone cleanup and delayed-permission behaviour were tested with a mocked media stream; actual microphone permission and blow detection still need a real-device test over HTTPS or localhost.
- Fullscreen behaviour was verified in Chromium automation; platform-specific fullscreen permissions can differ by browser and device.
- The live GitHub Pages repository was not modified. The ZIP must be uploaded to the repository root, with `photos/` beside `index.html`, before the deployed site can be rechecked.


## Birthday-section visual update (2026-12-27)

- Reworked the cake-party intro copy into a personalized moonlight birthday dedication.
- Updated the cake-stage headline to clearly celebrate Luna's first birthday.
- Added a warm dedication line to the cake controls area and refined the intro, title, footer, buttons, focus states, and reduced-motion styling.
- Existing candle, microphone, song, cake-feeding, flavour, balloon, and fireworks behaviours were left intact.
- `node --check app.js` passes; ZIP integrity and local asset checks are run on the release archive.

---

## Maintenance update — 2026-12-27

This release applies the first high-priority fixes identified in the full source audit.

### Changes made

1. **Candle row geometry:** the 12-candle row is inset by half a candle width on both sides relative to the 72%-width upper cake tier. This keeps the outer candle bodies inside the icing boundary at the responsive CSS sizes.
2. **Candle sequence cancellation:** automatic candle extinguishing now uses a sequence token and tracked timeout IDs. Relighting/rebuilding the cake or navigating away cancels pending callbacks, preventing stale callbacks from extinguishing freshly relit candles.
3. **Treat Catch rig cleanup:** dynamically created Luna SVG rigs are explicitly unmounted before their nodes are removed. `LunaRig.unmount()` clears scheduled rig timers and removes the SVG from the registry. The render loop also prunes detached SVGs as a defensive fallback.
4. **Background music preference:** an explicit BGM stop clears pending post-song resume intent. Natural song completion also clears the stale resume flag.
5. **Pointer cancellation:** candle swipe state is reset on pointer cancellation and window blur, avoiding a stuck swipe gesture if a pointer is interrupted.

### Checks performed for this release

- `node --check` passed for `app.js`, `bgm.js`, `luna-rig.js`, `fx.js`, and `wardrobe.js`.
- A Node VM regression test confirmed that turning BGM off during Happy Birthday and then stopping the song does not restart BGM.
- HTML contains 102 unique IDs; no duplicate IDs were found.
- All 10 local script, stylesheet, icon, and manifest references in the HTML resolve.
- All eight Star Map photo paths resolve, including `photos/pot-peek.webp`.
- `manifest.json` parses successfully.
- `style.css` parses successfully with `tinycss2`.
- Targeted source assertions confirmed candle-sequence cancellation, rig unmount/pruning, and BGM resume cancellation are present.
- ZIP integrity was checked with Python `zipfile.testzip()`.

### Not verified in this environment

A Chromium browser run was attempted but navigation was blocked by the environment with `ERR_BLOCKED_BY_ADMINISTRATOR`, including local HTTP and `file://` navigation. Therefore this release does not claim browser-level visual, touch, fullscreen, real-microphone, or cross-browser validation. The responsive candle geometry should still be visually checked on actual desktop and phone browsers.
