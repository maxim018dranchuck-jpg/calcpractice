(function () {
  'use strict';
var PRICES = {
  cam_dome: 46256,   
  cam_out:  3596,   
  nvr:      27426,  
  hdd:      19585,  
  poe:      28000,  
  utp:      28,     
  utp6:     36,   

  outlet:   450,    
  panel:    4500,   
  cord:     180,   
  cabinet:  14000,  
  sw24:     16000,

  w_cam:    2200,  
  w_cable:  55,     
  w_nvr:    9000,   
  w_pnr:    1200,   
  w_port:   650,
  w_test:   350,    
  w_cab:    6000,
};
var CAMMUL = { '2': 0.8, '4': 1, '8': 1.7 };
var LOW = 0.85, HIGH = 1.2;
var PRICES_NOTE = 'Цены за единицу взяты как медианы по заключенным контрактам из ЕИС (zakupki.gov.ru).';
var BITRATE = { '2': 1.5, '4': 3, '8': 6 };

  function $(id) { return document.getElementById(id); }
  function num(id, min, max) {
    var v = parseFloat(String($(id).value).replace(',', '.'));
    if (!isFinite(v)) v = 0;
    return Math.min(max, Math.max(min, v));
  }
  function fmt(n) {
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(Math.round(n));
  }
  function fmt1(n) {
    return new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format(n);
  }
  function rub(n) { return fmt(n) + '\u00A0₽'; }

  function calcVideo() {
    var dome = Math.floor(num('v_dome', 0, 2000));
    var out = Math.floor(num('v_out', 0, 2000));
    var cams = dome + out;
    var res = $('v_res').value;
    var codec = $('v_codec').value;
    var mode = parseFloat($('v_mode').value);
    var days = num('v_days', 1, 365);
    var len = num('v_len', 0, 500);
    var works = $('v_works').checked;

    var mbps = BITRATE[res] * (codec === 'h264' ? 1.7 : 1) * mode;
    var gbDay = cams * mbps * 86400 / 8 / 1000;
    var tb = gbDay * days / 1000 * 1.2;
    var disks = cams ? Math.ceil(tb / 7.2) : 0;
    var nvr = cams ? Math.max(Math.ceil(cams / 32), Math.ceil(disks / 8)) : 0;
    var sw = Math.ceil(cams / 24);
    var watts = (dome * 8 + out * 12) * 1.2;
    var cable = Math.ceil(cams * len * 1.1);
    var mul = CAMMUL[res];

    var rows = [
      { g: 'eq', id: 'cam_dome', name: 'IP-камера купольная, ' + res + ' Мп', unit: 'шт', q: dome, mul: mul },
      { g: 'eq', id: 'cam_out', name: 'IP-камера уличная, ' + res + ' Мп', unit: 'шт', q: out, mul: mul },
      { g: 'eq', id: 'nvr', name: 'Видеорегистратор, 32 канала', unit: 'шт', q: nvr },
      { g: 'eq', id: 'hdd', name: 'Жесткий диск 8 ТБ', unit: 'шт', q: disks },
      { g: 'eq', id: 'poe', name: 'Коммутатор PoE, 24 порта', unit: 'шт', q: sw },
      { g: 'eq', id: 'utp', name: 'Кабель UTP кат. 5e', unit: 'м', q: cable }
    ];
    if (works) {
      rows.push(
        { g: 'work', id: 'w_cam', name: 'Монтаж и настройка камеры', unit: 'шт', q: cams },
        { g: 'work', id: 'w_cable', name: 'Прокладка кабеля', unit: 'м', q: cable },
        { g: 'work', id: 'w_nvr', name: 'Монтаж оборудования в шкафу', unit: 'шт', q: nvr + sw },
        { g: 'work', id: 'w_pnr', name: 'Пусконаладочные работы', unit: 'камера', q: cams }
      );
    }
    var tech = [
      ['Камер всего', fmt(cams)],
      ['Суммарный поток', fmt1(cams * mbps) + ' Мбит/с'],
      ['Архив с запасом', fmt1(tb) + ' ТБ'],
      ['Дисков по 8 ТБ', fmt(disks)],
      ['Регистраторов', fmt(nvr)],
      ['Мощность PoE', fmt(watts) + ' Вт']
    ];
    return { rows: rows, tech: tech, title: 'Видеонаблюдение: ' + cams + ' камер, архив ' + fmt(days) + ' сут.' };
  }

  function calcScs() {
    var wp = Math.floor(num('s_wp', 0, 5000));
    var ppw = parseInt($('s_ppw').value, 10);
    var len = num('s_len', 1, 100);
    var cat = $('s_cat').value;
    var active = $('s_active').checked;
    var works = $('s_works').checked;

    var lines = wp * ppw;
    var cable = Math.ceil(lines * len * 1.1);
    var panels = Math.ceil(lines / 24);
    var cabs = Math.ceil(lines / 48);
    var sw = active ? Math.ceil(lines / 24) : 0;

    var rows = [
      { g: 'eq', id: cat, name: cat === 'utp6' ? 'Кабель UTP кат. 6' : 'Кабель UTP кат. 5e', unit: 'м', q: cable },
      { g: 'eq', id: 'outlet', name: 'Розетка RJ-45', unit: 'шт', q: lines },
      { g: 'eq', id: 'panel', name: 'Патч-панель, 24 порта', unit: 'шт', q: panels },
      { g: 'eq', id: 'cord', name: 'Патч-корд, 1 м', unit: 'шт', q: lines * 2 },
      { g: 'eq', id: 'cabinet', name: 'Шкаф настенный 12U', unit: 'шт', q: cabs },
      { g: 'eq', id: 'sw24', name: 'Коммутатор доступа, 24 порта', unit: 'шт', q: sw }
    ];
    if (works) {
      rows.push(
        { g: 'work', id: 'w_cable', name: 'Прокладка кабеля', unit: 'м', q: cable },
        { g: 'work', id: 'w_port', name: 'Монтаж и разделка порта', unit: 'порт', q: lines },
        { g: 'work', id: 'w_test', name: 'Тестирование линии', unit: 'линия', q: lines },
        { g: 'work', id: 'w_cab', name: 'Монтаж шкафа и панелей', unit: 'шт', q: cabs }
      );
    }
    var tech = [
      ['Линий (портов)', fmt(lines)],
      ['Кабеля с запасом', fmt(cable) + ' м'],
      ['Патч-панелей', fmt(panels)],
      ['Шкафов 12U', fmt(cabs)],
      ['Коммутаторов', fmt(sw)]
    ];
    return { rows: rows, tech: tech, title: 'СКС: ' + wp + ' рабочих мест, ' + lines + ' линий' };
  }

  var tab = 'video';
  var lastText = '';

  function render() {
    var c = tab === 'video' ? calcVideo() : calcScs();
    var kObj = parseFloat($('k_obj').value);
    var kReg = parseFloat($('k_reg').value);
    var K = kObj * kReg;

    var eq = [], wk = [], total = 0, used = 0;
    c.rows.forEach(function (r) {
      if (!(r.q > 0)) return;
      var base = PRICES[r.id] * (r.mul || 1);
      var p = r.g === 'work' ? base * K : base;
      r.p = p;
      r.sum = p * r.q;
      total += r.sum;
      used += 1;
      (r.g === 'work' ? wk : eq).push(r);
    });

    $('r_mid').textContent = rub(total);
    $('r_low').textContent = rub(total * LOW);
    $('r_high').textContent = rub(total * HIGH);

    $('r_conf').textContent = used === 0 ? 'Введите количество, чтобы получить расчет.' : PRICES_NOTE;

    var tech = $('r_tech');
    tech.innerHTML = '';
    c.tech.forEach(function (t) {
      var d = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = t[0];
      var dd = document.createElement('dd'); dd.textContent = t[1];
      d.appendChild(dt); d.appendChild(dd); tech.appendChild(d);
    });

    var tb = $('r_rows');
    tb.innerHTML = '';
    function group(title, list) {
      if (!list.length) return;
      var g = document.createElement('tr'); g.className = 'grp';
      var gc = document.createElement('td'); gc.colSpan = 3; gc.textContent = title;
      g.appendChild(gc); tb.appendChild(g);
      list.forEach(function (r) {
        var tr = document.createElement('tr');
        var a = document.createElement('td');
        a.textContent = r.name;
        var s = document.createElement('small');
        s.textContent = fmt(r.p) + ' ₽ за ' + r.unit;
        a.appendChild(s);
        var b = document.createElement('td'); b.className = 'num'; b.textContent = fmt(r.q) + ' ' + r.unit;
        var d = document.createElement('td'); d.className = 'num'; d.textContent = rub(r.sum);
        tr.appendChild(a); tr.appendChild(b); tr.appendChild(d); tb.appendChild(tr);
      });
    }
    group('Оборудование и материалы', eq);
    group('Работы, ×' + String(K.toFixed(2)).replace('.', ','), wk);
    if (used) {
      var sr = document.createElement('tr'); sr.className = 'sum';
      var s1 = document.createElement('td'); s1.colSpan = 2; s1.textContent = 'Итого (ориентировочно)';
      var s2 = document.createElement('td'); s2.className = 'num'; s2.textContent = rub(total);
      sr.appendChild(s1); sr.appendChild(s2); tb.appendChild(sr);
    }

    var lines = [c.title, ''];
    eq.concat(wk).forEach(function (r) {
      lines.push(r.name + ': ' + fmt(r.q) + ' ' + r.unit + ' × ' + fmt(r.p) + ' ₽ = ' + fmt(r.sum) + ' ₽');
    });
    lines.push('', 'Итого ориентировочно: ' + fmt(total) + ' ₽ (диапазон ' + fmt(total * LOW) + ' - ' + fmt(total * HIGH) + ' ₽)');
    lines.push('Расчет ориентировочный, не является сметой или офертой.');
    lastText = lines.join('\n');
  }

  $('inputs').addEventListener('input', render);
  $('inputs').addEventListener('change', render);

  $('copy').addEventListener('click', function () {
    var box = $('copybox');
    function fallback() {
      box.value = lastText;
      box.hidden = false;
      box.focus();
      box.select();
    }
    try {
      navigator.clipboard.writeText(lastText).then(function () {
        $('copy').textContent = 'Скопировано';
        setTimeout(function () { $('copy').textContent = 'Скопировать расчет'; }, 1800);
      }, fallback);
    } catch (e) { fallback(); }
  });

  var TABS = ['video', 'scs'];
  function show(t) {
    if (TABS.indexOf(t) < 0) t = 'video';
    tab = t;
    TABS.forEach(function (k) {
      $('t-' + k).setAttribute('aria-selected', k === t ? 'true' : 'false');
    });
    $('f-video').hidden = t !== 'video';
    $('f-scs').hidden = t !== 'scs';
    $('copybox').hidden = true;
    render();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-tab');
      try { location.hash = t; } catch (e) {}
      show(t);
    });
  });
  window.addEventListener('hashchange', function () {
    show(location.hash.replace('#', ''));
  });

  show(location.hash.replace('#', '') || 'video');
})();
