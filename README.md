# canopy/photos

Pick photos from the device gallery (Android Photo Picker / iOS `PHPickerViewController`). Pixels are
decoded + downsampled natively into the `canopy/native` blob registry; only a `Native.Blob.Image`
handle crosses into Canopy, the same type `canopy/image`, `canopy/inference`, `canopy/album` and
`canopy/share-image` use.

```canopy
Photos.pick Picked                 -- one image   -> Result NM.Error Blob.Image
Photos.pickMultiple BatchPicked    -- many images -> Result NM.Error (List Blob.Image)  (Android)
Task.attempt (\_ -> NoOp) (Native.Blob.release photo)   -- free each handle when done
Native.Blob.bitmap [ A.width 320, A.height 240 ] photo  -- draw it
```

The host implementation is `com.canopyhost.modules.PhotosModule` (in canopy/native's host); the wire
contract and the Node test-harness mock are in `external/photos.js`. See `CHANGELOG.md`.

Develop locally with `canopy link ~/projects/canopy/photos` so the global cache points at this repo.
