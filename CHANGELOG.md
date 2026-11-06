# Changelog — canopy/photos

## 2.0.0

- `pick` and `pickMultiple` resolve with `Native.Blob.Image` (canopy/native 0.2.0), the image
  handle every capability package shares (CONSOLIDATION W2-6).
- Removed `PhotoHandle`, `handleToInt`, `release`, `bitmap` and `bitmapHandle`, and the host
  modules' `release` method (Android and iOS); use `Native.Blob.release` / `Native.Blob.bitmap`.
- Dropped the canopy/virtual-dom dependency; requires canopy/native 0.2.0+.

**Migration:** `Photos.PhotoHandle` is now `Native.Blob.Image`. Replace `X.handleToInt h`
with `Native.Blob.toInt h`, `X.release h toMsg` with `Task.attempt toMsg (Native.Blob.release h)`,
`X.bitmap` / `X.bitmapHandle` with `Native.Blob.bitmap` / `Native.Blob.bitmapHandle`, and
`Image.adopt` with `Native.Blob.adopt`.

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
