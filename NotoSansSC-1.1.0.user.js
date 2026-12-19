// ==UserScript==
// @name         优先使用 Noto Sans SC（苹方、微软雅黑）
// @namespace    local.font-preference
// @version      1.1.0
// @description  网页匹配到苹方 SC 或微软雅黑时，所有字符优先使用本机 Noto Sans SC。保留网页字体列表中排在前面的字体。
// @match        https://*/*
// @match        http://*/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  if (!document.fonts || typeof FontFace === 'undefined') return;

  // 只映射目标字族。浏览器仍按网页指定的字体顺序逐字匹配。
  const noto = {
    light: ['NotoSansSC-Thin', 'Noto Sans SC'],
    regular: ['Noto Sans SC', 'NotoSansSC-Regular'],
    medium: ['Noto Sans SC Medium', 'NotoSansSC-Medium', 'Noto Sans SC'],
    bold: ['Noto Sans SC Bold', 'NotoSansSC-Bold', 'Noto Sans SC']
  };
  const local = names => names.map(n => 'local("' + n + '")').join(',');
  function map(family, weight, originals, preferred) {
    let axis = Number(weight);
    if (preferred === noto.bold) axis = 700;
    if (preferred === noto.medium) axis = 500;
    if (preferred === noto.light) axis = Math.min(300, axis);
    const face = new FontFace(family, local([...preferred, ...originals]), {
      weight,
      variationSettings: '"wght" ' + axis
    });
    document.fonts.add(face);
  }

  const ping = ['Ultralight', 'Thin', 'Light', 'Regular', 'Medium', 'Semibold'];
  ping.forEach((style, i) => {
    const weight = String((i + 1) * 100);
    const original = ['PingFangSC-' + style, 'PingFang SC ' + style];
    const choice = [noto.light, noto.light, noto.light, noto.regular, noto.medium, noto.bold][i];
    map('PingFang SC', weight, original, choice);
    map('PingFang SC ' + style, '400', original, choice);
  });
  map('PingFang SC', '700', ['PingFangSC-Semibold', 'PingFang SC Semibold'], noto.bold);
  for (const name of ['Microsoft YaHei', '微软雅黑', 'Microsoft YaHei UI', '微软雅黑 UI']) {
    const ui = name.endsWith(' UI') ? ' UI' : '';
    const family = 'Microsoft YaHei' + ui;
    const regular = [family, family.replaceAll(' ', '')];
    const light = [family + ' Light', family.replaceAll(' ', '') + 'Light'];
    const bold = [family + ' Bold', family.replaceAll(' ', '') + '-Bold'];
    map(name, '300', light, noto.light);
    map(name, '400', regular, noto.regular);
    map(name, '500', regular, noto.medium);
    map(name, '700', bold, noto.bold);
    map(name + ' Light', '400', light, noto.light);
  }
})();
