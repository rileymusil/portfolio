/**
 * Vision board gallery for rileymusil.com.
 *
 * Paste this into a new Google Apps Script project (script.google.com),
 * then Deploy > New deployment > Web app, "Execute as: Me" and
 * "Who has access: Anyone". Send the web app URL to add it to the site.
 *
 * Submitted boards go to Drive > "Vision board gallery" > "Waiting", which
 * only you can see. To show a board on the site, move it into "Approved".
 * To take one down, move it out of "Approved" or delete it. The site
 * refreshes its list every few minutes.
 */

var ROOT_NAME = "Vision board gallery";
var MAX_BYTES = 4 * 1024 * 1024;
var MAX_PER_HOUR = 60;
var LIST_LIMIT = 60;

function folders_() {
  var props = PropertiesService.getScriptProperties();
  var ids = props.getProperties();
  try {
    if (ids.waiting && ids.approved) {
      return {
        waiting: DriveApp.getFolderById(ids.waiting),
        approved: DriveApp.getFolderById(ids.approved),
      };
    }
  } catch (err) {
    // A folder was deleted. Make new ones below.
  }
  var root = DriveApp.createFolder(ROOT_NAME);
  var waiting = root.createFolder("Waiting");
  var approved = root.createFolder("Approved");
  props.setProperties({ waiting: waiting.getId(), approved: approved.getId() });
  return { waiting: waiting, approved: approved };
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function clean_(text, max) {
  return String(text || "")
    .replace(/[\u0000-\u001f<>]/g, "")
    .trim()
    .slice(0, max);
}

/* A visitor submits a board. */
function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.website) {
      return json_({ ok: true }); // Bots fill the hidden field.
    }
    if (body.consent !== true) {
      return json_({ ok: false, error: "consent" });
    }
    var match = /^data:image\/(jpeg|png);base64,(.+)$/.exec(body.image || "");
    if (!match) {
      return json_({ ok: false, error: "image" });
    }
    var bytes = Utilities.base64Decode(match[2]);
    if (bytes.length > MAX_BYTES) {
      return json_({ ok: false, error: "size" });
    }
    var cache = CacheService.getScriptCache();
    var hourKey = "count-" + Math.floor(Date.now() / 3600000);
    var count = Number(cache.get(hourKey) || 0);
    if (count >= MAX_PER_HOUR) {
      return json_({ ok: false, error: "busy" });
    }
    cache.put(hourKey, String(count + 1), 3600);

    var name = clean_(body.name, 40);
    var stamp = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      "yyyy-MM-dd HHmm",
    );
    var type = match[1] === "png" ? "image/png" : "image/jpeg";
    var blob = Utilities.newBlob(
      bytes,
      type,
      stamp + (name ? " - " + name : "") + (type === "image/png" ? ".png" : ".jpg"),
    );
    var file = folders_().waiting.createFile(blob);
    file.setDescription(name);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: "server" });
  }
}

/* The site asks for the approved boards. */
function doGet() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get("approved");
  if (cached) {
    return ContentService.createTextOutput(cached).setMimeType(
      ContentService.MimeType.JSON,
    );
  }
  var files = folders_().approved.getFiles();
  var boards = [];
  while (files.hasNext()) {
    var file = files.next();
    if (!/^image\//.test(file.getMimeType())) {
      continue;
    }
    if (file.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    }
    boards.push({
      id: file.getId(),
      name: clean_(file.getDescription(), 40),
      added: file.getLastUpdated().getTime(),
    });
  }
  boards.sort(function (a, b) {
    return b.added - a.added;
  });
  var text = JSON.stringify({ ok: true, boards: boards.slice(0, LIST_LIMIT) });
  cache.put("approved", text, 300);
  return ContentService.createTextOutput(text).setMimeType(
    ContentService.MimeType.JSON,
  );
}

/* Run this once from the editor to create the folders and grant access. */
function setup() {
  var f = folders_();
  Logger.log("Waiting: " + f.waiting.getUrl());
  Logger.log("Approved: " + f.approved.getUrl());
}
