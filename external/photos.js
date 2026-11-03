// canopy/photos — external FFI shim.
//
// IMPORTANT: src/Photos.can does NOT `foreign import` this file. Every native call it makes
// goes through `Native.Module` (canopy/native's external/native-module.js): the generic
// __canopy_call ABI, module "Photos", methods pick/pickMultiple/release. The REAL work lives in the host
// module:
//   • Android: com.canopyhost.modules.PhotosModule  (Photo Picker via an ActivityResultLauncher
//              registered in MainActivity; on result, decode the content:// uri downsampled
//              through the blob bridge -> handle). Fallback: ACTION_OPEN_DOCUMENT.
//   • iOS:     the "Photos" NativeModule (PHPickerViewController + the CGImage<->Blob bridge)
//
// So this file is a THIN companion, kept for two reasons:
//   1. It documents, in one place, the JSON wire shapes the host module must speak — the
//      contract the PhotosModule.java <-> Photos.can pair agree on.
//   2. It provides the Node TEST-HARNESS mock so canopy/photos' pure logic can be exercised
//      off-device (mirrors native-module.js's CommonJS export, and image.js's mock). On
//      Hermes `module` is undefined and this whole block is skipped — the package behaves as
//      if this file were absent.
//
// THE WIRE CONTRACT (host module "Photos"):
//   pick     args {}              -> {image:<handle>, width, height}   (one picked photo,
//                                     decoded + downsampled into the blob registry)
//                                  -> err {code:"cancelled"}            (user dismissed picker)
//   pickMultiple args {}          -> {images:[{image:<handle>, width, height}, …]}  (batch;
//                                     each entry decoded like `pick`, refcount 1 each)
//                                  -> err {code:"cancelled"}            (dismissed / empty selection)
//   release  args {image:<handle>} -> null
// Binary NEVER appears here: only int handles + JSON. A handle names a Blob in the native
// BlobRegistry (canopy/native host/shared/cpp/CanopyBlobs.h). The result shape is the FIXED
// producer shape {image,width,height} — identical to canopy/image's decode, so a picked photo
// is a first-class image handle for any blob consumer.

// ----------------------------------------------------------------------------
// Node test-harness mock. Registers an in-memory "Photos" module on the same mock-native bus
// the canopy/native harness installs, so Photos.pick/release resolve without a device. Pixels
// are faked as {w,h} records keyed by a fake handle; the shapes match the wire contract above
// so the Canopy decoders are exercised for real.
//
// The mock "picks" a fixed 1024x768 image. To exercise the user-dismissed path, set
// bus.photosPickerCancels = true before driving pick (the harness toggles this per test).
// ----------------------------------------------------------------------------

function _Photos_installMock(bus) {
    // `bus` is harness/mock-native-modules.js's registry: bus.register(name, handler) where
    // handler(method, args, resolve) and resolve(errJson, resultJson) mirrors __canopy_resolve.
    var blobs = Object.create(null);
    var nextHandle = 1;

    function put(w, h) { var id = nextHandle++; blobs[id] = { w: w, h: h }; return id; }

    bus.register('Photos', function (method, args, resolve) {
        try {
            switch (method) {
                case 'pick': {
                    if (bus.photosPickerCancels) {
                        return resolve(JSON.stringify({ code: 'cancelled', message: 'picker dismissed' }), '');
                    }
                    var h = put(1024, 768);
                    return resolve('', JSON.stringify({ image: h, width: 1024, height: 768 }));
                }
                case 'pickMultiple': {
                    // Mock "picks" bus.photosPickCount images (default 3), all 1024x768.
                    if (bus.photosPickerCancels) {
                        return resolve(JSON.stringify({ code: 'cancelled', message: 'picker dismissed' }), '');
                    }
                    var n = typeof bus.photosPickCount === 'number' ? bus.photosPickCount : 3;
                    var images = [];
                    for (var i = 0; i < n; i++) {
                        images.push({ image: put(1024, 768), width: 1024, height: 768 });
                    }
                    return resolve('', JSON.stringify({ images: images }));
                }
                case 'release':
                    delete blobs[args.image];
                    return resolve('', 'null');
                default:
                    return resolve(JSON.stringify({ code: 'module_not_found', message: 'Photos.' + method }), '');
            }
        } catch (e) {
            return resolve(JSON.stringify({ code: 'rejected', message: String(e) }), '');
        }
    });
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { installMock: _Photos_installMock };
}
