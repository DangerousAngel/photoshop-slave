#target photoshop
/* PhotoshopSlave Watcher — installs a persistent folder watcher.
   Run this ONCE from Photoshop (File > Scripts > Browse).
   It will auto-execute any .jsx file dropped into ~/PhotoshopSlave/ToPhotoshop/
   and write the result back to ~/PhotoshopSlave/FromPhotoshop/.
*/

var slaveFolder = Folder(Folder.userData + "/../PhotoshopSlave");
if (!slaveFolder.exists) slaveFolder = Folder(Folder.home + "/PhotoshopSlave");
var toFolder = new Folder(slaveFolder.fsName + "/ToPhotoshop");
var fromFolder = new Folder(slaveFolder.fsName + "/FromPhotoshop");
if (!toFolder.exists) toFolder.create();
if (!fromFolder.exists) fromFolder.create();

// Remove any existing watcher first
try { app.notifiers.remove('"PhotoshopSlave"'); } catch(e) {}
app.notifiers.add("FMnodeCreated", new File(toFolder.fsName + "/__watch__"), "");

// Polling-based fallback (more reliable across versions):
(function() {
    var processed = {};
    function poll() {
        try {
            var files = toFolder.getFiles("*.jsx");
            for (var i = 0; i < files.length; i++) {
                var f = files[i];
                if (processed[f.fsName]) continue;
                processed[f.fsName] = true;
                try {
                    var code = f.read();
                    var result = eval(code);
                    var out = new File(fromFolder.fsName + "/" + f.name.replace(/\.jsx$/, ".txt"));
                    out.open("w");
                    out.write(String(result == null ? "OK" : result));
                    out.close();
                } catch(err) {
                    var errFile = new File(fromFolder.fsName + "/" + f.name.replace(/\.jsx$/, ".err.txt"));
                    errFile.open("w");
                    errFile.write("Error: " + err.message + "\nLine: " + err.line);
                    errFile.close();
                }
                try { f.remove(); } catch(e) {}
            }
        } catch(e) {}
        $.sleep(1000);
        poll();
    }
    // Run once immediately, then schedule via app.notifiers won't loop — so we use a timeout
    poll();
})();

alert("PhotoshopSlave watcher installed.\nDrop .jsx files into:\n" + toFolder.fsName);
