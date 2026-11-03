# canopy/photos

Pick photos from the device gallery (Android Photo Picker / iOS `PHPickerViewController`). Pixels are
decoded + downsampled natively into the `canopy/native` blob registry; only an opaque `PhotoHandle`
crosses into Canopy.

```canopy
Photos.pick Picked                 -- one image  -> Result NM.Error PhotoHandle
Photos.pickMultiple BatchPicked    -- many images -> Result NM.Error (List PhotoHandle)
Photos.release handle (always NoOp) -- free each handle when done
```

The host implementation is `com.canopyhost.modules.PhotosModule` (in canopy/native's host); the wire
contract and the Node test-harness mock are in `external/photos.js`. See `CHANGELOG.md`.

Develop locally with `canopy link ~/projects/canopy/photos` so the global cache points at this repo.
