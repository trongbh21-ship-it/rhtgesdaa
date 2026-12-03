(function () {
  'use strict';

  /* =========================================================================
   * 🔑 CẤU HÌNH KEY, BOT TELEGRAM & THÔNG TIN TÁC GIẢ
   * ========================================================================= */
  var _AUTHOR_NAME_1262  = 'Trần Nam';
  var _ZALO_CONTACT_5442 = '0388420957';

  // Bot Telegram chạy trực tiếp trong file (cú pháp: getkey"30" hoặc getkey 30)
  var _TG_BOT_TOKEN_3025 = '9114170629:AAFuqgKnQTThTHBfwqaqK6hQjbCN8sYOdbU';
  // Để trống [] = tự động nhận người đầu tiên nhắn getkey làm Admin (và lưu lại),
  // hoặc điền sẵn Chat ID Telegram của Admin, ví dụ: [123456789]
  var _ADMIN_TG_IDS_6047 = [];
  var _KEY_SIGN_SECRET_2651 = 'TRANNAM_L4M_SECRET_2026_@VIP';

  // Danh sách Key vĩnh viễn cố định trong file
  var _DANH_SACH_KEY_7965 = [
    'TRANNAM-VIP-2026',
    'TRANNAM-KEY-001',
    'TRANNAM-KEY-002',
    'TRANNAM-KEY-003',
    'TRANNAM-KEY-004',
    'TRANNAM-KEY-005',
    'TRANNAM-PRO-999'
  ];

  var _STORAGE_KEY_4106          = 'l4m_trannam_saved_key';
  var _STORAGE_TG_OFFSET_4487    = 'l4m_tg_bot_offset';
  var _STORAGE_TG_ADMINS_1765    = 'l4m_tg_bot_admins';
  var _STORAGE_TG_KEYS_3019      = 'l4m_tg_generated_keys';
  var _STORAGE_REVOKED_KEYS_7137 = 'l4m_tg_revoked_keys';
  var _STORAGE_BOT_LOCK_2057     = 'l4m_tg_bot_leader_lock';
  /* ========================================================================= */

  var _pageWin_1461 = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;

  var _MAX_RETRY_4357 = 5,
      WRAPPER_TIMEOUT = 60000,
      GUIDE_TIMEOUT = 10000,
      LOAD_TIMEOUT = 30000,
      REQ_TIMEOUT = 25000,
      CAPTCHA_TIMEOUT = 300000,
      DEFAULT_API_HOST = 'https://s1.link4m.app',
      SCRIPT_VER = '2.7';

  try {
    var _gmInfo_343 = typeof GM_info !== 'undefined' ? GM_info : (typeof GM !== 'undefined' && GM && GM.info ? GM.info : null),
        ver = gmInfo && gmInfo.script ? gmInfo.script.version : '';
    if (typeof ver === 'string' && ver) SCRIPT_VER = ver;
  } catch (e) {}

  var _initialUrl_1642 = '',
      currentTargetUrl = '',
      needGoogleRef = false,
      isRunning = false,
      isOcrRunning = false,
      isReady = false,
      isLicenseValid = false,
      activeLicenseInfo = null,
      unlockResolvers = [],
      TAB_ID = 'tab_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now();

  /* ================= LƯU TRỮ DÙNG CHUNG (GM + LOCALSTORAGE) ================= */
  function readStore(key, fallback) {
    var _val_9095 = null;
    try {
      if (typeof GM_getValue === 'function') val = GM_getValue(key, null);
    } catch (e) {}
    if (val === null || val === undefined || val === '') {
      try { val = localStorage.getItem(key); } catch (e) {}
    }
    return (val === null || val === undefined || val === '') ? fallback : val;
  }

  function writeStore(key, val) {
    try {
      if (typeof GM_setValue === 'function') GM_setValue(key, val);
    } catch (e) {}
    try { localStorage.setItem(key, String(val)); } catch (e) {}
  }

  function readJsonStore(key, fallback) {
    var _raw_921 = readStore(key, '');
    if (!raw) return fallback;
    if (typeof raw === 'object') return raw;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }

  function writeJsonStore(key, obj) {
    writeStore(key, JSON.stringify(obj));
  }

  /* ================= HỆ THỐNG KEY & XÁC THỰC CHỮ KÝ ================= */
  function computeKeySig(payload) {
    var _str_3321 = KEY_SIGN_SECRET + '|' + payload,
        h1 = 0x811c9dc5,
        h2 = 0x1b873593;
    for (var _i_2095 = 0; i < str.length; i++) {
      var _ch_8456 = str.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (ch + i);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    var _part1_6448 = ((h1 >>> 0) % 1679616).toString(36).toUpperCase();
    var _part2_8037 = ((h2 >>> 0) % 1679616).toString(36).toUpperCase();
    while (part1.length < 4) part1 = '0' + part1;
    while (part2.length < 4) part2 = '0' + part2;
    return part1.slice(0, 4) + part2.slice(0, 4);
  }

  function generateSignedKey(daysNum) {
    var _days_1521 = Math.max(0.01, parseFloat(daysNum) || 1);
    var _durationMs_3763 = Math.round(days * 86400000);
    var _expireAt_4813 = Date.now() + durationMs;
    var _expMin_2924 = Math.floor(expireAt / 60000);
    var _expB36_6457 = expMin.toString(36).toUpperCase();
    var _dayTag_8145 = String(days).replace('.', '_') + 'D';
    var _nonce_7808 = Math.random().toString(36).substring(2, 6).toUpperCase();
    while (nonce.length < 4) nonce += 'X';
    var _sig_8010 = computeKeySig(dayTag + ':' + expB36 + ':' + nonce);
    var _fullKey_1146 = 'TN-' + dayTag + '-' + expB36 + '-' + nonce + '-' + sig;
    return {
      key: fullKey,
      days: days,
      expireAt: expMin * 60000
    };
  }

  function formatRemainingTime(ms) {
    if (ms <= 0) return 'Đã hết hạn';
    var _totalMin_1172 = Math.floor(ms / 60000);
    var _d_1706 = Math.floor(totalMin / 1440);
    var _h_4846 = Math.floor((totalMin % 1440) / 60);
    var _m_4055 = totalMin % 60;
    if (d > 0) return d + ' ngày ' + h + ' giờ';
    if (h > 0) return h + ' giờ ' + m + ' phút';
    return Math.max(1, m) + ' phút';
  }

  function formatDateTimeVN(ts) {
    var _d_1096 = new Date(ts);
    function p(n) { return n < 10 ? '0' + n : '' + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' +
           p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  function readSavedKey() {
    return String(readStore(STORAGE_KEY, '')).trim();
  }

  function saveValidKey(k) {
    writeStore(STORAGE_KEY, k);
  }

  function checkKeyDirect(rawKey) {
    var _input_2095 = String(rawKey || '').trim().toUpperCase();
    if (!input) {
      return { ok: false, msg: 'Vui lòng nhập Key để mở khóa!' };
    }

    var _revoked_492 = readJsonStore(STORAGE_REVOKED_KEYS, []);
    if (Array.isArray(revoked) && revoked.indexOf(input) !== -1) {
      return { ok: false, msg: 'Key này đã bị Admin thu hồi!' };
    }

    for (var _i_7151 = 0; i < DANH_SACH_KEY.length; i++) {
      var _validItem_8082 = String(DANH_SACH_KEY[i] || '').trim().toUpperCase();
      if (validItem && input === validItem) {
        return { ok: true, key: validItem, permanent: true, label: 'VIP Vĩnh viễn' };
      }
    }

    var _m_2362 = /^TN-([0-9_]+D)-([0-9A-Z]+)-([0-9A-Z]{4})-([0-9A-Z]{8})$/.exec(input);
    if (m) {
      var _dayTag_2082 = m[1],
          expB36 = m[2],
          nonce = m[3],
          sig = m[4],
          expectedSig = computeKeySig(dayTag + ':' + expB36 + ':' + nonce);

      if (sig === expectedSig) {
        var _expMin_8056 = parseInt(expB36, 36);
        var _expireAt_9560 = expMin * 60000;
        var _rem_2901 = expireAt - Date.now();
        if (rem <= 0) {
          return {
            ok: false,
            msg: 'Key đã hết hạn lúc ' + formatDateTimeVN(expireAt) + '! Liên hệ Zalo ' + ZALO_CONTACT + ' để gia hạn.'
          };
        }
        return {
          ok: true,
          key: input,
          permanent: false,
          expireAt: expireAt,
          label: 'Còn ' + formatRemainingTime(rem)
        };
      }
    }

    return {
      ok: false,
      msg: 'Key không đúng! Liên hệ Zalo ' + ZALO_CONTACT + ' để mua Key.'
    };
  }

  function applyLicenseState(unlocked, info) {
    isLicenseValid = !!unlocked;
    activeLicenseInfo = info || null;
    if (ui.keygate) ui.keygate.style.display = isLicenseValid ? 'none' : 'flex';
    if (ui.iform) ui.iform.style.display = isLicenseValid ? 'flex' : 'none';
    if (ui.resetKeyBtn) ui.resetKeyBtn.style.display = isLicenseValid ? 'inline-block' : 'none';
    if (ui.keyBadge) {
      if (isLicenseValid && activeLicenseInfo && activeLicenseInfo.label) {
        ui.keyBadge.textContent = '🔑 ' + activeLicenseInfo.label;
        ui.keyBadge.style.display = 'inline-block';
      } else {
        ui.keyBadge.style.display = 'none';
      }
    }
    if (isLicenseValid) {
      while (unlockResolvers.length > 0) {
        var _fn_897 = unlockResolvers.shift();
        try { fn(); } catch (e) {}
      }
    }
  }

  function waitForKeyUnlock() {
    if (isLicenseValid) return Promise.resolve();
    return new Promise(function (resolve) {
      unlockResolvers.push(resolve);
    });
  }

  /* ================= BOT TELEGRAM CHẠY TRỰC TIẾP TRONG FILE ================= */
  function tgApiCall(method, params) {
    if (!TG_BOT_TOKEN || TG_BOT_TOKEN.indexOf(':') === -1) {
      return Promise.reject(new Error('Thiếu TG_BOT_TOKEN'));
    }
    var _url_9496 = 'https://api.telegram.org/bot' + TG_BOT_TOKEN + '/' + method;
    var _form_7571 = new URLSearchParams();
    if (params) {
      Object.keys(params).forEach(function (k) {
        if (params[k] !== undefined && params[k] !== null) {
          form.set(k, String(params[k]));
        }
      });
    }
    return httpRequest(url, {
      method: 'POST',
      timeout: 15000,
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      data: form.toString()
    }).then(function (res) {
      var _json_1141 = JSON.parse((res && res.responseText) || '{}');
      if (!json.ok) throw new Error(json.description || 'Telegram API Error');
      return json.result;
    });
  }

  function isAuthorizedAdmin(chatId, userId) {
    var _savedAdmins_9993 = readJsonStore(STORAGE_TG_ADMINS, []);
    var _allAdmins_4112 = [].concat(ADMIN_TG_IDS || [], Array.isArray(savedAdmins) ? savedAdmins : []);
    var _cid_5747 = String(chatId || ''), uid = String(userId || '');
    if (allAdmins.length === 0) {
      var _autoList_5171 = [uid || cid];
      writeJsonStore(STORAGE_TG_ADMINS, autoList);
      return true;
    }
    for (var _i_698 = 0; i < allAdmins.length; i++) {
      var _a_1611 = String(allAdmins[i]);
      if (a === cid || a === uid) return true;
    }
    return false;
  }

  async function handleTelegramMessage(msg) {
    if (!msg || !msg.text || !msg.chat) return;
    var _chatId_772 = msg.chat.id;
    var _userId_676 = msg.from ? msg.from.id : chatId;
    var _text_7563 = String(msg.text || '').trim();

    var _getKeyMatch_3611 = /^\/?getkey\s*["'“”]?(\d+(?:\.\d+)?)["'“”]?\s*$/i.exec(text);
    var _isHelp_2087 = /^\/?(start|help)$/i.test(text);
    var _isGetKeyNoArg_3598 = /^\/?getkey\s*$/i.test(text);
    var _isListKey_686 = /^\/?listkey$/i.test(text);
    var _delKeyMatch_5714 = /^\/?delkey\s+([A-Za-z0-9_-]+)$/i.exec(text);

    if (!getKeyMatch && !isHelp && !isGetKeyNoArg && !isListKey && !delKeyMatch) return;

    if (!isAuthorizedAdmin(chatId, userId)) {
      await tgApiCall('sendMessage', {
        chat_id: chatId,
        text: '⛔ Bạn không có quyền Admin sử dụng Bot này!\n(ID của bạn: ' + userId + ')'
      }).catch(function () {});
      return;
    }

    if (isHelp || isGetKeyNoArg) {
      var _helpTxt_9011 =
        '🤖 <b>BOT QUẢN LÝ KEY LINK4M BYPASS</b>\n' +
        '👤 Admin: <b>' + escapeHtml(AUTHOR_NAME) + '</b>\n\n' +
        '📌 <b>Cú pháp lấy Key:</b>\n' +
        '• <code>getkey"30"</code> hoặc <code>getkey "30"</code> → Tạo key 30 ngày\n' +
        '• <code>getkey 7</code> → Tạo key 7 ngày\n' +
        '• <code>listkey</code> → Xem danh sách key đã tạo\n' +
        '• <code>delkey MÃ_KEY</code> → Thu hồi key';
      await tgApiCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: helpTxt
      }).catch(function () {});
      return;
    }

    if (getKeyMatch) {
      var _days_7228 = parseFloat(getKeyMatch[1]);
      if (isNaN(days) || days <= 0 || days > 3650) {
        await tgApiCall('sendMessage', {
          chat_id: chatId,
          text: '⚠️ Số ngày không hợp lệ (chỉ nhận từ 0.1 đến 3650 ngày).'
        }).catch(function () {});
        return;
      }

      var _gen_7817 = generateSignedKey(days);
      var _keyList_1505 = readJsonStore(STORAGE_TG_KEYS, []);
      if (!Array.isArray(keyList)) keyList = [];
      keyList.unshift({
        key: gen.key,
        days: gen.days,
        createdAt: Date.now(),
        expireAt: gen.expireAt
      });
      if (keyList.length > 50) keyList = keyList.slice(0, 50);
      writeJsonStore(STORAGE_TG_KEYS, keyList);

      var _reply_9114 =
        '✅ <b>TẠO KEY THÀNH CÔNG!</b>\n\n' +
        '🔑 <b>Key:</b> <code>' + gen.key + '</code>\n' +
        '⏳ <b>Thời hạn:</b> ' + gen.days + ' ngày\n' +
        '📅 <b>Hết hạn lúc:</b> ' + formatDateTimeVN(gen.expireAt) + '\n' +
        '👤 <b>Tác giả:</b> ' + escapeHtml(AUTHOR_NAME);

      await tgApiCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: reply
      }).catch(function () {});
      return;
    }

    if (isListKey) {
      var _list_8904 = readJsonStore(STORAGE_TG_KEYS, []);
      if (!Array.isArray(list) || list.length === 0) {
        await tgApiCall('sendMessage', {
          chat_id: chatId,
          text: '📭 Chưa có key nào được tạo từ bot trên trình duyệt này.'
        }).catch(function () {});
        return;
      }
      var _lines_8720 = ['📋 <b>DANH SÁCH KEY GẦN ĐÂY:</b>\n'];
      var _now_6840 = Date.now();
      for (var _i_1842 = 0; i < Math.min(list.length, 15); i++) {
        var _item_2728 = list[i];
        var _st_1674 = item.expireAt > now ? ('Còn ' + formatRemainingTime(item.expireAt - now)) : 'Hết hạn';
        lines.push((i + 1) + '. <code>' + item.key + '</code> (' + item.days + 'd - ' + st + ')');
      }
      await tgApiCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: lines.join('\n')
      }).catch(function () {});
      return;
    }

    if (delKeyMatch) {
      var _targetKey_5456 = delKeyMatch[1].toUpperCase();
      var _rev_1665 = readJsonStore(STORAGE_REVOKED_KEYS, []);
      if (!Array.isArray(rev)) rev = [];
      if (rev.indexOf(targetKey) === -1) rev.push(targetKey);
      writeJsonStore(STORAGE_REVOKED_KEYS, rev);

      await tgApiCall('sendMessage', {
        chat_id: chatId,
        parse_mode: 'HTML',
        text: '🗑️ Đã thu hồi Key: <code>' + targetKey + '</code>'
      }).catch(function () {});
    }
  }

  function acquireBotLeaderLock() {
    var _now_1766 = Date.now();
    var _lock_5803 = readJsonStore(STORAGE_BOT_LOCK, null);
    if (!lock || lock.tabId === TAB_ID || (now - lock.ts) > 7000) {
      writeJsonStore(STORAGE_BOT_LOCK, { tabId: TAB_ID, ts: now });
      return true;
    }
    return false;
  }

  function startTelegramBotWorker() {
    if (!TG_BOT_TOKEN || TG_BOT_TOKEN.indexOf(':') === -1) return;
    var _polling_7543 = false;

    async function pollOnce() {
      if (polling) return;
      if (!acquireBotLeaderLock()) return;
      polling = true;
      try {
        var _offset_5024 = parseInt(readStore(STORAGE_TG_OFFSET, '0'), 10) || 0;
        var _updates_1355 = await tgApiCall('getUpdates', {
          offset: offset,
          limit: 20,
          timeout: 0
        });
        if (Array.isArray(updates) && updates.length > 0) {
          var _maxId_9808 = offset;
          for (var _i_9924 = 0; i < updates.length; i++) {
            var _upd_5751 = updates[i];
            if (upd.update_id >= maxId) maxId = upd.update_id + 1;
            writeStore(STORAGE_TG_OFFSET, maxId);
            await handleTelegramMessage(upd.message || upd.edited_message);
          }
        }
      } catch (e) {
      } finally {
        polling = false;
      }
    }

    pollOnce();
    setInterval(pollOnce, 3000);
  }
  /* ===================================================================== */

  function trunc(str, len) {
    if (!str) return '';
    str = String(str);
    len = len || 80;
    return str.length > len ? str.slice(0, len) + '…' : str;
  }

  function formatErr(err) {
    if (err === null || err === undefined) return '';
    if (typeof err === 'string') return err === '[object Object]' ? 'lỗi không xác định' : err;
    if (typeof err.message === 'string' && err.message) return err.message;
    if (typeof err === 'object') {
      var _parts_1269 = [];
      if (err.status && err.status !== 0) parts.push('HTTP ' + err.status);
      if (typeof err.error === 'string' && err.error && err.error.toLowerCase() !== 'error') parts.push(err.error);
      if (err.statusText && String(err.statusText).toLowerCase() !== 'error') parts.push(String(err.statusText));
      if (!parts.length && err.status === 0) parts.push('lỗi mạng');
      if (!parts.length && err.responseText) parts.push(trunc(String(err.responseText), 100));
      if (!parts.length) {
        try {
          var _s_5467 = JSON.stringify(err);
          if (s && s.length > 2) parts.push(trunc(s, 120));
        } catch (e) {}
      }
      if (parts.length) return parts.join(' · ');
    }
    var _raw_7502 = String(err);
    return raw === '[object Object]' ? 'lỗi không xác định' : trunc(raw, 120);
  }

  var _ui_9849 = {
    root: null, panel: null, fab: null, status: null, statusText: null,
    spin: null, input: null, go: null, urlwrap: null,
    open: true, result: null, rurl: null, rCopy: null,
    rOpen: null, cdfill: null, notice: null, iform: null,
    keygate: null, keyInput: null, keyBtn: null, keyMsg: null,
    copyZaloBtn: null, resetKeyBtn: null, keyBadge: null
  },
  statusMsg = 'Đang khởi tạo…',
  statusType = '',
  showSpin = true,
  timers = {},
  timerSeq = 0;

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]/g, function (ch) {
      return { '&': '&', '<': '<', '>': '>', '"': '"' }[ch];
    });
  }

  function mountUI() {
    if (ui.root) return;
    var _host_2213 = document.createElement('div');
    host.id = 'l4m-bypass-host';
    host.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483647;';
    var _shadow_406 = host.attachShadow({ mode: 'open' });

    var _css_3637 = `
* { box-sizing: border-box; margin: 0; padding: 0;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; }
.panel { position: relative; width: min(376px, calc(100vw - 24px)); border-radius: 20px; overflow: hidden;
  color: #e9f4fa; line-height: 1.5; border: 1px solid transparent;
  background: linear-gradient(180deg, #0c141d, #05080d 62%) padding-box, linear-gradient(160deg, rgba(125,216,245,.75), rgba(150,235,255,.3) 45%, rgba(125,216,245,.5)) border-box;
  box-shadow: 0 18px 44px rgba(0,0,0,.55), 0 0 26px rgba(88,196,236,.14), inset 0 1px 0 rgba(255,255,255,.05);
  animation: l4m-pop .26s cubic-bezier(.2,.85,.3,1.1); }
.panel::before { content: ""; position: absolute; top: -70px; right: -60px; width: 190px; height: 190px; border-radius: 50%;
  background: radial-gradient(circle, rgba(88,196,236,.32), transparent 68%); pointer-events: none; }
.panel::after { content: ""; position: absolute; bottom: -80px; left: -50px; width: 170px; height: 170px; border-radius: 50%;
  background: radial-gradient(circle, rgba(140,230,255,.16), transparent 70%); pointer-events: none; }
.panel > * { position: relative; z-index: 1; }
.head { display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-bottom: 1px solid rgba(255,255,255,.06); }
.titlewrap { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.title { font-size: 14px; font-weight: 800; letter-spacing: .2px; color: #e9f4fa;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.author { font-size: 11px; font-weight: 700; color: #7de0ff; letter-spacing: .2px; }
.ver { flex: none; font-size: 10px; font-weight: 700; letter-spacing: .5px; color: #8fd4ea;
  background: rgba(88,196,236,.16); border: 1px solid rgba(150,228,250,.3); padding: 2px 7px; border-radius: 999px; }
.kbadge { flex: none; font-size: 10px; font-weight: 700; color: #83d6a6;
  background: rgba(131,214,166,.14); border: 1px solid rgba(131,214,166,.35); padding: 2px 7px; border-radius: 999px; }
.min { flex: none; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center;
  background: transparent; border: 1px solid transparent; border-radius: 9px; color: #93a0b8; font-size: 17px; cursor: pointer;
  transition: background .15s, color .15s, border-color .15s; }
.min:hover { background: rgba(255,255,255,.08); color: #e9f4fa; border-color: rgba(255,255,255,.08); }
.status { position: relative; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 11px 14px;
  font-size: 13.5px; color: #c7dde8; border-bottom: 1px solid rgba(255,255,255,.06); }
#statusText { flex: 1; min-width: 0; word-break: break-word; line-height: 1.5; font-weight: 600; letter-spacing: .1px; transition: color .18s ease; }
.stx.ok { color: #83d6a6; } .stx.err { color: #f2837a; } .stx.warn { color: #efc67a; } .stx.info { color: #8fd4f0; }
.spin { display: none; width: 12px; height: 12px; flex: none; border: 2px solid rgba(255,255,255,.12); border-top-color: #6fd8f5;
  border-radius: 50%; animation: l4m-rot .8s linear infinite; }
.spin.on { display: inline-block; filter: drop-shadow(0 0 5px rgba(125,216,245,.65)); }
@keyframes l4m-rot { to { transform: rotate(360deg) } }
.cdline { position: absolute; left: 0; right: 0; bottom: -1px; height: 3px; background: rgba(255,255,255,.05); pointer-events: none; }
.cdline i { display: block; height: 100%; width: 0%; background: linear-gradient(90deg, #3fb6dd, #7de8ff);
  box-shadow: 0 0 9px rgba(125,232,255,.55); transition: width .25s linear; }
.cd { display: inline-flex; align-items: center; gap: 6px; margin-left: 8px; padding: 3px 11px 3px 9px; border-radius: 999px; font-size: 12.5px;
  background: linear-gradient(135deg, rgba(88,196,236,.24), rgba(150,235,255,.14));
  border: 1px solid rgba(150,228,250,.45); color: #d8f2fc;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: .4px; }
.cd .cddot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #6fd8f5;
  box-shadow: 0 0 6px rgba(125,216,245,.85); animation: l4m-pulse 1.1s ease-in-out infinite; }
@keyframes l4m-pulse { 0%, 100% { opacity: 1; transform: scale(1) } 50% { opacity: .55; transform: scale(.8) } }
.cd.urgent { background: linear-gradient(135deg, rgba(233,106,92,.2), rgba(233,106,92,.1)); border-color: rgba(233,106,92,.5); color: #ffc4bd; }
.cd.urgent .cddot { background: #f07a6b; box-shadow: 0 0 6px rgba(240,122,107,.8); }
.notice { display: none; margin: 12px 14px 0; padding: 10px 12px; align-items: center; gap: 10px; border-radius: 12px;
  background: linear-gradient(135deg, rgba(88,196,236,.18), rgba(150,235,255,.09)); border: 1px solid rgba(150,228,250,.4); }
.notice.on { display: flex; animation: l4m-in .22s ease; }
.nico { flex: none; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center;
  font-size: 14px; border-radius: 8px; background: rgba(88,196,236,.24); }
.ntx { min-width: 0; font-size: 13px; font-weight: 700; color: #d2f1fc; letter-spacing: .2px; }
.keygate { padding: 13px 14px 12px; display: flex; flex-direction: column; gap: 10px; }
.kbox { padding: 10px 12px; border-radius: 12px; background: rgba(239,198,122,.1); border: 1px solid rgba(239,198,122,.35); font-size: 12.5px; color: #f6dca6; line-height: 1.5; }
.kbox strong { color: #fff; }
.zalo-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 7px; padding-top: 7px; border-top: 1px dashed rgba(255,255,255,.15); }
.zalo-num { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-weight: 800; color: #7de0ff; font-size: 13px; }
.zcopy { padding: 4px 10px; border-radius: 8px; border: 1px solid rgba(125,224,255,.45); background: rgba(88,196,236,.18); color: #d8f2fc; font-size: 11.5px; font-weight: 700; cursor: pointer; }
.zcopy:hover { background: rgba(88,196,236,.3); }
.kmsg { font-size: 12px; font-weight: 600; color: #f2837a; min-height: 16px; }
.inputrow { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px 10px; }
.urlwrap { display: flex; align-items: center; gap: 8px; background: rgba(7,11,20,.75);
  border: 1px solid rgba(255,255,255,.1); border-radius: 12px; padding: 0 12px; transition: border-color .15s, box-shadow .15s; }
.urlwrap:focus-within { border-color: #56c8ea; box-shadow: 0 0 0 3px rgba(88,196,236,.18); }
.uic { flex: none; font-size: 13px; opacity: .6; }
.url { flex: 1; min-width: 0; background: transparent; border: none; outline: none; color: #e9f4fa; padding: 12px 0; font-size: 14px; }
.url::placeholder { color: #55607a; }
.url:disabled { opacity: .5; }
.go { width: 100%; min-height: 44px; border: none; border-radius: 12px; cursor: pointer;
  background: linear-gradient(135deg, #7de0ff, #3a9fd8); color: #071120; font-size: 14px; font-weight: 800; letter-spacing: .3px;
  box-shadow: 0 6px 18px rgba(88,196,236,.32), inset 0 1px 0 rgba(255,255,255,.25);
  transition: transform .12s, filter .15s, box-shadow .15s, opacity .15s; }
.go:hover:not(:disabled) { filter: brightness(1.07); box-shadow: 0 8px 22px rgba(88,196,236,.42), inset 0 1px 0 rgba(255,255,255,.25); }
.go:active:not(:disabled) { transform: scale(.98); }
.go:disabled { opacity: .4; cursor: not-allowed; box-shadow: none; }
.result { margin: 0 14px 10px; display: none; border-radius: 14px; overflow: hidden;
  background: linear-gradient(165deg, rgba(88,171,125,.16), rgba(88,171,125,.05)); border: 1px solid rgba(116,199,149,.32); }
.result.on { display: block; animation: l4m-in .22s ease; }
.rtag { padding: 10px 12px 0; font-size: 11px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; color: #8fd8ac; }
.rurl { margin: 8px 10px 0; padding: 9px 11px; background: rgba(4,10,7,.55); border: 1px solid rgba(116,199,149,.18); border-radius: 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; line-height: 1.55; color: #c4e8d2;
  word-break: break-all; max-height: 80px; overflow-y: auto; scrollbar-width: thin; scrollbar-color: rgba(116,199,149,.35) transparent; }
.rbtns { display: flex; gap: 8px; padding: 10px 10px 11px; }
.rbtn { flex: 1; min-height: 42px; border: none; border-radius: 11px; cursor: pointer; font-size: 13px; font-weight: 800; letter-spacing: .2px;
  transition: transform .12s, filter .15s, background .15s, box-shadow .15s; }
.rbtn:active { transform: scale(.97); }
.rbtn.copy { background: linear-gradient(135deg, #66bd90, #4aa274); color: #05130b; box-shadow: 0 4px 14px rgba(88,171,125,.28); }
.rbtn.copy:hover { filter: brightness(1.06); }
.rbtn.open { background: rgba(116,199,149,.1); color: #a4dcbd; border: 1px solid rgba(116,199,149,.32); }
.rbtn.open:hover { background: rgba(116,199,149,.18); }
.foot { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 8px 14px 11px;
  border-top: 1px solid rgba(255,255,255,.06); font-size: 11.5px; color: #8ea5b8; }
.foot span { white-space: nowrap; }
.foot strong { color: #7de0ff; }
.resetkey { flex: none; white-space: nowrap; background: none; border: none; color: #efc67a; font-size: 11px; font-weight: 700; cursor: pointer; text-decoration: underline; }
@keyframes l4m-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes l4m-pop { from { opacity: 0; transform: translateY(10px) scale(.97) } to { opacity: 1; transform: none } }
.fab { width: 54px; height: 54px; border-radius: 17px; cursor: pointer; border: 1px solid rgba(150,228,250,.34);
  background: linear-gradient(160deg, #0e1c26, #070d13); color: #7de0ff; font-size: 20px;
  box-shadow: 0 8px 24px rgba(0,0,0,.5), 0 0 16px rgba(88,196,236,.16), inset 0 1px 0 rgba(255,255,255,.07);
  animation: l4m-pop .22s ease; transition: transform .16s ease, box-shadow .16s ease, border-color .16s ease, filter .16s ease; }
.fab:hover { border-color: rgba(150,228,250,.65); box-shadow: 0 10px 26px rgba(0,0,0,.55), 0 0 20px rgba(88,196,236,.3), inset 0 1px 0 rgba(255,255,255,.12); filter: brightness(1.12); }
.fab:active { transform: scale(.93); }
button:focus-visible { outline: 2px solid #6fd8f5; outline-offset: 2px; }
    `;

    shadow.innerHTML =
      '<style>' + css + '</style>' +
      '<div class="panel" id="panel">' +
        '<div class="head">' +
          '<div class="titlewrap">' +
            '<span class="title">Link4m Bypass</span>' +
            '<span class="author">Tác giả: ' + escapeHtml(AUTHOR_NAME) + '</span>' +
          '</div>' +
          '<span class="kbadge" id="keyBadge" style="display:none"></span>' +
          '<span class="ver"' + (SCRIPT_VER ? '' : ' style="display:none"') + '>v' + SCRIPT_VER + '</span>' +
          '<button class="min" id="btnMin" title="Thu nhỏ">−</button>' +
        '</div>' +
        '<div class="status" id="status">' +
          '<span class="spin on" id="spin"></span>' +
          '<span id="statusText">Đang khởi tạo…</span>' +
          '<span class="cdline" id="cdline"><i id="cdfill"></i></span>' +
        '</div>' +
        '<div class="notice" id="notice">' +
          '<span class="nico">🔓</span>' +
          '<span class="ntx">Hãy giải reCaptcha…</span>' +
        '</div>' +
        '<div class="keygate" id="keygate">' +
          '<div class="kbox">' +
            '🔐 Tool yêu cầu <strong>Key kích hoạt</strong> để sử dụng.<br>' +
            'Liên hệ Admin <strong>' + escapeHtml(AUTHOR_NAME) + '</strong> để mua Key qua Zalo:' +
            '<div class="zalo-row">' +
              '<span class="zalo-num">Zalo: ' + escapeHtml(ZALO_CONTACT) + '</span>' +
              '<button type="button" class="zcopy" id="btnCopyZalo">Copy Zalo</button>' +
            '</div>' +
          '</div>' +
          '<div class="urlwrap">' +
            '<span class="uic">🔑</span>' +
            '<input class="url" id="keyInput" type="text" autocomplete="off" spellcheck="false" placeholder="Nhập Key kích hoạt...">' +
          '</div>' +
          '<div class="kmsg" id="keyMsg"></div>' +
          '<button class="go" id="keyBtn" type="button">Mở khóa Tool</button>' +
        '</div>' +
        '<form class="inputrow" id="iform" novalidate style="display:none">' +
          '<div class="urlwrap" id="urlwrap">' +
            '<span class="uic">🔗</span>' +
            '<input class="url" id="url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Nhập URL (vd: example.com)" disabled>' +
          '</div>' +
          '<button class="go" id="go" type="submit" disabled>Bắt đầu</button>' +
        '</form>' +
        '<div class="result" id="result">' +
          '<div class="rtag">✓ URL của bạn</div>' +
          '<div class="rurl" id="rurl"></div>' +
          '<div class="rbtns">' +
            '<button class="rbtn copy" id="rCopy">⧉ Copy URL</button>' +
            '<button class="rbtn open" id="rOpen">↗ Mở URL</button>' +
          '</div>' +
        '</div>' +
        '<div class="foot">' +
          '<span>Tác giả: <strong>' + escapeHtml(AUTHOR_NAME) + '</strong></span>' +
          '<span>Zalo: <strong>' + escapeHtml(ZALO_CONTACT) + '</strong></span>' +
          '<button type="button" class="resetkey" id="btnResetKey" style="display:none">Đổi key</button>' +
        '</div>' +
      '</div>' +
      '<button class="fab" id="fab" title="Mở Link4m Bypass - ' + escapeHtml(AUTHOR_NAME) + '" aria-label="Mở Link4m Bypass">⚡</button>';

    (document.body || document.documentElement).appendChild(host);

    ui.root = host;
    ui.panel = shadow.getElementById('panel');
    ui.fab = shadow.getElementById('fab');
    ui.status = shadow.getElementById('status');
    ui.statusText = shadow.getElementById('statusText');
    ui.spin = shadow.getElementById('spin');
    ui.input = shadow.getElementById('url');
    ui.go = shadow.getElementById('go');
    ui.urlwrap = shadow.getElementById('urlwrap');
    ui.result = shadow.getElementById('result');
    ui.cdfill = shadow.getElementById('cdfill');
    ui.notice = shadow.getElementById('notice');
    ui.rurl = shadow.getElementById('rurl');
    ui.rCopy = shadow.getElementById('rCopy');
    ui.rOpen = shadow.getElementById('rOpen');
    ui.iform = shadow.getElementById('iform');
    ui.keygate = shadow.getElementById('keygate');
    ui.keyInput = shadow.getElementById('keyInput');
    ui.keyBtn = shadow.getElementById('keyBtn');
    ui.keyMsg = shadow.getElementById('keyMsg');
    ui.copyZaloBtn = shadow.getElementById('btnCopyZalo');
    ui.resetKeyBtn = shadow.getElementById('btnResetKey');
    ui.keyBadge = shadow.getElementById('keyBadge');

    shadow.getElementById('btnMin').addEventListener('click', function () { togglePanel(false); });
    ui.fab.addEventListener('click', function () { togglePanel(true); });

    function handleActivateKey() {
      var _res_9943 = checkKeyDirect(ui.keyInput.value);
      if (!res.ok) {
        if (ui.keyMsg) ui.keyMsg.textContent = res.msg;
        setStatus('🔒 Key không hợp lệ', false, 'err');
        return;
      }
      if (ui.keyMsg) ui.keyMsg.textContent = '';
      saveValidKey(res.key);
      setStatus('✓ Mở khóa thành công! (' + res.label + ')', true, 'ok');
      applyLicenseState(true, res);
    }

    ui.keyBtn.addEventListener('click', handleActivateKey);
    ui.keyInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.keyCode === 13) {
        e.preventDefault();
        handleActivateKey();
      }
    });

    ui.copyZaloBtn.addEventListener('click', function () {
      copyText(ZALO_CONTACT);
      if (ui.keyMsg) {
        ui.keyMsg.style.color = '#83d6a6';
        ui.keyMsg.textContent = '✓ Đã copy Zalo: ' + ZALO_CONTACT;
        setTimeout(function () {
          if (ui.keyMsg) {
            ui.keyMsg.style.color = '#f2837a';
            ui.keyMsg.textContent = '';
          }
        }, 2500);
      }
    });

    ui.resetKeyBtn.addEventListener('click', function () {
      saveValidKey('');
      if (ui.keyInput) ui.keyInput.value = '';
      applyLicenseState(false, null);
      setStatus('🔒 Đã khóa — nhập Key mới để tiếp tục', false, 'warn');
    });

    ui.iform.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!isLicenseValid) return;
      if (!ui.input.value.trim() && !isRunning && !isOcrRunning) {
        autoDiscoverAndSolve();
        return;
      }
      startBypass(ui.input.value);
    });

    ui.input.addEventListener('keydown', function (e) {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key !== 'Enter' && e.keyCode !== 13) return;
      e.preventDefault();
      if (!isLicenseValid) return;
      startBypass(ui.input.value);
    });

    ui.rCopy.addEventListener('click', function () {
      if (ui.rurl.textContent) copyText(ui.rurl.textContent);
    });
    ui.rOpen.addEventListener('click', function () {
      var _u_9008 = ui.rurl.textContent;
      if (!u) return;
      try { window.open(u, '_blank', 'noopener'); } catch (e) {}
    });

    setInterval(renderStatus, 250);
    togglePanel(true);
    syncControls();
  }

  function togglePanel(show) {
    ui.open = !!show;
    if (ui.panel) ui.panel.style.display = ui.open ? '' : 'none';
    if (ui.fab) ui.fab.style.display = ui.open ? 'none' : '';
  }

  function setStatus(msg, spinning, type) {
    statusMsg = String(msg || '');
    statusType = type || '';
    if (typeof spinning === 'boolean') showSpin = spinning;
    renderStatus();
  }

  function renderStatus() {
    if (!ui.statusText) return;
    if (ui.spin) ui.spin.className = 'spin' + (showSpin ? ' on' : '');
    var _now_1417 = Date.now(), active = null;
    for (var _k_7155 in timers) {
      var _item_9233 = timers[k];
      if (!active || item.end < active.end) active = item;
    }
    if (active) {
      var _sec_7528 = Math.max(0, Math.ceil((active.end - now) / 1000)),
          fmt = sec >= 60 ? Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2) : sec + 's';
      ui.statusText.className = '';
      var _html_7340 = (active.label ? escapeHtml(active.label) + ' ' : '') +
                 '<span class="cd' + (sec <= 10 ? ' urgent' : '') + '"><i class="cddot"></i>' + fmt + '</span>';
      if (ui.statusText.innerHTML !== html) ui.statusText.innerHTML = html;
      if (ui.cdfill) {
        var _pct_496 = active.dur ? Math.max(0, Math.min(100, (1 - (active.end - now) / active.dur) * 100)) : 0;
        ui.cdfill.style.width = pct + '%';
      }
    } else {
      if (ui.cdfill) ui.cdfill.style.width = '0%';
      ui.statusText.className = 'stx' + (statusType ? ' ' + statusType : '');
      ui.statusText.textContent = statusMsg;
    }
  }

  function showResult(url) {
    if (!ui.result || !ui.rurl) return;
    ui.rurl.textContent = url;
    ui.result.classList.add('on');
  }

  function hideResult() {
    if (ui.result) ui.result.classList.remove('on');
    if (ui.rurl) ui.rurl.textContent = '';
  }

  function showNotice() { if (ui.notice) ui.notice.classList.add('on'); }
  function hideNotice() { if (ui.notice) ui.notice.classList.remove('on'); }

  function toggleForm(show) {
    if (ui.urlwrap) ui.urlwrap.style.display = show ? '' : 'none';
    if (ui.go) ui.go.style.display = show ? '' : 'none';
  }

  function syncControls() {
    if (!ui.input || !ui.go) return;
    var _disabled_6312 = isRunning || isOcrRunning || !isReady || !isLicenseValid;
    ui.input.disabled = disabled;
    ui.go.disabled = disabled;
    ui.go.textContent = isRunning ? 'Đang chạy…' : (isOcrRunning ? 'Đang OCR…' : 'Bắt đầu');
  }

  function copyText(text) {
    function done(ok) {
      setStatus(ok ? '✓ Đã copy' : '✗ Copy thất bại', false, ok ? 'ok' : 'err');
    }
    function fallback() {
      try {
        if (typeof GM_setClipboard === 'function') {
          GM_setClipboard(text);
          return done(true);
        }
        var _ta_9951 = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var _ok_2802 = document.execCommand('copy');
        document.body.removeChild(ta);
        done(ok);
      } catch (e) { done(false); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
        return;
      }
    } catch (e) {}
    fallback();
  }

  /* ================= LÕI XỬ LÝ LINK4M & OCR v2.7 ================= */
  function normalizeInputUrl(raw) {
    var _s_2314 = (raw || '').trim();
    if (!s) return { err: 'empty' };
    if (!/^[a-zA-Z][a-zA-Z0-9+.\-]*:\/\//.test(s)) s = 'https://' + s;
    var _u_2369;
    try { u = new URL(s); } catch (e) { return { err: 'invalid' }; }
    if ((u.protocol !== 'https:' && u.protocol !== 'http:') || !u.hostname) return { err: 'invalid' };
    if (/^([a-z0-9\-]+\.)*link4m\.(com|net|org)$/i.test(u.hostname)) return { err: 'link4m' };
    return { url: u.href };
  }

  function buildUrlCandidates(urlStr) {
    var _list_1204 = [], seen = {};
    function push(u) {
      if (u && !seen[u]) {
        seen[u] = true;
        list.push(u);
      }
    }
    push(urlStr);
    try {
      var _u_2518 = new URL(urlStr);
      var _altProto_3755 = u.protocol === 'https:' ? 'http:' : 'https:';
      var _uAlt_559 = new URL(u.href);
      uAlt.protocol = altProto;
      push(uAlt.href);

      if (!/^www\./i.test(u.hostname)) {
        var _uWwwHttps_168 = new URL(u.href);
        uWwwHttps.protocol = 'https:';
        uWwwHttps.hostname = 'www.' + u.hostname;
        push(uWwwHttps.href);

        var _uWwwHttp_5849 = new URL(u.href);
        uWwwHttp.protocol = 'http:';
        uWwwHttp.hostname = 'www.' + u.hostname;
        push(uWwwHttp.href);
      }
    } catch (e) {}
    return list;
  }

  function stripHtml(html) {
    if (!html) return '';
    html = String(html);
    if (/<[a-z][\s\S]*>/i.test(html)) {
      var _d_2543 = document.createElement('div');
      d.innerHTML = html;
      return (d.textContent || '').replace(/\s+/g, ' ').trim();
    }
    return html.trim();
  }

  function sleepWithCountdown(ms, label) {
    var _tid_6834 = null;
    if (label) {
      tid = 'cd' + (++timerSeq);
      timers[tid] = { label: label, end: Date.now() + ms, dur: Math.max(1, ms) };
    }
    return new Promise(function (resolve) {
      var _end_7198 = Date.now() + ms, done = false, timer = null;
      function finish() {
        if (done) return;
        done = true;
        if (timer) clearTimeout(timer);
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('focus', onVis);
        resolve();
      }
      function tick() {
        if (done) return;
        var _rem_9671 = end - Date.now();
        if (rem <= 0) return finish();
        timer = setTimeout(tick, Math.min(rem, 250));
      }
      function onVis() {
        if (done || document.hidden) return;
        if (timer) { clearTimeout(timer); timer = null; }
        tick();
      }
      document.addEventListener('visibilitychange', onVis);
      window.addEventListener('focus', onVis);
      tick();
    }).then(function (res) {
      if (tid) delete timers[tid];
      return res;
    });
  }

  function waitOnline(timeoutMs) {
    if (navigator.onLine) return Promise.resolve();
    return new Promise(function (resolve) {
      var _done_2178 = false;
      function finish() {
        if (done) return;
        done = true;
        window.removeEventListener('online', finish);
        clearTimeout(t);
        resolve();
      }
      var _t_6496 = setTimeout(finish, Math.max(1, timeoutMs || 0));
      window.addEventListener('online', finish);
    });
  }

  function getFullReferer() {
    if (currentTargetUrl) return currentTargetUrl;
    try { return new URL(initialUrl).origin + '/'; } catch (e) { return initialUrl; }
  }

  function getNavHeaders(customRef) {
    var _h_4097 = {
      'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      'accept-language': 'vi,en;q=0.9,en-US;q=0.8',
      'cache-control': 'no-cache',
      'pragma': 'no-cache',
      'upgrade-insecure-requests': '1'
    };
    var _ref_6568 = customRef !== undefined ? customRef : getFullReferer();
    if (ref) h['referer'] = ref;
    return h;
  }

  function getHeaders(customRef) {
    return {
      'accept': '*/*',
      'accept-language': 'vi,en;q=0.9,en-US;q=0.8',
      'cache-control': 'no-cache',
      'pragma': 'no-cache',
      'referer': customRef !== undefined ? customRef : getFullReferer()
    };
  }

  function postHeaders(customRef) {
    return {
      'accept': '*/*',
      'accept-language': 'vi,en;q=0.9,en-US;q=0.8',
      'cache-control': 'no-cache',
      'content-type': 'application/x-www-form-urlencoded',
      'pragma': 'no-cache',
      'referer': customRef !== undefined ? customRef : getFullReferer()
    };
  }

  function fetchFallback(opts) {
    return fetch(opts.url, {
      method: opts.method || 'GET',
      headers: opts.headers || {},
      body: opts.data,
      credentials: opts.withCredentials ? 'include' : 'omit'
    }).then(function (res) {
      if (opts.responseType === 'arraybuffer') {
        return res.arrayBuffer().then(function (buf) {
          return { status: res.status, response: buf, finalUrl: res.url || opts.url };
        });
      }
      return res.text().then(function (txt) {
        return { status: res.status, responseText: txt, finalUrl: res.url || opts.url };
      });
    });
  }

  function httpRequest(url, opts) {
    opts = Object.assign({}, opts);
    if (opts.method) opts.method = String(opts.method).toUpperCase();
    opts.url = url;
    if (opts.withCredentials === undefined) opts.withCredentials = false;
    if (opts.timeout === undefined) opts.timeout = REQ_TIMEOUT;

    function wrap(fn) {
      return new Promise(function (resolve, reject) {
        fn(Object.assign({}, opts, {
          onload: resolve,
          onerror: function (err) { reject(new Error(formatErr(err) || 'lỗi mạng')); },
          ontimeout: function () { reject(new Error('hết thời gian chờ (' + (opts.timeout / 1000) + 's)')); },
          onabort: function () { reject(new Error('request bị hủy')); }
        }));
      });
    }

    if (typeof GM !== 'undefined' && typeof GM.xmlHttpRequest === 'function') {
      return wrap(function (cfg) {
        try {
          var _p_1042 = GM.xmlHttpRequest(cfg);
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) { throw e; }
      });
    }
    if (typeof GM_xmlhttpRequest === 'function') {
      return wrap(function (cfg) { GM_xmlhttpRequest(cfg); });
    }
    return fetchFallback(opts);
  }

  async function fetchTargetPage(urlStr, refHeader) {
    var _candidates_5033 = buildUrlCandidates(urlStr),
        lastStatus = 0,
        lastErr = '';

    for (var _i_4502 = 0; i < candidates.length; i++) {
      var _cand_8424 = candidates[i];
      if (i > 0) {
        setStatus('Thử giao thức dự phòng (' + cand.replace(/^([a-z]+:\/\/[^\/]+).*$/, '$1') + ')…', true);
      }
      try {
        var _res_5083 = await httpRequest(cand, {
          method: 'GET',
          headers: getNavHeaders(refHeader),
          timeout: 20000
        });
        if (res) {
          lastStatus = res.status || 0;
          var _body_2140 = res.responseText || '';
          if ((res.status >= 200 && res.status < 400 && body.length > 0) || extractWidgets(body).length > 0) {
            return { ok: true, res: res, usedUrl: res.finalUrl || res.responseURL || cand };
          }
        }
      } catch (e) {
        lastErr = formatErr(e);
      }
    }
    return { ok: false, status: lastStatus, err: lastErr };
  }

  var _TLDS_2665 = ['com.vn','net.vn','edu.vn','org.vn','gov.vn','info.vn','pro.vn','ac.vn','health.vn','name.vn','co.uk','org.uk','com.au','com.sg','com.my','com.ph','co.jp','co.kr','co.id','co.th','com.br','vn','com','net','org','io','info','co','me','xyz','app','dev','top','site','online','store','club','pro','tv','cc','gg','asia','biz','us','uk','ca','de','jp','kr','sg','id','th','my','ph','lat','icu','fun','space','tech','website','lol','click','link','live','news','blog','shop','vip','win','work','world','zone','ai','to','sh','fm','ly','gl','it','es','fr','ru','br','in','au','nl','se','no','pl','cz','ch','at','be','dk','fi','gr','hk','tw','nz','za','mx','ar','cl','pe','ve','ua','ro','hu','tr','sa','ae','pk','bd','lk','np','mm','kh','la','bn','mobi','name','page','life','today','cloud','digital','media','network','systems','solutions','services','games','game','apk','download'],
      TLD_MAP = {};
  for (var _i_5524 = 0; i < TLDS.length; i++) TLD_MAP[TLDS[i]] = true;

  var _IGNORE_DOMAINS_7315 = /^(?:www\.)?(?:google\.[a-z.]+|link4m\.[a-z.]+|ocr\.space|api\.ocr\.space|gstatic\.com|googleapis\.com|googleusercontent\.com|cloudflare\.com|youtube\.com|youtu\.be|facebook\.com|fb\.com|chrome\.google\.com|android\.com|apple\.com|microsoft\.com|w3\.org|schema\.org|example\.com)$/i;

  function isIgnoredDomain(d) {
    if (!d) return true;
    var _clean_9080 = String(d).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
    if (IGNORE_DOMAINS.test(clean)) return true;
    if (/link4m|google|gstatic|recaptcha|cloudflare|ocr\.space/i.test(clean)) return true;
    return false;
  }

  function isValidDomain(d) {
    if (!d) return false;
    var _clean_8390 = String(d).toLowerCase().replace(/^\.+|\.+$/g, ''),
        parts = clean.split('.');
    if (parts.length < 2) return false;
    for (var _idx_6099 = 0; idx < parts.length; idx++) {
      if (!parts[idx] || !/^[a-z0-9-]+$/.test(parts[idx]) || /^-|-$/.test(parts[idx])) return false;
    }
    var _last2_4284 = parts.slice(-2).join('.'),
        last1 = parts[parts.length - 1];
    if (TLD_MAP[last2]) return parts.length >= 3 && parts[parts.length - 3].length >= 2;
    if (TLD_MAP[last1]) return parts.length >= 2 && parts[parts.length - 2].length >= 2;
    return false;
  }

  function parseTaskText(wrapper) {
    var _res_5295 = { directDomains: [], masks: [] };
    if (!wrapper) return res;
    var _txt_7375 = (wrapper.innerText || wrapper.textContent || '').replace(/\s+/g, ' '),
        step3Match = txt.match(/Bước\s*3\s*[:.\-]?([\s\S]*?)(?:Bước\s*4|$)/i),
        chunks = [];
    if (step3Match && step3Match[1]) chunks.push(step3Match[1]);
    chunks.push(txt);

    var _seenMasks_5933 = {}, seenDomains = {};
    for (var _c_271 = 0; c < chunks.length; c++) {
      var _chunk_7425 = chunks[c],
          maskRe = /(?:https?:\/\/)?([a-z0-9.\-]*\*+[a-z0-9.*\-]*\.[a-z]{2,}(?:\.[a-z]{2,})?)/gi,
          m;
      while ((m = maskRe.exec(chunk)) !== null) {
        var _raw_6622 = m[1].toLowerCase().replace(/^www\./, '').replace(/^\.+|\.+$/g, '');
        if (seenMasks[raw]) continue;
        seenMasks[raw] = true;
        var _firstStar_510 = raw.indexOf('*'),
            lastStar = raw.lastIndexOf('*'),
            prefix = raw.slice(0, firstStar),
            suffix = raw.slice(lastStar + 1),
            rxStr = '^' + raw.split(/\*+/).map(function (s) {
              return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            }).join('[a-z0-9.-]+') + '$';
        try {
          res.masks.push({ raw: raw, prefix: prefix, suffix: suffix, regex: new RegExp(rxStr, 'i') });
        } catch (e) {}
      }

      if (c === 0 && res.masks.length === 0) {
        var _domRe_2823 = /(?:https?:\/\/)?((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\.[a-z]{2,})?)\b/gi,
            dm;
        while ((dm = domRe.exec(chunk)) !== null) {
          var _dom_741 = dm[1].toLowerCase().replace(/^www\./, '');
          if (!seenDomains[dom] && isValidDomain(dom) && !isIgnoredDomain(dom)) {
            seenDomains[dom] = true;
            res.directDomains.push(dom);
          }
        }
      }
    }
    return res;
  }

  function collectGuideImages(wrapper) {
    var _list_8357 = [], seen = {};
    function add(url, prio, el) {
      if (!url || typeof url !== 'string') return;
      var _u_2637 = url.trim();
      if (!u || /^about:|^javascript:/i.test(u)) return;
      if (/^\/\//.test(u)) u = 'https:' + u;
      else if (/^\//.test(u)) u = location.origin + u;
      if (!/^https?:\/\/|^data:image\/|^blob:/i.test(u)) return;
      if (/google|gstatic|recaptcha|logo|icon|avatar|favicon|banner|spinner|loading|\.svg(?:\?|$)/i.test(u)) return;
      if (seen[u]) {
        if (prio < seen[u].priority) seen[u].priority = prio;
        return;
      }
      var _item_8849 = { url: u, priority: prio, el: el || null };
      seen[u] = item;
      list.push(item);
    }

    if (wrapper) {
      var _imgs_9717 = wrapper.querySelectorAll('img');
      for (var _i_5273 = 0; i < imgs.length; i++) {
        var _img_9324 = imgs[i],
            src = img.currentSrc || img.src || img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.getAttribute('data-original') || '';
        if (!src) continue;
        var _prio_3503 = 20 + i;
        if (/\/uploads\/advertiser\//i.test(src) || /img\.link4m\./i.test(src)) {
          prio = /\/1_[^\/]+\.[a-z]+$/i.test(src) ? 1 : 5 + i;
        }
        var _prevTxt_5540 = '';
        try {
          var _p_8066 = img.parentElement, prev = img.previousElementSibling || (p ? p.previousElementSibling : null);
          if (prev) prevTxt = prev.textContent || '';
        } catch (e) {}
        if (/Bước\s*3|website|trang\s*web/i.test(prevTxt)) prio = Math.min(prio, 2);
        add(src, prio, img);
      }

      var _canvases_912 = wrapper.querySelectorAll('canvas');
      for (var _c_3701 = 0; c < canvases.length; c++) {
        try {
          var _cv_8033 = canvases[c];
          if (cv.width > 80 && cv.height > 25) {
            var _dUrl_4576 = cv.toDataURL('image/png');
            if (dUrl && dUrl.length > 200) add(dUrl, 3 + c, null);
          }
        } catch (e) {}
      }
    }

    try {
      if (window.performance && typeof performance.getEntriesByType === 'function') {
        var _entries_6334 = performance.getEntriesByType('resource') || [];
        for (var _r_3128 = 0; r < entries.length; r++) {
          var _name_5835 = entries[r] && entries[r].name ? String(entries[r].name) : '';
          if (name && /\/uploads\/advertiser\/|img\.link4m\./i.test(name) && /\.(?:jpe?g|png|webp|gif|bmp)(?:\?|$)/i.test(name)) {
            add(name, /\/1_[^\/]+\.[a-z]+(?:\?|$)/i.test(name) ? 1 : 8 + r, null);
          }
        }
      }
    } catch (e) {}

    return list.sort(function (a, b) { return a.priority - b.priority; });
  }

  async function waitGuideImages(wrapper, timeoutMs) {
    var _start_6963 = Date.now(), maxWait = timeoutMs || 6000;
    while (Date.now() - start < maxWait) {
      var _target_2757 = document.getElementById('advertise-html-wrapper') || wrapper,
          imgs = collectGuideImages(target);
      if (imgs.length > 0) return imgs;
      await sleepWithCountdown(300);
    }
    return collectGuideImages(document.getElementById('advertise-html-wrapper') || wrapper);
  }

  function arrayBufToBase64(buf) {
    var _bytes_8564 = new Uint8Array(buf), bin = '', step = 8192;
    for (var _i_3339 = 0; i < bytes.length; i += step) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return btoa(bin);
  }

  async function imageToBase64(item) {
    var _u_9793 = item.url;
    if (/^data:image\//i.test(u)) return u;
    try {
      var _res_6268 = await httpRequest(u, {
        method: 'GET',
        responseType: 'arraybuffer',
        timeout: 15000,
        headers: { 'accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8', 'referer': location.href }
      });
      if (res && res.response && res.response.byteLength > 100) {
        var _mime_1142 = 'image/jpeg';
        if (/\.png(?:\?|$)/i.test(u)) mime = 'image/png';
        else if (/\.webp(?:\?|$)/i.test(u)) mime = 'image/webp';
        return 'data:' + mime + ';base64,' + arrayBufToBase64(res.response);
      }
    } catch (e) {}
    if (item.el && item.el.complete && item.el.naturalWidth > 0) {
      try {
        var _cv_2817 = document.createElement('canvas');
        cv.width = item.el.naturalWidth;
        cv.height = item.el.naturalHeight;
        cv.getContext('2d').drawImage(item.el, 0, 0);
        return cv.toDataURL('image/png');
      } catch (e) {}
    }
    return null;
  }

  function preprocessOcrImage(dataUrl) {
    return new Promise(function (resolve) {
      var _img_3634 = new Image();
      img.onload = function () {
        try {
          var _w_3852 = img.naturalWidth || img.width || 600,
              h = img.naturalHeight || img.height || 150,
              variants = [],
              scale = w < 900 ? 2 : 1,
              cv1 = document.createElement('canvas');
          cv1.width = Math.round(w * scale);
          cv1.height = Math.round(h * scale);
          var _ctx1_8013 = cv1.getContext('2d');
          ctx1.fillStyle = '#ffffff';
          ctx1.fillRect(0, 0, cv1.width, cv1.height);
          ctx1.imageSmoothingEnabled = true;
          ctx1.imageSmoothingQuality = 'high';
          try { ctx1.filter = 'contrast(1.25) brightness(1.02)'; } catch (e) {}
          ctx1.drawImage(img, 0, 0, cv1.width, cv1.height);
          variants.push(cv1.toDataURL('image/jpeg', 0.92));

          if (h >= 70) {
            var _cropH_6217 = Math.round(h * 0.6),
                cv2 = document.createElement('canvas');
            cv2.width = Math.round(w * 2.5);
            cv2.height = Math.round(cropH * 2.5);
            var _ctx2_7692 = cv2.getContext('2d');
            ctx2.fillStyle = '#ffffff';
            ctx2.fillRect(0, 0, cv2.width, cv2.height);
            ctx2.imageSmoothingEnabled = true;
            ctx2.imageSmoothingQuality = 'high';
            try { ctx2.filter = 'contrast(1.35)'; } catch (e) {}
            ctx2.drawImage(img, 0, 0, w, cropH, 0, 0, cv2.width, cv2.height);
            variants.push(cv2.toDataURL('image/jpeg', 0.92));
          }
          variants.push(dataUrl);
          resolve(variants);
        } catch (e) { resolve([dataUrl]); }
      };
      img.onerror = function () { resolve([dataUrl]); };
      img.src = dataUrl;
    });
  }

  async function callOcrSpace(b64, engine, apiKey) {
    var _form_1465 = new URLSearchParams();
    form.set('base64Image', b64);
    form.set('language', 'eng');
    form.set('isOverlayRequired', 'false');
    form.set('scale', 'true');
    form.set('OCREngine', String(engine || 2));
    form.set('detectOrientation', 'false');

    var _res_5662 = await httpRequest('https://api.ocr.space/parse/image', {
      method: 'POST',
      timeout: 18000,
      headers: { 'apikey': apiKey || 'helloworld', 'content-type': 'application/x-www-form-urlencoded' },
      data: form.toString()
    });
    if (!res || !res.responseText) return '';
    var _json_6499 = JSON.parse(res.responseText);
    if (!json || json.IsErroredOnProcessing || !Array.isArray(json.ParsedResults)) return '';
    var _out_4805 = [];
    for (var _i_8184 = 0; i < json.ParsedResults.length; i++) {
      if (json.ParsedResults[i] && json.ParsedResults[i].ParsedText) out.push(json.ParsedResults[i].ParsedText);
    }
    var _text_7661 = out.join('\n').trim();
    if (/rate\s*limit|ocr\.space|api\s*key|maximum\s*page/i.test(text)) return '';
    return text;
  }

  var _tesseractPromise_8291 = null;
  function loadTesseract() {
    if (typeof pageWin.Tesseract !== 'undefined') return Promise.resolve(pageWin.Tesseract);
    if (tesseractPromise) return tesseractPromise;
    tesseractPromise = new Promise(function (resolve) {
      var _s_471 = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = function () { resolve(pageWin.Tesseract || window.Tesseract || null); };
      s.onerror = function () { resolve(null); };
      (document.head || document.documentElement).appendChild(s);
    });
    return tesseractPromise;
  }

  async function callTesseract(b64) {
    try {
      var _T_7086 = await loadTesseract();
      if (!T || typeof T.recognize !== 'function') return '';
      var _out_6610 = await T.recognize(b64, 'eng');
      return out && out.data && out.data.text ? String(out.data.text).trim() : '';
    } catch (e) { return ''; }
  }

  function levenshtein(a, b) {
    a = String(a || '').toLowerCase();
    b = String(b || '').toLowerCase();
    var _m_6309 = a.length, n = b.length, dp = [];
    for (var _i_2388 = 0; i <= m; i++) {
      dp[i] = [i];
      for (var _j_6069 = 1; j <= n; j++) dp[i][j] = i === 0 ? j : 0;
    }
    for (var _r_3718 = 1; r <= m; r++) {
      for (var _c_1722 = 1; c <= n; c++) {
        dp[r][c] = a[r - 1] === b[c - 1]
          ? dp[r - 1][c - 1]
          : 1 + Math.min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]);
      }
    }
    return dp[m][n];
  }

  function extractBestDomainFromOcr(ocrText, taskInfo, requireMaskMatch) {
    if (!ocrText) return null;
    var _masks_5340 = taskInfo && taskInfo.masks ? taskInfo.masks : [],
        cleaned = String(ocrText)
          .replace(/https?\s*:\s*\/\s*\//gi, 'https://')
          .replace(/([a-z0-9])\s*[,\uff0c]\s*(com\.vn|net\.vn|edu\.vn|org\.vn|vn|com|net|org|io|info|co|me|xyz|app|dev|top|site|online|store|club|pro|tv|cc|gg|asia|biz)\b/gi, '$1.$2')
          .replace(/([a-z0-9])\s*\.\s*(com\.vn|net\.vn|edu\.vn|org\.vn|vn|com|net|org|io|info|co|me|xyz|app|dev|top|site|online|store|club|pro|tv|cc|gg|asia|biz)\b/gi, '$1.$2'),
        candidates = {};

    function addCandidate(rawDom, baseScore) {
      if (!rawDom) return;
      var _dom_3675 = String(rawDom).toLowerCase()
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .replace(/[\/›><"'(),;:\s].*$/, '')
        .replace(/^\.+|\.+$/g, '');
      if (!dom || dom.length < 4 || !isValidDomain(dom) || isIgnoredDomain(dom)) return;
      if (!candidates[dom]) candidates[dom] = { domain: dom, score: 0, count: 0 };
      candidates[dom].count += 1;
      candidates[dom].score += baseScore || 10;
      for (var _i_3016 = 0; i < masks.length; i++) {
        var _mk_8529 = masks[i];
        if (mk.regex && mk.regex.test(dom)) candidates[dom].score += 1000;
        else if (mk.suffix && dom.slice(-mk.suffix.length) === mk.suffix) {
          candidates[dom].score += 60;
          if (mk.prefix && dom.indexOf(mk.prefix) === 0) candidates[dom].score += 500;
        }
      }
    }

    var _urlRe_8137 = /https?:\/\/([a-z0-9][a-z0-9.\-]{1,61}\.[a-z]{2,}(?:\.[a-z]{2,})?)/gi, m;
    while ((m = urlRe.exec(cleaned)) !== null) addCandidate(m[1], 50);

    var _lines_7831 = cleaned.split(/\r?\n/),
        wordRe = /\b((?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\.[a-z]{2,})?)\b/gi;
    for (var _l_8135 = 0; l < lines.length; l++) {
      var _lineScore_9813 = l < 3 ? 30 : 15, wm;
      wordRe.lastIndex = 0;
      while ((wm = wordRe.exec(lines[l])) !== null) addCandidate(wm[1], lineScore);
    }

    for (var _k_7733 = 0; k < masks.length; k++) {
      var _mask_8577 = masks[k], pre = mask.prefix || '', suf = mask.suffix || '', sufNoDot = suf.replace(/^\./, '');
      for (var _existing_3028 in candidates) {
        if (suf && existing.slice(-suf.length) === suf && pre.length >= 3) {
          var _head_7618 = existing.slice(0, pre.length);
          if (levenshtein(head, pre) > 0 && levenshtein(head, pre) <= 2) {
            addCandidate(pre + existing.slice(pre.length), 800);
          }
        }
      }
      if (pre.length >= 3 && sufNoDot.length >= 2) {
        var _gluedRe_1305 = /\b([a-z0-9-]{5,40})\b/gi, gm;
        while ((gm = gluedRe.exec(cleaned)) !== null) {
          var _tok_9606 = gm[1].toLowerCase();
          if (tok.length > pre.length + sufNoDot.length && tok.slice(-sufNoDot.length) === sufNoDot) {
            var _tokPre_9746 = tok.slice(0, pre.length);
            if (tokPre === pre || (pre.length >= 4 && levenshtein(tokPre, pre) <= 1)) {
              var _mid_6833 = tok.slice(pre.length, tok.length - sufNoDot.length);
              if (/^[a-z0-9-]+$/.test(mid)) addCandidate(pre + mid + '.' + sufNoDot, 700);
            }
          }
        }
      }
    }

    var _best_1861 = null;
    for (var _d_6623 in candidates) {
      if (!best || candidates[d].score > best.score) best = candidates[d];
    }
    if (!best) return null;
    if (requireMaskMatch && masks.length > 0 && best.score < 500) return null;
    return best.domain;
  }

  async function ocrSingleImage(item, taskInfo) {
    var _b64_8467 = await imageToBase64(item);
    if (!b64) return null;
    var _variants_9593 = await preprocessOcrImage(b64),
        keys = ['helloworld', 'K89899142388957', 'K81724188988957'],
        accText = '',
        hasMasks = !!(taskInfo && taskInfo.masks && taskInfo.masks.length > 0);

    for (var _v_7450 = 0; v < Math.min(variants.length, 2); v++) {
      for (var _k_6808 = 0; k < keys.length; k++) {
        try {
          var _txt_3870 = await callOcrSpace(variants[v], 2, keys[k]);
          if (txt) {
            accText += '\n' + txt;
            var _dom_2441 = extractBestDomainFromOcr(accText, taskInfo, hasMasks);
            if (dom) return dom;
            break;
          }
        } catch (e) {}
      }
    }
    try {
      var _txt1_5648 = await callOcrSpace(variants[0], 1, keys[0]);
      if (txt1) {
        accText += '\n' + txt1;
        var _dom1_2013 = extractBestDomainFromOcr(accText, taskInfo, hasMasks);
        if (dom1) return dom1;
      }
    } catch (e) {}

    setStatus('Đang OCR dự phòng (Tesseract)…', true, 'info');
    var _tessTxt_5518 = await callTesseract(variants[0]);
    if (tessTxt) {
      accText += '\n' + tessTxt;
      var _dom2_443 = extractBestDomainFromOcr(accText, taskInfo, hasMasks);
      if (dom2) return dom2;
    }

    return extractBestDomainFromOcr(accText, taskInfo, false);
  }

  async function autoDiscoverAndSolve() {
    if (!isLicenseValid) return;
    if (isRunning || isOcrRunning) return;
    isOcrRunning = true;
    syncControls();
    try {
      var _wrapper_6260 = document.getElementById('advertise-html-wrapper'),
          taskInfo = parseTaskText(wrapper);
      if (taskInfo.directDomains.length > 0) {
        var _dom_1861 = taskInfo.directDomains[0],
            full = 'https://' + dom;
        ui.input.value = full;
        isOcrRunning = false;
        syncControls();
        setStatus('✓ Đã lấy domain: ' + dom, true, 'ok');
        await startBypass(full);
        return;
      }
      setStatus('Đang lấy ảnh hướng dẫn…', true, 'info');
      var _imgs_1753 = await waitGuideImages(wrapper, 6000);
      if (!imgs || imgs.length === 0) {
        setStatus('⊘ Không tìm thấy ảnh hướng dẫn — hãy nhập URL', false, 'warn');
        return;
      }
      var _foundDom_9443 = null, limit = Math.min(imgs.length, 3);
      for (var _i_6875 = 0; i < limit; i++) {
        setStatus('Đang OCR ảnh (' + (i + 1) + '/' + limit + ')…', true, 'info');
        foundDom = await ocrSingleImage(imgs[i], taskInfo);
        if (foundDom) break;
      }
      if (!foundDom) {
        setStatus('⊘ Không OCR được domain — hãy nhập tay', false, 'warn');
        return;
      }
      var _url_7219 = 'https://' + foundDom;
      ui.input.value = url;
      isOcrRunning = false;
      syncControls();
      setStatus('✓ Đã OCR: ' + foundDom + ' — bắt đầu giải…', true, 'ok');
      await startBypass(url);
    } catch (e) {
      setStatus('⊘ Lỗi tự động OCR — hãy nhập URL tay', false, 'warn');
    } finally {
      isOcrRunning = false;
      syncControls();
    }
  }

  function extractInternalLinks(html, baseUrl, allowNavLinks) {
    var _links_1588 = [], seen = {};
    try {
      var _base_9770 = new URL(baseUrl),
          baseHost = base.hostname.replace(/^www\./i, '').toLowerCase(),
          doc = new DOMParser().parseFromString(html, 'text/html'),
          anchors = doc.querySelectorAll('a[href], [data-href], [data-url]');

      for (var _i_8379 = 0; i < anchors.length; i++) {
        var _rawHref_6181 = (anchors[i].getAttribute('href') || anchors[i].getAttribute('data-href') || anchors[i].getAttribute('data-url') || '').trim();
        if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) continue;
        try {
          var _resolved_9856 = new URL(rawHref, base.href),
              host = resolved.hostname.replace(/^www\./i, '').toLowerCase();
          if (host !== baseHost) continue;
          if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') continue;
          resolved.protocol = base.protocol;
          resolved.hash = '';
          var _p_4721 = resolved.pathname;
          if (!p || p === '/' || p.length < 2) continue;
          if (/\.(?:jpe?g|png|gif|webp|svg|pdf|zip|rar|mp4|mp3|css|js|xml|json)$/i.test(p)) continue;
          if (/\/(?:wp-admin|wp-login|wp-json|feed|cart|checkout|my-account|login|register|tag|author)\b/i.test(p)) continue;
          if (!allowNavLinks && /\/(?:gioi-thieu|lien-he|tuyen-dung|chinh-sach|dieu-khoan|bac-si|doi-ngu)\b/i.test(p)) continue;

          var _cleanUrl_6275 = resolved.href;
          if (!seen[cleanUrl]) {
            seen[cleanUrl] = true;
            var _score_8278 = (p.indexOf('-') !== -1 ? 10 : 0) + Math.min(p.length, 35);
            if (/\/(?:tin-tuc|bai-viet|blog|news|kien-thuc|huong-dan|cam-nang|review|top-|khuyen-mai|the-thao|casino)/i.test(p)) {
              score += 25;
            }
            links.push({ url: cleanUrl, score: score });
          }
        } catch (e) {}
      }
    } catch (e) {}
    links.sort(function (a, b) { return b.score - a.score; });
    return links.map(function (x) { return x.url; });
  }

  function extractWidgets(html) {
    var _re_7763 = /<script[^>]+src=["'](?:https?:)?\/\/([^\/"']+)\/widget\/(service(?:-v\d+)?\.js)\?([^"']*)["']/gi,
        list = [], m;
    while ((m = re.exec(html)) !== null) {
      var _keyM_3149 = /(?:^|&)key=([^&"'\s]+)/.exec(m[3] || '');
      if (!keyM) continue;
      list.push({
        host: m[1],
        key: keyM[1],
        file: m[2],
        link: 'https://' + m[1] + '/widget/' + m[2] + '?key=' + keyM[1]
      });
    }
    return list;
  }

  function decodeJsEscapes(str) {
    if (!str) return str;
    return String(str)
      .replace(/\\x([0-9A-Fa-f]{2})/g, function (_, hex) {
        return String.fromCharCode(parseInt(hex, 16));
      })
      .replace(/\\u([0-9A-Fa-f]{4})/g, function (_, hex) {
        return String.fromCharCode(parseInt(hex, 16));
      });
  }

  function extractJsVar(code, name) {
    var _m_3113 = code.match(new RegExp('var\\s+' + name + '\\s*=\\s*[\'"]([^\'"]+)[\'"]'));
    return m ? decodeJsEscapes(m[1]) : null;
  }

  function extractJsNum(code, name) {
    var _m_7050 = code.match(new RegExp('var\\s+' + name + '\\s*=\\s*[\'"]?(-?[0-9]+(?:\\.[0-9]+)?)[\'"]?'));
    return m ? m[1] : null;
  }

  function parseWidgetConfig(jsCode) {
    var _decodedJs_1768 = decodeJsEscapes(jsCode);
    if (!/var\s+get_code\s*=\s*true\s*;/i.test(decodedJs)) {
      return { ok: false, reason: 'get_code != true' };
    }

    var _refRe_8485 = /var\s+ref_domain_list\s*=\s*\[([^\]]*)\]/g, rm, refList = [];
    while ((rm = refRe.exec(decodedJs)) !== null) {
      var _itemRe_1603 = /["']([^"']+)["']/g, im;
      while ((im = itemRe.exec(rm[1])) !== null) refList.push(im[1]);
    }

    var _filteredRefs_2348 = needGoogleRef
      ? refList.filter(function (r) { return /google/i.test(r); })
      : refList.filter(function (r) { return !/google/i.test(r); });

    if (needGoogleRef && filteredRefs.length === 0) return { ok: false, reason: 'không có ref google' };
    if (!needGoogleRef && refList.length !== 0) return { ok: false, reason: 'có ref (' + refList.length + ')' };

    var _epRe_4228 = /(?:get_code\.html|get_quest_code\.html)/g, epSeen = {}, endpoints = [], em;
    while ((em = epRe.exec(decodedJs)) !== null) {
      if (!epSeen[em[0]]) { epSeen[em[0]] = true; endpoints.push(em[0]); }
    }
    if (endpoints.length === 0) return { ok: false, reason: 'không có endpoint' };

    var _uuidName_6371 = extractJsVar(decodedJs, 'uuid_name'),
        domain = extractJsVar(decodedJs, 'traffic_domain'),
        key = null, code = null, session = null;

    if (!domain) {
      var _dm_5227 = decodedJs.match(/["']https?:\/\/["']\s*\+\s*([A-Za-z_$][\w$]*)\s*\+\s*["']\/widget\//);
      if (dm) domain = extractJsVar(decodedJs, dm[1]);
    }
    var _km_2590 = decodedJs.match(/[?&]key=["']\s*\+\s*([A-Za-z_$][\w$]*)/);
    if (km) key = extractJsVar(decodedJs, km[1]);
    if (!key) key = extractJsVar(decodedJs, 'traffic_key');

    var _cm_9038 = decodedJs.match(/[?&]code=["']\s*\+\s*([A-Za-z_$][\w$]*)/);
    if (cm) code = extractJsVar(decodedJs, cm[1]);
    if (!code) code = extractJsVar(decodedJs, 'traffic_id');

    var _sm_4254 = decodedJs.match(/traffic_session=["']\s*\+\s*([A-Za-z_$][\w$]*)/);
    if (sm) session = extractJsVar(decodedJs, sm[1]);
    if (!session) session = extractJsVar(decodedJs, 'traffic_session');
    if (!session) {
      var _vm_444 = decodedJs.match(/var\s+(v[a-f0-9]{5,})\s*=\s*['"]([^'"]+)['"]/i);
      if (vm) session = decodeJsEscapes(vm[2]);
    }
    if (!session) {
      var _hm_5064 = decodedJs.match(/var\s+([A-Za-z_$][\w$]*)\s*=\s*['"]([0-9a-f]{24})['"]/i);
      if (hm) session = hm[2];
    }

    if (!key || !code || !session || !domain) return { ok: false, reason: 'thiếu tham số widget' };

    var _reserved_4156 = {
      screen: 1, browser: 1, browserVersion: 1, browserMajorVersion: 1, mobile: 1,
      os: 1, osVersion: 1, cookies: 1, flashVersion: 1, lang: 1, client_id: 1,
      pathname: 1, href: 1, hostname: 1, request: 1, publisher_id: 1, slot_id: 1,
      id: 1, key: 1, code: 1, traffic_session: 1
    };
    var _sSeen_9884 = {}, scrollKeys = [];
    function addScrollKey(k) {
      k = decodeJsEscapes(k || '').trim();
      if (!k || reserved[k] || sSeen[k] || !/^[A-Za-z_$][\w$-]*$/.test(k)) return;
      sSeen[k] = true;
      scrollKeys.push(k);
    }

    var _p1_3262 = /jscd\.hasOwnProperty\(\s*['"]([^'"]+)['"]\s*\)/g, m1;
    while ((m1 = p1.exec(decodedJs)) !== null) addScrollKey(m1[1]);

    var _p2_6345 = /\bjscd\.([A-Za-z_$][\w$]*)\s*(?:\+=|-=|\+\+|--|=)/g, m2;
    while ((m2 = p2.exec(decodedJs)) !== null) addScrollKey(m2[1]);

    var _p3_4856 = /\bjscd\[\s*['"]([^'"]+)['"]\s*\]\s*(?:\+=|-=|\+\+|--|=)/g, m3;
    while ((m3 = p3.exec(decodedJs)) !== null) addScrollKey(m3[1]);

    var _p4_2676 = /\bjscd\[\s*([A-Za-z_$][\w$]*)\s*\]\s*(?:\+=|-=|\+\+|--|=)/g, m4;
    while ((m4 = p4.exec(decodedJs)) !== null) {
      var _varVal_1066 = extractJsVar(decodedJs, m4[1]);
      if (varVal) addScrollKey(varVal);
    }

    var _hasScrollHook_529 = /(?:onscroll|scroll|mousewheel|wheel|touchmove)/i.test(decodedJs);
    if (hasScrollHook && scrollKeys.length === 0) {
      addScrollKey('scroll');
      addScrollKey('mouse_scroll');
      addScrollKey('scroll_count');
    }

    return {
      ok: true,
      endpoints: endpoints,
      roles: { key: key, code: code, session: session, domain: domain, uuidName: uuidName },
      totalStep: endpoints[0] === 'get_quest_code.html' ? '2' : '1',
      scrollKeys: scrollKeys,
      hasScrollHook: hasScrollHook
    };
  }

  function evalClientChallenge(jsCode, scopeVars) {
    if (!jsCode || !String(jsCode).trim()) {
      return { ok: true, empty: true, value: undefined, jscd: scopeVars.jscd };
    }
    try {
      var _targetUrlObj_2257 = new URL(currentTargetUrl),
          simScrollY = Math.floor(Math.random() * 450) + 280,
          fakeLocation = {
            href: targetUrlObj.href,
            origin: targetUrlObj.origin,
            protocol: targetUrlObj.protocol,
            host: targetUrlObj.host,
            hostname: targetUrlObj.hostname,
            port: targetUrlObj.port,
            pathname: targetUrlObj.pathname,
            search: targetUrlObj.search,
            hash: targetUrlObj.hash,
            toString: function () { return targetUrlObj.href; }
          },
          fakeDocEl = {
            scrollTop: simScrollY,
            scrollHeight: 2800,
            clientHeight: 820
          },
          fakeDocument;

      try {
        fakeDocument = new Proxy(document, {
          get: function (target, prop) {
            if (prop === 'URL' || prop === 'documentURI') return targetUrlObj.href;
            if (prop === 'domain') return targetUrlObj.hostname;
            if (prop === 'referrer') return needGoogleRef ? 'https://www.google.com/' : '';
            if (prop === 'location') return fakeLocation;
            if (prop === 'documentElement') return fakeDocEl;
            var _val_9436 = target[prop];
            return typeof val === 'function' ? val.bind(target) : val;
          }
        });
      } catch (proxyErr) {
        fakeDocument = {
          URL: targetUrlObj.href,
          documentURI: targetUrlObj.href,
          domain: targetUrlObj.hostname,
          referrer: needGoogleRef ? 'https://www.google.com/' : '',
          location: fakeLocation,
          documentElement: fakeDocEl,
          cookie: ''
        };
      }

      var _keys_2843 = Object.keys(scopeVars || {}),
          prologue = 'var _scrollY_7481 = ' + simScrollY + ', pageYOffset = ' + simScrollY + ';\n';
      for (var _i_81 = 0; i < keys.length; i++) {
        prologue += 'var ' + keys[i] + ' = ' + JSON.stringify(scopeVars[keys[i]]) + ';\n';
      }
      var _runner_3403 = new Function(
        'location',
        'document',
        prologue +
        'var ___r_1324 = eval(' + JSON.stringify(jsCode) + ');\n' +
        'return { r: __r, jscd: (typeof jscd !== "undefined" ? jscd : null) };'
      );
      var _out_7918 = runner.call(pageWin, fakeLocation, fakeDocument);
      return { ok: true, value: out.r, jscd: out.jscd || scopeVars.jscd };
    } catch (e) {
      return { ok: false, err: e && e.message ? e.message : String(e), jscd: scopeVars.jscd };
    }
  }

  function detectBrowser() {
    var _ua_8685 = navigator.userAgent, ver = navigator.appVersion, name = navigator.appName,
        vStr = '' + parseFloat(ver), vMaj = parseInt(ver, 10), idx;
    if ((idx = ua.indexOf('OPR')) !== -1) { name = 'Opera'; vStr = ua.substring(idx + 4); }
    else if ((idx = ua.indexOf('Chrome')) !== -1) { name = 'Chrome'; vStr = ua.substring(idx + 7); }
    else if ((idx = ua.indexOf('Safari')) !== -1) { name = 'Safari'; vStr = ua.substring(idx + 7); }
    else if ((idx = ua.indexOf('Firefox')) !== -1) { name = 'Firefox'; vStr = ua.substring(idx + 8); }
    var _cut_8066;
    if ((cut = vStr.indexOf(';')) !== -1) vStr = vStr.substring(0, cut);
    if ((cut = vStr.indexOf(' ')) !== -1) vStr = vStr.substring(0, cut);
    if ((cut = vStr.indexOf(')')) !== -1) vStr = vStr.substring(0, cut);
    vMaj = parseInt('' + vStr, 10);
    if (isNaN(vMaj)) { vStr = '' + parseFloat(ver); vMaj = parseInt(ver, 10); }
    return { browser: name, browserVersion: vStr, browserMajorVersion: vMaj };
  }

  function detectOS() {
    var _ua_937 = navigator.userAgent, os = '-', osVer = '-',
        rules = [
          { s: 'Windows 10', r: /(Windows 10.0|Windows NT 10.0)/ },
          { s: 'Windows 8.1', r: /(Windows 8.1|Windows NT 6.3)/ },
          { s: 'Windows 7', r: /(Windows 7|Windows NT 6.1)/ },
          { s: 'Android', r: /Android/ },
          { s: 'Linux', r: /(Linux|X11)/ },
          { s: 'iOS', r: /(iPhone|iPad|iPod)/ },
          { s: 'Mac OS X', r: /Mac OS X/ }
        ];
    for (var _i_1190 = 0; i < rules.length; i++) {
      if (rules[i].r.test(ua)) { os = rules[i].s; break; }
    }
    if (/Windows/.test(os)) {
      var _wm_4834 = /Windows (.*)/.exec(os);
      osVer = wm ? wm[1] : '-';
      os = 'Windows';
    } else if (os === 'Android') {
      var _am_8052 = /Android ([\.\_\d]+)/.exec(ua);
      osVer = am ? am[1] : '-';
    } else if (os === 'Mac OS X') {
      var _mm_482 = /Mac OS X (10[\.\_\d]+)/.exec(ua);
      osVer = mm ? mm[1] : '-';
    }
    return { os: os, osVersion: osVer };
  }

  function generateUUID() {
    var _d_8435 = new Date().getTime();
    if (window.performance && typeof window.performance.now === 'function') d += performance.now();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var _r_5891 = (d + Math.random() * 16) % 16 | 0;
      d = Math.floor(d / 16);
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  var _browserInfo_2179 = detectBrowser(),
      osInfo = detectOS(),
      isMobile = /Mobile|mini|Fennec|Android|iP(ad|od|hone)/.test(navigator.appVersion);

  function buildDeviceFingerprint() {
    var _u_1202 = new URL(currentTargetUrl);
    return {
      screen: screen.width + ' x ' + screen.height,
      browser: browserInfo.browser,
      browserVersion: browserInfo.browserVersion,
      browserMajorVersion: browserInfo.browserMajorVersion,
      mobile: isMobile,
      os: osInfo.os,
      osVersion: osInfo.osVersion,
      cookies: true,
      flashVersion: 'no check',
      lang: 'vi',
      client_id: generateUUID(),
      pathname: u.pathname,
      href: u.href,
      hostname: u.hostname
    };
  }

  function isCodeMatchingPagePrefix(code) {
    var _pfx_5753 = getFormField('prefix');
    if (!pfx || !code) return true;
    var _c_3374 = String(code).trim().toLowerCase(),
        p = String(pfx).trim().toLowerCase();
    if (p.length >= 1 && p.length <= 5 && c.length > p.length) {
      return c.indexOf(p) === 0;
    }
    return true;
  }

  function pickDistinctStep2Url(prevUrl, subpagePool) {
    var _prevNorm_4669 = String(prevUrl || '').replace(/\/+$/, '');
    if (Array.isArray(subpagePool)) {
      for (var _i_5618 = 0; i < subpagePool.length; i++) {
        var _cand_7584 = subpagePool[i];
        if (cand && String(cand).replace(/\/+$/, '') !== prevNorm) {
          return cand;
        }
      }
    }
    try {
      var _u_444 = new URL(prevUrl);
      if (u.pathname === '/' || u.pathname === '') {
        u.pathname = '/gioi-thieu';
      } else {
        u.pathname = '/';
      }
      return u.href;
    } catch (e) {
      return prevUrl;
    }
  }

  async function loadWidgetContext(widget) {
    try {
      var _res_9029 = await httpRequest(widget.link, { method: 'GET', headers: getHeaders() });
      if (!res || res.status < 200 || res.status >= 400) return null;
      var _body_7355 = res.responseText || '',
          cfg = parseWidgetConfig(body);
      if (!cfg.ok) return null;
      return { body: body, v: cfg };
    } catch (e) { return null; }
  }

  async function executeWidget(widget, initCtx, subpagePool) {
    var _retries_5421 = 0,
        questId = null,
        prevJscd = null,
        prevScrollKeys = [],
        totalStep = initCtx.v.totalStep,
        curStep = 1,
        ctx = initCtx,
        phase = 'page';

    function stepLabel() {
      return Math.min(curStep, parseInt(totalStep, 10)) + '/' + totalStep;
    }

    while (true) {
      try {
        if (phase === 'page') {
          var _body_9811, cfg;
          if (ctx) {
            body = ctx.body;
            cfg = ctx.v;
            ctx = null;
          } else {
            var _wRes_237 = await httpRequest(widget.link, { method: 'GET', headers: getHeaders() });
            body = wRes.responseText || '';
            cfg = parseWidgetConfig(body);
            if (!cfg.ok) return null;
          }

          totalStep = cfg.totalStep;
          var _endpoint_2492 = cfg.endpoints[0],
              roles = cfg.roles,
              scrollKeys = cfg.scrollKeys || [],
              wait1 = extractJsNum(body, 'traffic_wait_time'),
              wait2 = totalStep === '2' ? extractJsNum(body, 'traffic_step_2_wait_time') : null,
              jscd;

          if (prevJscd) {
            jscd = Object.assign({}, prevJscd);
            for (var _s_4842 = 0; s < prevScrollKeys.length; s++) delete jscd[prevScrollKeys[s]];
            delete jscd.request;
            try {
              var _step2UrlObj_4035 = new URL(currentTargetUrl);
              jscd.pathname = step2UrlObj.pathname;
              jscd.href = step2UrlObj.href;
            } catch (e) {}
          } else {
            jscd = buildDeviceFingerprint();
          }

          for (var _k_6721 = 0; k < scrollKeys.length; k++) {
            jscd[scrollKeys[k]] = Math.floor(Math.random() * 25) + 18;
          }

          var _paramsStr_8974 = new URLSearchParams(jscd).toString(),
              postBody = 'traffic_session=' + encodeURIComponent(roles.session) +
                         '&key=' + encodeURIComponent(roles.key) + '&' + paramsStr,
              rawWait = prevJscd ? wait2 : wait1,
              waitSec = parseFloat(rawWait);
          if (isNaN(waitSec) || waitSec < 0) waitSec = 0;

          var _clientRes_1201 = await httpRequest('https://' + roles.domain + '/widget/client.js', {
            method: 'POST',
            data: postBody,
            headers: postHeaders()
          });
          retries = 0;

          var _challengeJs_6343 = clientRes.responseText || '',
              evalOut = evalClientChallenge(challengeJs, { jscd: jscd }),
              updatedJscd = evalOut.jscd || jscd;

          var _waitMs_9976 = Math.round(waitSec * 1000) + (waitSec > 0 ? 1500 : 0);
          var _waitMsg_918 = (cfg.hasScrollHook ? 'Giả lập cuộn & chờ (' : 'Chờ bước (') + stepLabel() + ')';
          await sleepWithCountdown(waitMs, waitMsg);

          for (var _m_7030 = 0; m < scrollKeys.length; m++) {
            var _sk_8925 = scrollKeys[m],
                curVal = parseInt(updatedJscd[sk], 10);
            if (isNaN(curVal) || curVal < 1) curVal = Math.floor(Math.random() * 25) + 18;
            updatedJscd[sk] = curVal + Math.floor(Math.random() * 20) + 12;
          }

          var _query_990 = new URLSearchParams();
          if (questId) query.set('id', questId);
          query.set('code', roles.code);
          query.set('traffic_session', roles.session);
          query.set('key', roles.key);
          Object.keys(updatedJscd).forEach(function (prop) {
            if (prop === 'id') return;
            query.append(prop, updatedJscd[prop]);
          });

          phase = 'endpoint';
        }

        if (phase === 'endpoint') {
          var _codeRes_6553 = await httpRequest('https://' + roles.domain + '/widget/' + endpoint + '?' + query.toString(), {
            method: 'GET',
            headers: getHeaders()
          });
          retries = 0;
          phase = 'page';

          var _data_9843;
          try {
            var _parsed_8301 = JSON.parse((codeRes.responseText || '').trim());
            data = Array.isArray(parsed) ? parsed[0] : parsed;
          } catch (e) { return null; }

          if (!data) return null;
          if (data.id) {
            questId = data.id;
            prevJscd = updatedJscd;
            prevScrollKeys = scrollKeys;
            curStep = Math.min(curStep + 1, parseInt(totalStep, 10));

            var _nextUrl_4978 = pickDistinctStep2Url(currentTargetUrl, subpagePool);
            currentTargetUrl = nextUrl;
            if (ui.input) ui.input.value = currentTargetUrl;
            setStatus('Qua bước 2 (chuyển trang con)…', true);
            continue;
          }

          var _extractedCode_7983 = stripHtml(data.html || data.code || data.password || '');
          if (extractedCode) {
            if (!isCodeMatchingPagePrefix(extractedCode)) {
              setStatus('⊘ Mã không khớp tiền tố — thử widget khác…', true, 'warn');
              return null;
            }
            setStatus('✓ Đã có mã', false, 'ok');
            return extractedCode;
          }
          var _serverMsg_6506 = data.info || data.msg || data.message || data.error || '';
          if (serverMsg) {
            setStatus('⊘ Widget từ chối: ' + stripHtml(serverMsg), false, 'warn');
          }
          return null;
        }
      } catch (err) {
        if (retries >= MAX_RETRY) return null;
        retries++;
        var _backoff_7004 = Math.min(1000 * Math.pow(2, retries - 1), 16000);
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          setStatus('⚠ Mất mạng — chờ kết nối lại để tiếp tục bước ' + stepLabel(), true, 'warn');
          await waitOnline(120000);
        }
        await sleepWithCountdown(backoff);
      }
    }
  }

  function getFormField(name) {
    var _el_311 = document.querySelector('input[name="' + name + '"]') || document.querySelector('textarea[name="' + name + '"]');
    return el && el.value ? String(el.value).trim() : '';
  }

  function detectApiHost() {
    try {
      var _m_7485 = document.documentElement.innerHTML.match(/https:\/\/[a-z0-9-]+\.link4m\.app/gi);
      if (m && m[0]) return m[0];
    } catch (e) {}
    return DEFAULT_API_HOST;
  }

  function link4mPostHeaders() {
    return {
      'accept': '*/*',
      'accept-language': 'vi,en;q=0.9,en-US;q=0.8',
      'cache-control': 'no-cache',
      'content-type': 'application/x-www-form-urlencoded; charset=UTF-8',
      'pragma': 'no-cache',
      'referer': location.href,
      'x-requested-with': 'XMLHttpRequest'
    };
  }

  function triggerRecaptcha() {
    try {
      var _g_8137 = pageWin.grecaptcha || window.grecaptcha;
      if (!g || typeof g.execute !== 'function') return;
      [undefined, 0, 1, 2].forEach(function (id) {
        try {
          var _p_2460 = id === undefined ? g.execute() : g.execute(id);
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) {}
      });
    } catch (e) {}
  }

  function readRecaptchaToken() {
    var _inputs_9963 = document.querySelectorAll('[name="g-recaptcha-response"], textarea#g-recaptcha-response');
    for (var _i_2435 = 0; i < inputs.length; i++) {
      var _val_9210 = (inputs[i].value || '').trim();
      if (val) return val;
    }
    try {
      var _g_9704 = pageWin.grecaptcha || window.grecaptcha;
      if (g && typeof g.getResponse === 'function') {
        for (var _idx_9441 = 0; idx < 4; idx++) {
          var _tok_5898 = '';
          try { tok = (g.getResponse(idx) || '').trim(); } catch (e) {}
          if (tok) return tok;
        }
      }
    } catch (e) {}
    return '';
  }

  async function waitRecaptchaSolved() {
    var _tid_5519 = 'recaptcha';
    timers[tid] = { label: '', end: Date.now() + CAPTCHA_TIMEOUT, dur: CAPTCHA_TIMEOUT };
    setStatus('Đang chờ giải reCaptcha…', true);
    var _start_1674 = Date.now();
    try {
      while (Date.now() - start < CAPTCHA_TIMEOUT) {
        var _tok_7801 = readRecaptchaToken();
        if (tok) return tok;
        await sleepWithCountdown(500);
      }
    } finally {
      delete timers[tid];
    }
    return null;
  }

  async function submitCodeAndGetFinalUrl(passwordCode) {
    var _alias_8407 = getFormField('alias'),
        campaignId = getFormField('campaign_id'),
        displayId = getFormField('display_id'),
        prefix = getFormField('prefix') || passwordCode;

    if (!alias || !campaignId || !displayId) {
      setStatus('⊘ Không tìm thấy form lấy mã trên trang Link4m', false, 'warn');
      return;
    }

    var _apiHost_7958 = detectApiHost(),
        hasCaptcha = !!document.querySelector('[name="g-recaptcha-response"], .g-recaptcha, iframe[src*="recaptcha"], iframe[src*="google.com/recaptcha"]'),
        captchaToken = '';

    if (hasCaptcha) {
      showNotice();
      triggerRecaptcha();
      captchaToken = (await waitRecaptchaSolved()) || '';
      hideNotice();
      if (!captchaToken) {
        setStatus('✗ Chờ reCaptcha quá 5 phút', false, 'err');
        return;
      }
    }

    setStatus('Đang lấy URL đích…', true);
    var _payload_7608 = 'password=' + encodeURIComponent(passwordCode) +
                  '&alias=' + encodeURIComponent(alias) +
                  '&campaign_id=' + encodeURIComponent(campaignId) +
                  '&display_id=' + encodeURIComponent(displayId) +
                  '&prefix=' + encodeURIComponent(prefix) +
                  '&g-recaptcha-response=' + encodeURIComponent(captchaToken);

    var _res_8111;
    try {
      res = await httpRequest(apiHost + '/links/get-link-info', {
        method: 'POST',
        data: payload,
        timeout: 30000,
        withCredentials: true,
        headers: link4mPostHeaders()
      });
    } catch (e) {
      setStatus('✗ Lấy URL thất bại (' + (formatErr(e) || 'lỗi mạng') + ')', false, 'err');
      return;
    }

    var _rawResp_2770 = (res && res.responseText ? res.responseText : '').trim();
    var _json_7012 = null;
    try { json = JSON.parse(rawResp); } catch (e) {}
    if (!json) {
      setStatus('✗ Lấy URL thất bại (phản hồi không hợp lệ)', false, 'err');
      return;
    }

    if (json.success && json.url) {
      showResult(json.url);
      setStatus('✓ Lấy URL thành công!', false, 'ok');
    } else {
      var _errText_9160 = json.info || json.message || json.msg || json.error || 'Lấy URL thất bại';
      setStatus('✗ ' + stripHtml(errText), false, 'err');
      return;
    }

    try {
      var _clickPayload_4893 = 'campaign_id=' + encodeURIComponent(campaignId) +
                         '&display_id=' + encodeURIComponent(displayId) +
                         '&code=' + encodeURIComponent(prefix);
      httpRequest(apiHost + '/widget/click.html', {
        method: 'POST',
        data: clickPayload,
        timeout: 30000,
        withCredentials: true,
        headers: link4mPostHeaders()
      }).catch(function () {});
    } catch (e) {}
  }

  async function runWidgetsOnPage(html, subpagePool) {
    var _widgets_1657 = extractWidgets(html);
    if (widgets.length === 0) return null;
    var _valid_4123 = [];
    for (var _i_4831 = 0; i < widgets.length; i++) {
      var _ctx_7493 = await loadWidgetContext(widgets[i]);
      if (ctx) valid.push({ w: widgets[i], ctx: ctx });
    }
    if (valid.length === 0) return null;
    setStatus('Đang chạy ' + valid.length + ' widget…', true);
    for (var _j_8765 = 0; j < valid.length; j++) {
      var _res_9320 = await executeWidget(valid[j].w, valid[j].ctx, subpagePool);
      if (res) return res;
    }
    return null;
  }

  async function startBypass(rawUrl) {
    if (!isLicenseValid) return;
    if (isRunning) return;
    var _norm_8623 = normalizeInputUrl(rawUrl);
    if (norm.err === 'link4m') {
      setStatus('✗ Đừng nhập URL "Link4m" — hãy nhập URL nhiệm vụ', false, 'err');
      return;
    }
    if (norm.err === 'empty') {
      setStatus('✗ Chưa nhập URL', false, 'err');
      return;
    }
    if (norm.err) {
      setStatus('✗ URL không hợp lệ', false, 'err');
      return;
    }

    isRunning = true;
    hideResult();
    hideNotice();
    syncControls();

    try {
      initialUrl = norm.url;
      currentTargetUrl = initialUrl;
      setStatus('Đang tải trang nhiệm vụ…', true);

      var _fetched_4274 = await fetchTargetPage(initialUrl, needGoogleRef ? 'https://www.google.com/' : '');
      if (!fetched.ok) {
        if (fetched.status === 403 || fetched.status === 503) {
          setStatus('✗ Trang đích chặn truy cập (HTTP ' + fetched.status + ' / Cloudflare)', false, 'err');
        } else if (fetched.status >= 400) {
          setStatus('✗ Trang đích lỗi HTTP ' + fetched.status, false, 'err');
        } else {
          setStatus('✗ Không kết nối được trang đích (hãy bật 1.1.1.1 / WARP nếu bị nhà mạng chặn)', false, 'err');
        }
        return;
      }

      var _pageRes_3527 = fetched.res;
      currentTargetUrl = fetched.usedUrl || initialUrl;
      if (ui.input) ui.input.value = currentTargetUrl;

      var _rootHtml_9426 = pageRes.responseText || '',
          subpages = extractInternalLinks(rootHtml, currentTargetUrl, false),
          allNavSubpages = extractInternalLinks(rootHtml, currentTargetUrl, true),
          step2Pool = subpages.length > 0 ? subpages : allNavSubpages,
          parsedTarget = new URL(currentTargetUrl),
          rootWidgets = extractWidgets(rootHtml),
          codeFound = null,
          foundAnyWidget = rootWidgets.length > 0;

      if (rootWidgets.length > 0) {
        codeFound = await runWidgetsOnPage(rootHtml, step2Pool);
      }

      if (!codeFound && (parsedTarget.pathname === '/' || parsedTarget.pathname.length <= 1) && subpages.length > 0) {
        var _maxTrySub_1573 = Math.min(subpages.length, 3);
        for (var _sIdx_1497 = 0; sIdx < maxTrySub; sIdx++) {
          var _pickedSubpage_8874 = subpages[sIdx];
          setStatus('Đang mở bài viết con (' + (sIdx + 1) + '/' + maxTrySub + ')…', true);
          var _subFetched_5859 = await fetchTargetPage(pickedSubpage, currentTargetUrl);
          if (subFetched.ok && subFetched.res && subFetched.res.responseText) {
            var _subWidgets_3065 = extractWidgets(subFetched.res.responseText);
            if (subWidgets.length > 0) {
              foundAnyWidget = true;
              currentTargetUrl = subFetched.usedUrl || pickedSubpage;
              if (ui.input) ui.input.value = currentTargetUrl;
              var _subPool_1399 = extractInternalLinks(subFetched.res.responseText, currentTargetUrl, true);
              if (subPool.length === 0) subPool = step2Pool;
              codeFound = await runWidgetsOnPage(subFetched.res.responseText, subPool);
              if (codeFound) break;
            }
          }
        }
      }

      if (!codeFound) {
        if (!foundAnyWidget) {
          setStatus('✗ Không tìm thấy widget Link4m trên trang này', false, 'err');
        } else {
          setStatus('⊘ Không lấy được mã hợp lệ (hãy dán link bài viết cụ thể ở Bước 3)', false, 'warn');
        }
        return;
      }

      await submitCodeAndGetFinalUrl(codeFound);
    } catch (e) {
      setStatus('✗ Có lỗi xảy ra: ' + formatErr(e), false, 'err');
    } finally {
      isRunning = false;
      syncControls();
    }
  }

  function isCloudflareChallenge() {
    var _t_4794 = (document.title || '').trim().toLowerCase().replace(/[.…]+/g, '');
    return t === 'chờ một chút' || t === 'just a moment';
  }

  async function waitCloudflare() {
    if (!isCloudflareChallenge()) return;
    setStatus('⏳ Chờ Cloudflare…', true);
    while (isCloudflareChallenge()) await sleepWithCountdown(500);
  }

  function waitPageLoad() {
    return new Promise(function (resolve) {
      if (document.readyState === 'complete') return resolve('already');
      var _done_4683 = false;
      function finish(tag) {
        if (done) return;
        done = true;
        clearInterval(iv);
        resolve(tag);
      }
      var _iv_2051 = setInterval(function () {
        if (document.readyState === 'complete') finish('load');
      }, 400);
      window.addEventListener('load', function () { finish('load'); }, { once: true });
      setTimeout(function () { finish('fallback'); }, LOAD_TIMEOUT);
    });
  }

  function hasGateCaptcha(root) {
    var _h4s_6092 = (root || document).querySelectorAll('h4');
    for (var _i_2120 = 0; i < h4s.length; i++) {
      if (/check captcha để tiếp tục tới trang đích|check the captcha to continue to the landing page/i.test((h4s[i].textContent || '').replace(/\s+/g, ' '))) {
        return true;
      }
    }
    return false;
  }

  async function waitInstructionWrapper() {
    var _tid_1416 = 'wrapper';
    timers[tid] = { label: 'Chờ nội dung trang', end: Date.now() + WRAPPER_TIMEOUT };
    setStatus('Chờ nội dung hướng dẫn…', true);
    var _start_1780 = Date.now(), wrapper = null, blockedByCaptcha = false;
    try {
      while (Date.now() - start < WRAPPER_TIMEOUT) {
        wrapper = document.getElementById('advertise-html-wrapper');
        if (wrapper && (wrapper.innerHTML || '').trim() !== '') {
          if (hasGateCaptcha(wrapper)) { blockedByCaptcha = true; wrapper = null; }
          break;
        }
        wrapper = null;
        if (hasGateCaptcha(document)) { blockedByCaptcha = true; break; }
        await sleepWithCountdown(300);
      }
    } finally {
      delete timers[tid];
    }

    if (blockedByCaptcha) {
      setStatus('Chưa có nhiệm vụ — hãy giải reCaptcha trên trang để tiếp tục', false, 'warn');
      toggleForm(false);
      return false;
    }
    if (!wrapper) {
      setStatus('⛔ Dừng — không có nội dung hướng dẫn', false, 'err');
      return false;
    }

    setStatus('Đang kiểm tra hướng dẫn…', true);
    var _heading_8764 = null, gStart = Date.now();
    while (Date.now() - gStart < GUIDE_TIMEOUT) {
      var _curWrap_2121 = document.getElementById('advertise-html-wrapper') || wrapper,
          h4 = curWrap ? curWrap.querySelector('h4') : null;
      if (h4 && /HƯỚNG\s*DẪN\s*LẤY\s*MÃ/i.test(h4.textContent || '')) {
        heading = h4;
        break;
      }
      await sleepWithCountdown(250);
    }

    if (heading) {
      var _box_739 = document.getElementById('advertise-html-wrapper') || wrapper,
          links = box.querySelectorAll('a[href]'),
          foundGoogle = false;
      for (var _i_7129 = 0; i < links.length; i++) {
        if (/google\.com/i.test(links[i].getAttribute('href') || '')) {
          foundGoogle = true;
          break;
        }
      }
      needGoogleRef = foundGoogle;
    } else {
      needGoogleRef = false;
    }
    return true;
  }

  function bootstrap() {
    if (/^\/go\/not-found/.test(location.pathname)) return;
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
      return;
    }

    startTelegramBotWorker();
    mountUI();

    var _saved_7982 = readSavedKey(),
        check = checkKeyDirect(saved);
    applyLicenseState(check.ok, check.ok ? check : null);

    (async function () {
      if (!isLicenseValid) {
        setStatus(check.msg && saved ? ('🔒 ' + check.msg) : '🔒 Vui lòng nhập Key để mở khóa tool', false, 'warn');
        await waitForKeyUnlock();
      }
      await waitCloudflare();
      await waitPageLoad();
      var _ok_8478 = await waitInstructionWrapper();
      if (!ok) return;
      isReady = true;
      syncControls();
      toggleForm(true);
      await autoDiscoverAndSolve();
    }());
  }

  bootstrap();
}());
