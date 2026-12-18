// Backup and restore for everything the gallery keeps in this browser.
// The file is built and saved on the device; nothing is uploaded anywhere.
(function (global) {
  "use strict";

  var FORMAT = "kamal-apps-backup";
  var VERSION = 1;
  var MAX_BACKUP_BYTES = 10 * 1024 * 1024;

  function validateFileSize(file) {
    if (!file || typeof file.size !== "number" || !isFinite(file.size) || file.size < 0) {
      return "Choose a valid backup file.";
    }
    if (file.size > MAX_BACKUP_BYTES) return "Backup files must be 10 MB or smaller.";
    return null;
  }

  function collect(storage) {
    var data = {};
    var count = 0;
    for (var i = 0; i < storage.length; i += 1) {
      var key = storage.key(i);
      if (key === null) continue;
      var value = storage.getItem(key);
      if (value === null) continue;
      data[key] = value;
      count += 1;
    }
    return {
      format: FORMAT,
      version: VERSION,
      exportedAt: new Date().toISOString(),
      entries: count,
      data: data
    };
  }

  function validate(payload) {
    if (!payload || typeof payload !== "object") return "That file is not a backup.";
    if (payload.format !== FORMAT) return "That file was not made by this page.";
    if (payload.version !== VERSION) return "That backup was made by a different version of this page.";
    if (!payload.data || typeof payload.data !== "object") return "That backup has no data in it.";
    var keys = Object.keys(payload.data);
    if (!keys.length) return "That backup has no data in it.";
    for (var i = 0; i < keys.length; i += 1) {
      if (typeof payload.data[keys[i]] !== "string") {
        return "That backup is damaged (entry " + keys[i] + ").";
      }
    }
    return null;
  }

  function summarize(payload) {
    var keys = Object.keys(payload.data || {});
    var bytes = 0;
    for (var i = 0; i < keys.length; i += 1) bytes += keys[i].length + payload.data[keys[i]].length;
    return { entries: keys.length, bytes: bytes };
  }

  function apply(storage, payload) {
    var problem = validate(payload);
    if (problem) throw new Error(problem);
    var keys = Object.keys(payload.data);
    var previous = {};
    var previousKeys = [];
    for (var i = 0; i < storage.length; i += 1) {
      var existingKey = storage.key(i);
      if (existingKey === null) continue;
      previousKeys.push(existingKey);
      previous[existingKey] = storage.getItem(existingKey);
    }

    try {
      // A restore is a replacement, not a merge. Remove stale app data too.
      for (var j = 0; j < previousKeys.length; j += 1) {
        storage.removeItem(previousKeys[j]);
      }
      for (var k = 0; k < keys.length; k += 1) {
        storage.setItem(keys[k], payload.data[keys[k]]);
      }
    } catch (error) {
      // Best-effort rollback if quota/security errors interrupt the write.
      try {
        var currentKeys = [];
        for (var n = 0; n < storage.length; n += 1) {
          var currentKey = storage.key(n);
          if (currentKey !== null) currentKeys.push(currentKey);
        }
        for (var m = 0; m < currentKeys.length; m += 1) storage.removeItem(currentKeys[m]);
        for (var p = 0; p < previousKeys.length; p += 1) {
          storage.setItem(previousKeys[p], previous[previousKeys[p]]);
        }
      } catch (rollbackError) {
        throw new Error("Restore failed and automatic rollback was incomplete. Keep your original backup file. " + error.message);
      }
      throw new Error("Restore failed; your previous browser data was restored. " + error.message);
    }
    return keys.length;
  }

  function plural(count, word) {
    return count + " " + word + (count === 1 ? "" : "s");
  }

  function fileName(date) {
    var d = date || new Date();
    function pad(n) { return n < 10 ? "0" + n : String(n); }
    return "apps-backup-" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + ".json";
  }

  global.AppsBackup = {
    FORMAT: FORMAT,
    VERSION: VERSION,
    collect: collect,
    validate: validate,
    summarize: summarize,
    apply: apply,
    fileName: fileName,
    MAX_BACKUP_BYTES: MAX_BACKUP_BYTES,
    validateFileSize: validateFileSize
  };

  // --- page wiring -------------------------------------------------------
  if (typeof document === "undefined" || !document.getElementById) return;

  function $(id) { return document.getElementById(id); }

  function setStatus(text, kind) {
    var el = $("status");
    if (!el) return;
    el.textContent = text;
    el.className = "status" + (kind ? " " + kind : "");
  }

  function showSummary() {
    var box = $("current");
    if (!box) return;
    var payload = collect(global.localStorage);
    if (!payload.entries) {
      box.textContent = "Nothing is stored in this browser yet.";
      return;
    }
    var size = summarize(payload);
    box.textContent = plural(payload.entries, "saved item") + ", about " +
      Math.max(1, Math.round(size.bytes / 1024)) + " KB.";
  }

  function download() {
    var payload = collect(global.localStorage);
    if (!payload.entries) {
      setStatus("There is nothing to back up yet.", "warn");
      return;
    }
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = fileName();
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus("Saved " + plural(payload.entries, "item") + " to " + link.download + ".", "good");
  }

  var pending = null;

  function readFile(file) {
    pending = null;
    $("restoreBtn").disabled = true;
    $("preview").textContent = "";
    var sizeProblem = validateFileSize(file);
    if (sizeProblem) {
      setStatus(sizeProblem, "warn");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var payload;
      try {
        payload = JSON.parse(String(reader.result));
      } catch (error) {
        pending = null;
        $("restoreBtn").disabled = true;
        setStatus("That file is not readable JSON.", "warn");
        return;
      }
      var problem = validate(payload);
      if (problem) {
        pending = null;
        $("restoreBtn").disabled = true;
        setStatus(problem, "warn");
        return;
      }
      pending = payload;
      var size = summarize(payload);
      $("preview").textContent = plural(size.entries, "item") + ", about " +
        Math.max(1, Math.round(size.bytes / 1024)) + " KB, saved on " +
        (payload.exportedAt ? String(payload.exportedAt).slice(0, 10) : "an unknown date") + ".";
      $("restoreBtn").disabled = false;
      setStatus("Ready to restore. This replaces the saved data in this browser.", "warn");
    };
    reader.onerror = function () { setStatus("Could not read that file.", "warn"); };
    reader.readAsText(file);
  }

  function restore() {
    if (!pending) return;
    try {
      var count = apply(global.localStorage, pending);
      pending = null;
      $("restoreBtn").disabled = true;
      $("preview").textContent = "";
      setStatus("Restored " + plural(count, "item") + ". Reload an app to see its data.", "good");
      showSummary();
    } catch (error) {
      setStatus(error.message, "warn");
    }
  }

  var exportBtn = $("exportBtn");
  var fileInput = $("fileInput");
  var restoreBtn = $("restoreBtn");
  if (exportBtn) exportBtn.addEventListener("click", download);
  if (fileInput) {
    fileInput.addEventListener("change", function () {
      if (fileInput.files && fileInput.files[0]) readFile(fileInput.files[0]);
    });
  }
  if (restoreBtn) {
    restoreBtn.disabled = true;
    restoreBtn.addEventListener("click", restore);
  }
  showSummary();
})(typeof window !== "undefined" ? window : globalThis);
