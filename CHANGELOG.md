# Changelog — canopy/photos

## 1.0.0 (source recovered)

- Added `Photos.pickMultiple : (Result NM.Error (List PhotoHandle) -> msg) -> Cmd msg` — the
  multi-select Photo Picker. Each picked image is decoded + downsampled + EXIF-rotated host-side
  exactly like `pick`, and resolves as its own `PhotoHandle` (refcount 1 each; `release` every one).
  Dismissing the picker or selecting nothing fails with `Rejected` code `"cancelled"`.
  Wire shape: `pickMultiple {} -> {images:[{image,width,height}, …]}` (see `external/photos.js`,
  which also mocks it for the Node harness: `bus.photosPickCount`, default 3).
- This function previously existed only as an uncommitted edit inside the global package cache
  (`~/.canopy/packages/canopy/photos/1.0.0` was a real directory, not a link). It now lives in this
  repo and the cache entry is a `canopy link` symlink to it.

**Migration:** replace any inline
`NM.call "Photos" "pickMultiple" (Encode.object []) (Decode.field "images" …)` with
`Photos.pickMultiple`. Callers that still want raw `Int` handles can map with
`Result.map (List.map Photos.handleToInt)`.
