
  var Module = typeof Module !== 'undefined' ? Module : {};

  if (!Module.expectedDataFileDownloads) {
    Module.expectedDataFileDownloads = 0;
  }

  Module.expectedDataFileDownloads++;
  (function() {
    // Do not attempt to redownload the virtual filesystem data when in a pthread or a Wasm Worker context.
    if (Module['ENVIRONMENT_IS_PTHREAD'] || Module['$ww']) return;
    var loadPackage = function(metadata) {

      var PACKAGE_PATH = '';
      if (typeof window === 'object') {
        PACKAGE_PATH = window['encodeURIComponent'](window.location.pathname.toString().substring(0, window.location.pathname.toString().lastIndexOf('/')) + '/');
      } else if (typeof process === 'undefined' && typeof location !== 'undefined') {
        // web worker
        PACKAGE_PATH = encodeURIComponent(location.pathname.toString().substring(0, location.pathname.toString().lastIndexOf('/')) + '/');
      }
      var PACKAGE_NAME = 'qemu-system-arm.data';
      var REMOTE_PACKAGE_BASE = 'qemu-system-arm.data';
      if (typeof Module['locateFilePackage'] === 'function' && !Module['locateFile']) {
        Module['locateFile'] = Module['locateFilePackage'];
        err('warning: you defined Module.locateFilePackage, that has been renamed to Module.locateFile (using your locateFilePackage for now)');
      }
      var REMOTE_PACKAGE_NAME = Module['locateFile'] ? Module['locateFile'](REMOTE_PACKAGE_BASE, '') : REMOTE_PACKAGE_BASE;
var REMOTE_PACKAGE_SIZE = metadata['remote_package_size'];

      function fetchRemotePackage(packageName, packageSize, callback, errback) {
        if (typeof process === 'object' && typeof process.versions === 'object' && typeof process.versions.node === 'string') {
          require('fs').readFile(packageName, function(err, contents) {
            if (err) {
              errback(err);
            } else {
              callback(contents.buffer);
            }
          });
          return;
        }
        var xhr = new XMLHttpRequest();
        xhr.open('GET', packageName, true);
        xhr.responseType = 'arraybuffer';
        xhr.onprogress = function(event) {
          var url = packageName;
          var size = packageSize;
          if (event.total) size = event.total;
          if (event.loaded) {
            if (!xhr.addedTotal) {
              xhr.addedTotal = true;
              if (!Module.dataFileDownloads) Module.dataFileDownloads = {};
              Module.dataFileDownloads[url] = {
                loaded: event.loaded,
                total: size
              };
            } else {
              Module.dataFileDownloads[url].loaded = event.loaded;
            }
            var total = 0;
            var loaded = 0;
            var num = 0;
            for (var download in Module.dataFileDownloads) {
            var data = Module.dataFileDownloads[download];
              total += data.total;
              loaded += data.loaded;
              num++;
            }
            total = Math.ceil(total * Module.expectedDataFileDownloads/num);
            if (Module['setStatus']) Module['setStatus'](`Downloading data... (${loaded}/${total})`);
          } else if (!Module.dataFileDownloads) {
            if (Module['setStatus']) Module['setStatus']('Downloading data...');
          }
        };
        xhr.onerror = function(event) {
          throw new Error("NetworkError for: " + packageName);
        }
        xhr.onload = function(event) {
          if (xhr.status == 200 || xhr.status == 304 || xhr.status == 206 || (xhr.status == 0 && xhr.response)) { // file URLs can return 0
            var packageData = xhr.response;
            callback(packageData);
          } else {
            throw new Error(xhr.statusText + " : " + xhr.responseURL);
          }
        };
        xhr.send(null);
      };

      function handleError(error) {
        console.error('package error:', error);
      };

      var fetchedCallback = null;
      var fetched = Module['getPreloadedPackage'] ? Module['getPreloadedPackage'](REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE) : null;

      if (!fetched) fetchRemotePackage(REMOTE_PACKAGE_NAME, REMOTE_PACKAGE_SIZE, function(data) {
        if (fetchedCallback) {
          fetchedCallback(data);
          fetchedCallback = null;
        } else {
          fetched = data;
        }
      }, handleError);

    function runWithFS() {

      function assert(check, msg) {
        if (!check) throw msg + new Error().stack;
      }
Module['FS_createPath']("/", "pack", true, true);

      /** @constructor */
      function DataRequest(start, end, audio) {
        this.start = start;
        this.end = end;
        this.audio = audio;
      }
      DataRequest.prototype = {
        requests: {},
        open: function(mode, name) {
          this.name = name;
          this.requests[name] = this;
          Module['addRunDependency'](`fp ${this.name}`);
        },
        send: function() {},
        onload: function() {
          var byteArray = this.byteArray.subarray(this.start, this.end);
          this.finish(byteArray);
        },
        finish: function(byteArray) {
          var that = this;
          // canOwn this data in the filesystem, it is a slide into the heap that will never change
          Module['FS_createDataFile'](this.name, null, byteArray, true, true, true);
          Module['removeRunDependency'](`fp ${that.name}`);
          this.requests[this.name] = null;
        }
      };

      var files = metadata['files'];
      for (var i = 0; i < files.length; ++i) {
        new DataRequest(files[i]['start'], files[i]['end'], files[i]['audio'] || 0).open('GET', files[i]['filename']);
      }

      function processPackageData(arrayBuffer) {
        assert(arrayBuffer, 'Loading data file failed.');
        assert(arrayBuffer.constructor.name === ArrayBuffer.name, 'bad input to processPackageData');
        var byteArray = new Uint8Array(arrayBuffer);
        var curr;
        // Reuse the bytearray from the XHR as the source for file reads.
          DataRequest.prototype.byteArray = byteArray;
          var files = metadata['files'];
          for (var i = 0; i < files.length; ++i) {
            DataRequest.prototype.requests[files[i].filename].onload();
          }          Module['removeRunDependency']('datafile_qemu-system-arm.data');

      };
      Module['addRunDependency']('datafile_qemu-system-arm.data');

      if (!Module.preloadResults) Module.preloadResults = {};

      Module.preloadResults[PACKAGE_NAME] = {fromCache: false};
      if (fetched) {
        processPackageData(fetched);
        fetched = null;
      } else {
        fetchedCallback = processPackageData;
      }

    }
    if (Module['calledRun']) {
      runWithFS();
    } else {
      if (!Module['preRun']) Module['preRun'] = [];
      Module["preRun"].push(runWithFS); // FS is not initialized yet, wait for it
    }

    }
    loadPackage({"files": [{"filename": "/pack/Image", "start": 0, "end": 6001152}, {"filename": "/pack/QEMU,cgthree.bin", "start": 6001152, "end": 6002002}, {"filename": "/pack/QEMU,tcx.bin", "start": 6002002, "end": 6003404}, {"filename": "/pack/README", "start": 6003404, "end": 6008579}, {"filename": "/pack/ast27x0_bootrom.bin", "start": 6008579, "end": 6024987}, {"filename": "/pack/bios-256k.bin", "start": 6024987, "end": 6287131}, {"filename": "/pack/bios-microvm.bin", "start": 6287131, "end": 6418203}, {"filename": "/pack/bios.bin", "start": 6418203, "end": 6549275}, {"filename": "/pack/edk2-aarch64-code.fd.bz2", "start": 6549275, "end": 8115038}, {"filename": "/pack/edk2-arm-code.fd.bz2", "start": 8115038, "end": 9685349}, {"filename": "/pack/edk2-arm-vars.fd.bz2", "start": 9685349, "end": 9685612}, {"filename": "/pack/edk2-i386-code.fd.bz2", "start": 9685612, "end": 11465616}, {"filename": "/pack/edk2-i386-secure-code.fd.bz2", "start": 11465616, "end": 13324282}, {"filename": "/pack/edk2-i386-vars.fd.bz2", "start": 13324282, "end": 13324472}, {"filename": "/pack/edk2-licenses.txt", "start": 13324472, "end": 13367375}, {"filename": "/pack/edk2-loongarch64-code.fd.bz2", "start": 13367375, "end": 14515758}, {"filename": "/pack/edk2-loongarch64-vars.fd.bz2", "start": 14515758, "end": 14515991}, {"filename": "/pack/edk2-riscv-code.fd.bz2", "start": 14515991, "end": 15812517}, {"filename": "/pack/edk2-riscv-vars.fd.bz2", "start": 15812517, "end": 15812752}, {"filename": "/pack/edk2-x86_64-code.fd.bz2", "start": 15812752, "end": 17720007}, {"filename": "/pack/edk2-x86_64-microvm.fd.bz2", "start": 17720007, "end": 19507251}, {"filename": "/pack/edk2-x86_64-secure-code.fd.bz2", "start": 19507251, "end": 21470243}, {"filename": "/pack/efi-e1000.rom", "start": 21470243, "end": 21629475}, {"filename": "/pack/efi-e1000e.rom", "start": 21629475, "end": 21788707}, {"filename": "/pack/efi-eepro100.rom", "start": 21788707, "end": 21947939}, {"filename": "/pack/efi-ne2k_pci.rom", "start": 21947939, "end": 22105635}, {"filename": "/pack/efi-pcnet.rom", "start": 22105635, "end": 22263331}, {"filename": "/pack/efi-rtl8139.rom", "start": 22263331, "end": 22424099}, {"filename": "/pack/efi-virtio.rom", "start": 22424099, "end": 22584867}, {"filename": "/pack/efi-vmxnet3.rom", "start": 22584867, "end": 22741539}, {"filename": "/pack/hppa-firmware.img", "start": 22741539, "end": 22909183}, {"filename": "/pack/hppa-firmware64.img", "start": 22909183, "end": 23115287}, {"filename": "/pack/kvmvapic.bin", "start": 23115287, "end": 23124503}, {"filename": "/pack/linuxboot.bin", "start": 23124503, "end": 23125527}, {"filename": "/pack/linuxboot_dma.bin", "start": 23125527, "end": 23127063}, {"filename": "/pack/meson.build", "start": 23127063, "end": 23129238}, {"filename": "/pack/multiboot.bin", "start": 23129238, "end": 23130262}, {"filename": "/pack/multiboot_dma.bin", "start": 23130262, "end": 23131286}, {"filename": "/pack/npcm7xx_bootrom.bin", "start": 23131286, "end": 23131958}, {"filename": "/pack/npcm8xx_bootrom.bin", "start": 23131958, "end": 23132630}, {"filename": "/pack/openbios-ppc", "start": 23132630, "end": 23809830}, {"filename": "/pack/openbios-sparc32", "start": 23809830, "end": 24191910}, {"filename": "/pack/openbios-sparc64", "start": 24191910, "end": 25785318}, {"filename": "/pack/opensbi-riscv32-generic-fw_dynamic.bin", "start": 25785318, "end": 26053630}, {"filename": "/pack/opensbi-riscv64-generic-fw_dynamic.bin", "start": 26053630, "end": 26326134}, {"filename": "/pack/palcode-clipper", "start": 26326134, "end": 26479862}, {"filename": "/pack/pnv-pnor.bin", "start": 26479862, "end": 26619126}, {"filename": "/pack/pvh.bin", "start": 26619126, "end": 26620662}, {"filename": "/pack/pxe-e1000.rom", "start": 26620662, "end": 26687734}, {"filename": "/pack/pxe-eepro100.rom", "start": 26687734, "end": 26749174}, {"filename": "/pack/pxe-ne2k_pci.rom", "start": 26749174, "end": 26810614}, {"filename": "/pack/pxe-pcnet.rom", "start": 26810614, "end": 26872054}, {"filename": "/pack/pxe-rtl8139.rom", "start": 26872054, "end": 26933494}, {"filename": "/pack/pxe-virtio.rom", "start": 26933494, "end": 26993910}, {"filename": "/pack/qboot.rom", "start": 26993910, "end": 27059446}, {"filename": "/pack/qemu-nsis.bmp", "start": 27059446, "end": 27213988}, {"filename": "/pack/qemu-nsis.ico", "start": 27213988, "end": 27218834}, {"filename": "/pack/qemu.rsrc", "start": 27218834, "end": 27353456}, {"filename": "/pack/qemu_logo.svg", "start": 27353456, "end": 27385903}, {"filename": "/pack/qemu_vga.ndrv", "start": 27385903, "end": 27404655}, {"filename": "/pack/rootfs.bin", "start": 27404655, "end": 35793263}, {"filename": "/pack/s390-ccw.img", "start": 35793263, "end": 35881087}, {"filename": "/pack/skiboot.lid", "start": 35881087, "end": 38474047}, {"filename": "/pack/slof.bin", "start": 38474047, "end": 39470231}, {"filename": "/pack/u-boot-sam460-20100605.bin", "start": 39470231, "end": 39994519}, {"filename": "/pack/u-boot.e500", "start": 39994519, "end": 40416239}, {"filename": "/pack/vgabios-ati.bin", "start": 40416239, "end": 40455663}, {"filename": "/pack/vgabios-bochs-display.bin", "start": 40455663, "end": 40484335}, {"filename": "/pack/vgabios-cirrus.bin", "start": 40484335, "end": 40523759}, {"filename": "/pack/vgabios-qxl.bin", "start": 40523759, "end": 40563183}, {"filename": "/pack/vgabios-ramfb.bin", "start": 40563183, "end": 40591855}, {"filename": "/pack/vgabios-stdvga.bin", "start": 40591855, "end": 40631279}, {"filename": "/pack/vgabios-virtio.bin", "start": 40631279, "end": 40670703}, {"filename": "/pack/vgabios-vmware.bin", "start": 40670703, "end": 40710127}, {"filename": "/pack/vgabios.bin", "start": 40710127, "end": 40749039}, {"filename": "/pack/vof-nvram.bin", "start": 40749039, "end": 40765423}, {"filename": "/pack/vof.bin", "start": 40765423, "end": 40768879}], "remote_package_size": 40768879});

  })();

