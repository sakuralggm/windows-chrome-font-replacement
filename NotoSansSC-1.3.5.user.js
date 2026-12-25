// ==UserScript==
// @name         优先使用 Noto Sans SC（苹方、微软雅黑）
// @namespace    local.font-preference
// @version      1.3.5
// @description  苹方 SC、微软雅黑优先使用本机 Noto Sans SC。对 system-ui 和 -apple-system 按相同的微软雅黑 UI 码位和字重进行替换，保留字体顺序。
// @match        https://*/*
// @match        http://*/*
// @match        file:///*.html
// @match        file:///*.htm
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

  // 本机 Chrome 159 的 system-ui 逐字实测与微软雅黑 UI 字符映射表的交集。
  // 在通用关键字 system-ui 前插入受码位限制的字族，保留原有顺序。
  // 未覆盖或缺字时继续使用原有的 system-ui 与其余后备字体。
  const alias = 'LocalNotoForYaHeiUI';
  const mark = 'data-noto-yh-ui';
  const families = new Map();
  let sheet;
  let quotedReady = false;
  function uiFaces() {
    const light = ['U+20-7F,U+A0-127,U+12B,U+12E-13A,U+13C-17F,U+192,U+1CE,U+1D0,U+1D2,U+1D4',
      'U+1D6,U+1D8,U+1DA,U+1DC,U+1F9,U+1FB-1FF,U+218-219,U+251,U+261,U+2C6-2C7',
      'U+2C9-2CB,U+2D8-2DD,U+37E,U+384-38A,U+38C,U+38E-3A1,U+3A3-3CE,U+3D0-3FB,U+401-40C,U+40E-44F',
      'U+451-45C,U+45E-45F,U+490-491,U+1E3F,U+1E80-1E85,U+1EF2-1EF3,U+200A,U+2010,U+2013-2016,U+2018-201E',
      'U+2020-2022,U+2024-2027,U+2030,U+2032-2033,U+2035,U+2039-203C,U+203E,U+2044,U+2074-2075,U+2077-2078',
      'U+207F,U+20A0-20B1,U+2103,U+2105,U+2109,U+2113,U+2116,U+2121-2122,U+2126,U+212E',
      'U+215B-215E,U+2160-216B,U+2170-2179,U+2190-2193,U+2196-2199,U+2202,U+2206,U+2208,U+220F,U+2211-2212',
      'U+2215,U+2219-221A,U+221D-2220,U+2223,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248',
      'U+224C,U+2252,U+2260-2261,U+2264-2267,U+226E-226F,U+2295,U+2299,U+22A5,U+22BF,U+2312',
      'U+2460-2469,U+2474-249B,U+2500-254B,U+2550-2573,U+2581-258F,U+2593-2595,U+25A0-25A1,U+25AA-25AB,U+25B2-25B3,U+25BC-25BD',
      'U+25C6-25C7,U+25CA-25CC,U+25CE-25CF,U+25E2-25E6,U+2605-2606,U+2609,U+2640,U+2642,U+2E81,U+2E84',
      'U+2E88,U+2E8B-2E8C,U+2E97,U+2EA7,U+2EAA,U+2EAE,U+2EB3,U+2EB6-2EB7,U+2EBB,U+2ECA',
      'U+2FF0-303F,U+3041-3096,U+3099-30FF,U+3105-312B,U+3190-31B7,U+31C0-31E5,U+31EF-31FF,U+3220-3229,U+3231,U+32A3',
      'U+338E-338F,U+339C-339E,U+33A1,U+33C4,U+33CE,U+33D1-33D2,U+33D5,U+3400-4DBF,U+4E00-9FFF,U+F92C',
      'U+F979,U+F995,U+F9E7,U+F9F1,U+FA0C-FA0F,U+FA11,U+FA13-FA14,U+FA18,U+FA1F-FA21,U+FA23-FA24',
      'U+FA27-FA29,U+FB01-FB02,U+FD3E-FD3F,U+FE10-FE19,U+FE30-FE52,U+FE54-FE66,U+FE68-FE6B,U+FF01-FF9F,U+FFA1-FFBE,U+FFC2-FFC7',
      'U+FFCA-FFCF,U+FFD2-FFD7,U+FFDA-FFDC,U+FFE0-FFE6,U+FFE8-FFEE,U+20164,U+20676,U+20CD0,U+2139A,U+21413',
      'U+235CB,U+23C97-23C98,U+23E23,U+249DB,U+24A7D,U+24AC9,U+25532,U+25562,U+255A8,U+25ED7',
      'U+26221,U+2648D,U+26676,U+2677C,U+26B5C,U+26C21,U+27FF9,U+28408,U+28678,U+28695',
      'U+287E0,U+28B49,U+28C47,U+28C4F,U+28C51,U+28C54,U+28E99,U+29F7E,U+29F83,U+29F8C',
      'U+2A7DD,U+2A8FB,U+2A917,U+2AA30,U+2AA36,U+2AA58,U+2AFA2,U+2B127-2B128,U+2B137-2B138,U+2B1ED',
      'U+2B300,U+2B363,U+2B36F,U+2B372,U+2B37D,U+2B404,U+2B410,U+2B413,U+2B461,U+2B4E7',
      'U+2B4EF,U+2B4F6,U+2B4F9,U+2B50D-2B50E,U+2B536,U+2B5AE-2B5AF,U+2B5B3,U+2B5E7,U+2B5F4,U+2B61C-2B61D',
      'U+2B626-2B628,U+2B62A,U+2B62C,U+2B695-2B696,U+2B6AD,U+2B6ED,U+2B7A9,U+2B7C5,U+2B7E6,U+2B7F9',
      'U+2B7FC,U+2B806,U+2B80A,U+2B81C,U+2B8B8,U+2BAC7,U+2BB5F,U+2BB62,U+2BB7C,U+2BB83',
      'U+2BC1B,U+2BD77,U+2BD87,U+2BDF7,U+2BE29,U+2C029-2C02A,U+2C0A9,U+2C0CA,U+2C1D5,U+2C1D9',
      'U+2C1F9,U+2C27C,U+2C288,U+2C2A4,U+2C317,U+2C35B,U+2C361,U+2C364,U+2C488,U+2C494',
      'U+2C497,U+2C542,U+2C613,U+2C618,U+2C621,U+2C629,U+2C62B-2C62D,U+2C62F,U+2C642,U+2C64A-2C64B',
      'U+2C72C,U+2C72F,U+2C79F,U+2C7C1,U+2C7FD,U+2C8D9,U+2C8DE,U+2C8E1,U+2C8F3,U+2C907',
      'U+2C90A,U+2C91D,U+2CA02,U+2CA0E,U+2CA7D,U+2CAA9,U+2CB29,U+2CB2D-2CB2E,U+2CB31,U+2CB38-2CB39',
      'U+2CB3B,U+2CB3F,U+2CB41,U+2CB4A,U+2CB4E,U+2CB5A-2CB5B,U+2CB64,U+2CB69,U+2CB6C,U+2CB6F',
      'U+2CB73,U+2CB76,U+2CB78,U+2CB7C,U+2CBB1,U+2CBBF-2CBC0,U+2CBCE,U+2CC56,U+2CC5F,U+2CCF5-2CCF6',
      'U+2CCFD,U+2CCFF,U+2CD02-2CD03,U+2CD0A,U+2CD8B,U+2CD8D,U+2CD8F-2CD90,U+2CD9F-2CDA0,U+2CDA8,U+2CDAD-2CDAE',
      'U+2CDD5,U+2CE18,U+2CE1A,U+2CE23,U+2CE26,U+2CE2A,U+2CE7C,U+2CE88,U+2CE93'].join(',');
    const regular = ['U+20-7F,U+A0-127,U+12B,U+12E-13A,U+13C-17F,U+192,U+1CE,U+1D0,U+1D2,U+1D4',
      'U+1D6,U+1D8,U+1DA,U+1DC,U+1F9,U+1FB-1FF,U+218-219,U+251,U+261,U+2C6-2C7',
      'U+2C9-2CB,U+2D8-2DD,U+37E,U+384-38A,U+38C,U+38E-3A1,U+3A3-3CE,U+3D0-3FB,U+401-40C,U+40E-44F',
      'U+451-45C,U+45E-45F,U+490-491,U+1E3F,U+1E80-1E85,U+1EF2-1EF3,U+200A,U+2010,U+2013-2016,U+2018-201E',
      'U+2020-2022,U+2024-2027,U+2030,U+2032-2033,U+2035,U+2039-203C,U+203E,U+2044,U+2074-2075,U+2077-2078',
      'U+207F,U+20A0-20B1,U+2103,U+2105,U+2109,U+2113,U+2116,U+2121-2122,U+2126,U+212E',
      'U+2155-2188,U+2190-2193,U+2196-2199,U+2202,U+2206,U+2208,U+220F,U+2211-2212,U+2215,U+2219-221A',
      'U+221D-2220,U+2223,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2252',
      'U+2260-2261,U+2264-2267,U+226E-226F,U+2295,U+2299,U+22A5,U+22BF,U+2312,U+2460-2469,U+2474-249B',
      'U+2500-254B,U+2550-2573,U+2581-258F,U+2593-2595,U+25A0-25A1,U+25AA-25AB,U+25B2-25B3,U+25BC-25BD,U+25C6-25C7,U+25CA-25CC',
      'U+25CE-25CF,U+25E2-25E6,U+2605-2606,U+2609,U+2640,U+2642,U+2E80-2E99,U+2E9B-2EF3,U+2F00-2FD5,U+2FF0-303F',
      'U+3041-3096,U+3099-30FF,U+3105-312D,U+3190-31B7,U+31C0-31E5,U+31EF-31FF,U+3220-3231,U+3233-3238,U+323A-3243,U+3250-325F',
      'U+3280-3296,U+3298,U+329A-32A3,U+32A9-32CF,U+3385-3387,U+338E-338F,U+339C-339E,U+33A1,U+33C4,U+33CB-33CC',
      'U+33CE,U+33D1-33D2,U+33D4-33D5,U+33D7,U+33D9-33DA,U+33DE-33DF,U+3400-4DBF,U+4E00-9FFF,U+F92C,U+F979',
      'U+F995,U+F9E7,U+F9F1,U+FA0C-FA0F,U+FA11,U+FA13-FA14,U+FA18,U+FA1F-FA21,U+FA23-FA24,U+FA27-FA29',
      'U+FE10-FE19,U+FE30-FE52,U+FE54-FE66,U+FE68-FE6B,U+FF01-FF9F,U+FFA1-FFBE,U+FFC2-FFC7,U+FFCA-FFCF,U+FFD2-FFD7,U+FFDA-FFDC',
      'U+FFE0-FFE6,U+FFE8-FFEE,U+20164,U+20676,U+20CD0,U+2139A,U+21413,U+235CB,U+23C97-23C98,U+23E23',
      'U+249DB,U+24A7D,U+24AC9,U+25532,U+25562,U+255A8,U+25ED7,U+26221,U+2648D,U+26676',
      'U+2677C,U+26B5C,U+26C21,U+27FF9,U+28408,U+28678,U+28695,U+287E0,U+28B49,U+28C47',
      'U+28C4F,U+28C51,U+28C54,U+28E99,U+29F7E,U+29F83,U+29F8C,U+2A7DD,U+2A8FB,U+2A917',
      'U+2AA30,U+2AA36,U+2AA58,U+2AFA2,U+2B127-2B128,U+2B137-2B138,U+2B1ED,U+2B300,U+2B363,U+2B36F',
      'U+2B372,U+2B37D,U+2B404,U+2B410,U+2B413,U+2B461,U+2B4E7,U+2B4EF,U+2B4F6,U+2B4F9',
      'U+2B50D-2B50E,U+2B536,U+2B5AE-2B5AF,U+2B5B3,U+2B5E7,U+2B5F4,U+2B61C-2B61D,U+2B626-2B628,U+2B62A,U+2B62C',
      'U+2B695-2B696,U+2B6AD,U+2B6ED,U+2B7A9,U+2B7C5,U+2B7E6,U+2B7F9,U+2B7FC,U+2B806,U+2B80A',
      'U+2B81C,U+2B8B8,U+2BAC7,U+2BB5F,U+2BB62,U+2BB7C,U+2BB83,U+2BC1B,U+2BD77,U+2BD87',
      'U+2BDF7,U+2BE29,U+2C029-2C02A,U+2C0A9,U+2C0CA,U+2C1D5,U+2C1D9,U+2C1F9,U+2C27C,U+2C288',
      'U+2C2A4,U+2C317,U+2C35B,U+2C361,U+2C364,U+2C488,U+2C494,U+2C497,U+2C542,U+2C613',
      'U+2C618,U+2C621,U+2C629,U+2C62B-2C62D,U+2C62F,U+2C642,U+2C64A-2C64B,U+2C72C,U+2C72F,U+2C79F',
      'U+2C7C1,U+2C7FD,U+2C8D9,U+2C8DE,U+2C8E1,U+2C8F3,U+2C907,U+2C90A,U+2C91D,U+2CA02',
      'U+2CA0E,U+2CA7D,U+2CAA9,U+2CB29,U+2CB2D-2CB2E,U+2CB31,U+2CB38-2CB39,U+2CB3B,U+2CB3F,U+2CB41',
      'U+2CB4A,U+2CB4E,U+2CB5A-2CB5B,U+2CB64,U+2CB69,U+2CB6C,U+2CB6F,U+2CB73,U+2CB76,U+2CB78',
      'U+2CB7C,U+2CBB1,U+2CBBF-2CBC0,U+2CBCE,U+2CC56,U+2CC5F,U+2CCF5-2CCF6,U+2CCFD,U+2CCFF,U+2CD02-2CD03',
      'U+2CD0A,U+2CD8B,U+2CD8D,U+2CD8F-2CD90,U+2CD9F-2CDA0,U+2CDA8,U+2CDAD-2CDAE,U+2CDD5,U+2CE18,U+2CE1A',
      'U+2CE23,U+2CE26,U+2CE2A,U+2CE7C,U+2CE88,U+2CE93'].join(',');
    const bold = ['U+20-7F,U+A0-127,U+12B,U+12E-13A,U+13C-17F,U+192,U+1CE,U+1D0,U+1D2,U+1D4',
      'U+1D6,U+1D8,U+1DA,U+1DC,U+1F9,U+1FB-1FF,U+218-219,U+251,U+261,U+2C6-2C7',
      'U+2C9-2CB,U+2D8-2DD,U+37E,U+384-38A,U+38C,U+38E-3A1,U+3A3-3CE,U+3D0-3FB,U+401-40C,U+40E-44F',
      'U+451-45C,U+45E-45F,U+490-491,U+1E3F,U+1E80-1E85,U+1EF2-1EF3,U+200A,U+2010,U+2013-2016,U+2018-201E',
      'U+2020-2022,U+2024-2027,U+2030,U+2032-2033,U+2035,U+2039-203C,U+203E,U+2044,U+2074-2075,U+2077-2078',
      'U+207F,U+20A0-20B1,U+2103,U+2105,U+2109,U+2113,U+2116,U+2121-2122,U+2126,U+212E',
      'U+2155-2188,U+2190-2193,U+2196-2199,U+2202,U+2206,U+2208,U+220F,U+2211-2212,U+2215,U+2219-221A',
      'U+221D-2220,U+2223,U+2225,U+2227-222B,U+222E,U+2234-2237,U+223D,U+2248,U+224C,U+2252',
      'U+2260-2261,U+2264-2267,U+226E-226F,U+2295,U+2299,U+22A5,U+22BF,U+2312,U+2460-2469,U+2474-249B',
      'U+2500-254B,U+2550-2573,U+2581-258F,U+2593-2595,U+25A0-25A1,U+25AA-25AB,U+25B2-25B3,U+25BC-25BD,U+25C6-25C7,U+25CA-25CB',
      'U+25CE-25CF,U+25E2-25E6,U+2605-2606,U+2609,U+2640,U+2642,U+2E80-2E99,U+2E9B-2EF3,U+2F00-2FD5,U+2FF0-303F',
      'U+3041-3096,U+3099-30FF,U+3105-312D,U+3190-31B7,U+31C0-31E5,U+31EF,U+3220-3231,U+3233-3238,U+323A-3243,U+3250-325F',
      'U+3280-3296,U+3298,U+329A-32A3,U+32A9-32CF,U+3385-3387,U+338E-338F,U+339C-339E,U+33A1,U+33C4,U+33CB-33CC',
      'U+33CE,U+33D1-33D2,U+33D4-33D5,U+33D7,U+33D9-33DA,U+33DE-33DF,U+3400-4DBF,U+4E00-9FFF,U+F92C,U+F979',
      'U+F995,U+F9E7,U+F9F1,U+FA0C-FA0F,U+FA11,U+FA13-FA14,U+FA18,U+FA1F-FA21,U+FA23-FA24,U+FA27-FA29',
      'U+FE10-FE19,U+FE30-FE52,U+FE54-FE66,U+FE68-FE6B,U+FF01-FF9F,U+FFA1-FFBE,U+FFC2-FFC7,U+FFCA-FFCF,U+FFD2-FFD7,U+FFDA-FFDC',
      'U+FFE0-FFE6,U+FFE8-FFEE,U+20164,U+20676,U+20CD0,U+2139A,U+21413,U+235CB,U+23C97-23C98,U+23E23',
      'U+249DB,U+24A7D,U+24AC9,U+25532,U+25562,U+255A8,U+25ED7,U+26221,U+2648D,U+26676',
      'U+2677C,U+26B5C,U+26C21,U+27FF9,U+28408,U+28678,U+28695,U+287E0,U+28B49,U+28C47',
      'U+28C4F,U+28C51,U+28C54,U+28E99,U+29F7E,U+29F83,U+29F8C,U+2A7DD,U+2A8FB,U+2A917',
      'U+2AA30,U+2AA36,U+2AA58,U+2AFA2,U+2B127-2B128,U+2B137-2B138,U+2B1ED,U+2B300,U+2B363,U+2B36F',
      'U+2B372,U+2B37D,U+2B404,U+2B410,U+2B413,U+2B461,U+2B4E7,U+2B4EF,U+2B4F6,U+2B4F9',
      'U+2B50D-2B50E,U+2B536,U+2B5AE-2B5AF,U+2B5B3,U+2B5E7,U+2B5F4,U+2B61C-2B61D,U+2B626-2B628,U+2B62A,U+2B62C',
      'U+2B695-2B696,U+2B6AD,U+2B6ED,U+2B7A9,U+2B7C5,U+2B7E6,U+2B7F9,U+2B7FC,U+2B806,U+2B80A',
      'U+2B81C,U+2B8B8,U+2BAC7,U+2BB5F,U+2BB62,U+2BB7C,U+2BB83,U+2BC1B,U+2BD77,U+2BD87',
      'U+2BDF7,U+2BE29,U+2C029-2C02A,U+2C0A9,U+2C0CA,U+2C1D5,U+2C1D9,U+2C1F9,U+2C27C,U+2C288',
      'U+2C2A4,U+2C317,U+2C35B,U+2C361,U+2C364,U+2C488,U+2C494,U+2C497,U+2C542,U+2C613',
      'U+2C618,U+2C621,U+2C629,U+2C62B-2C62D,U+2C62F,U+2C642,U+2C64A-2C64B,U+2C72C,U+2C72F,U+2C79F',
      'U+2C7C1,U+2C7FD,U+2C8D9,U+2C8DE,U+2C8E1,U+2C8F3,U+2C907,U+2C90A,U+2C91D,U+2CA02',
      'U+2CA0E,U+2CA7D,U+2CAA9,U+2CB29,U+2CB2D-2CB2E,U+2CB31,U+2CB38-2CB39,U+2CB3B,U+2CB3F,U+2CB41',
      'U+2CB4A,U+2CB4E,U+2CB5A-2CB5B,U+2CB64,U+2CB69,U+2CB6C,U+2CB6F,U+2CB73,U+2CB76,U+2CB78',
      'U+2CB7C,U+2CBB1,U+2CBBF-2CBC0,U+2CBCE,U+2CC56,U+2CC5F,U+2CCF5-2CCF6,U+2CCFD,U+2CCFF,U+2CD02-2CD03',
      'U+2CD0A,U+2CD8B,U+2CD8D,U+2CD8F-2CD90,U+2CD9F-2CDA0,U+2CDA8,U+2CDAD-2CDAE,U+2CDD5,U+2CE18,U+2CE1A',
      'U+2CE23,U+2CE26,U+2CE2A,U+2CE7C,U+2CE88,U+2CE93'].join(',');
    return [
      [100, light, noto.light], [200, light, noto.light], [300, light, noto.light],
      [400, regular, noto.regular], [500, regular, noto.medium],
      [600, bold, noto.bold], [700, bold, noto.bold]
    ];
  }
  const faces = uiFaces();
  function registerUI(family) {
    for (const [w, unicodeRange, sources] of faces) {
      const face = new FontFace(family, local(sources), {
        weight: String(w), unicodeRange, variationSettings: '"wght" ' + (w === 600 ? 700 : w)
      });
      document.fonts.add(face);
    }
  }
  // Windows Chrome 把 -apple-system 当作具名字族。直接注册可覆盖带引号、
  // 不带引号、变量和动态样式，且不需要为它改写 CSS 或遍历元素。
  registerUI('-apple-system');

  // "system-ui" 是具名字族。为它单独注册字形，让浏览器处理继承和回退。
  // 通用关键字 system-ui 仍须在字体列表的相同位置前插入受限字族。
  function replacement(ff) {
    if (!ff || !/system-ui/i.test(ff) || ff.includes(alias)) return null;
    if (families.has(ff)) return families.get(ff);
    const parts = ff.match(/(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^"',])+/g) || [];
    if (!quotedReady && parts.some(p => /^(?:"system-ui"|'system-ui')$/i.test(p.trim()))) {
      registerUI('system-ui');
      quotedReady = true;
    }
    const i = parts.findIndex(p => /^system-ui$/i.test(p.trim()));
    let value = null;
    if (i >= 0) {
      if (!sheet) {
        registerUI(alias);
        sheet = new CSSStyleSheet();
      }
      parts.splice(i, 0, alias);
      value = parts.join(',');
    }
    if (families.size >= 512) families.clear();
    families.set(ff, value);
    return value;
  }

  const dynamic = /(?:var|env|attr|if|--[\w-]+)\s*\(/i;
  const variables = text => Array.from(text.matchAll(/var\(\s*(--[\w-]+)/gi), m => m[1]);
  const sheetInfo = new WeakMap();
  function analyze(rules, meta) {
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i];
      if (rule.type === CSSRule.IMPORT_RULE) {
        meta.imports = true;
        if (rule.styleSheet) analyze(rule.styleSheet.cssRules, meta);
        else meta.opaque = true;
      }
      if (rule.type === CSSRule.STYLE_RULE) {
        const style = rule.style, ff = style.fontFamily;
        const spec = ff || style.font;
        if (dynamic.test(spec)) {
          for (const key of variables(spec)) meta.fonts.add(key);
          if (/^(?:html|:root|body)(?:\s*,\s*(?:html|:root|body))*$/i.test(rule.selectorText)) {
            meta.base = true;
          } else meta.wide = true;
        } else if (ff) {
          const value = replacement(ff);
          if (value) style.setProperty('font-family', value, style.getPropertyPriority('font-family'));
        }
        // 只收集自定义属性及其依赖，不把含函数或非字体用途的值改成字族列表。
        if (style.cssText.includes('--')) for (let j = 0; j < style.length; j++) {
          const key = style.item(j);
          if (!key.startsWith('--')) {
            // CSSOM 会把 font 简写展开。仅在声明引用变量时追踪其他属性的用途。
            if (key !== 'font-family' && key !== 'font') {
              const other = style.getPropertyValue(key);
              if (other.includes('var(')) for (const k of variables(other)) meta.other.add(k);
            }
            continue;
          }
          const raw = style.getPropertyValue(key);
          if (dynamic.test(raw)) meta.edges.push([key,variables(raw)]);
          else if (/system-ui/i.test(raw) && !raw.includes(alias) && !/[(){};\\]/.test(raw))
            meta.literals.push([style,key,raw]);
        }
      }
      if (rule.cssRules?.length) analyze(rule.cssRules, meta);
    }
  }

  function mapVariables(all, state) {
    if (!state.fonts.size) return;
    const deps = new Map(), shared = new Set();
    for (const meta of all) for (const key of meta.other) shared.add(key);
    for (const meta of all) for (const [name,keys] of meta.edges) {
      if (!deps.has(name)) deps.set(name,new Set());
      for (const k of keys) deps.get(name).add(k);
    }
    // Set 迭代会访问新加入的依赖，循环引用不会无限展开。
    for (const name of state.fonts) {
      if (deps.has(name)) for (const key of deps.get(name)) state.fonts.add(key);
    }
    for (const name of shared) {
      if (deps.has(name)) for (const key of deps.get(name)) shared.add(key);
    }
    let probe;
    for (const meta of all) for (const [style,key,raw] of meta.literals) {
      if (shared.has(key) || !state.fonts.has(key) || !/(?:^|-)(?:fonts?|family|typeface)(?:-|$)/i.test(key)) continue;
      if (style.getPropertyValue(key) !== raw) continue;
      probe ??= document.createElement('span').style;
      probe.fontFamily = '';
      probe.fontFamily = raw;
      if (!probe.fontFamily) continue;
      const value = replacement(probe.fontFamily);
      if (value) style.setProperty(key,value,style.getPropertyPriority(key));
    }
  }
  const states = new WeakMap();
  const rulesByFamily = new Map();
  const jobs = new Map();
  const refresh = new Set();
  const queue = [];
  let scheduled = false;
  function inspect(root) {
    const state = {wide:false, base:false, opaque:false, fonts:new Set(), sizes:[]};
    const all = [];
    for (const css of [...root.styleSheets, ...root.adoptedStyleSheets]) {
      if (css === sheet) continue;
      try {
        const rules = css.cssRules;
        state.sizes.push([css, rules.length, css.ownerNode]);
        let meta = sheetInfo.get(css);
        if (!meta || meta.count !== rules.length || meta.imports) {
          meta = {count:rules.length,fonts:new Set(),other:new Set(),edges:[],literals:[]};
          analyze(rules,meta);
          sheetInfo.set(css,meta);
        }
        if (meta.opaque) state.opaque = true;
        if (meta.wide) state.wide = true;
        if (meta.base) state.base = true;
        for (const name of meta.fonts) state.fonts.add(name);
        all.push(meta);
      } catch { state.opaque = true; }
    }
    try { mapVariables(all,state); } catch { state.opaque = true; }
    if (state.opaque || states.get(root)?.inline) state.wide = true;
    state.inline = !!states.get(root)?.inline;
    state.count = root.styleSheets.length + root.adoptedStyleSheets.length -
      (sheet && root.adoptedStyleSheets.includes(sheet) ? 1 : 0);
    states.set(root, state);
  }

  function mount(root) {
    if (!states.has(root)) {
      observer.observe(root, {childList:true, subtree:true, attributes:true, attributeOldValue:true,
        characterData:true, attributeFilter:['class','style','media','disabled','rel','href']});
      root.addEventListener('load', onLoad, true);
      inspect(root);
      enqueue(root, true);
    }
  }
  function onLoad(e) {
    if (e.target.tagName === 'LINK' && e.target.relList.contains('stylesheet')) {
      sheetInfo.delete(e.target.sheet);
      dirty(e.target.getRootNode());
    }
  }

  // 只在行内字体、无法读取的样式表或动态字体值上走计算样式路径。
  function apply(el, value) {
    let id = rulesByFamily.get(value);
    if (id === undefined) {
      const i = sheet.cssRules.length;
      id = String(i);
      sheet.insertRule('[' + mark + '="' + id + '"] {}', i);
      sheet.cssRules[i].style.setProperty('font-family', value, 'important');
      rulesByFamily.set(value, id);
    }
    const root = el.getRootNode();
    if (!root.adoptedStyleSheets) return;
    if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets.push(sheet);
    if (el.getAttribute(mark) !== id) el.setAttribute(mark, id);
  }

  function request() {
    if (scheduled) return;
    scheduled = true;
    if (document.hidden) setTimeout(flush, 40);
    else requestAnimationFrame(flush);
  }
  function dirty(root) {
    if (states.has(root)) { refresh.add(root); request(); }
  }
  function enqueue(node, discover = false) {
    if (!node.isConnected) return;
    jobs.set(node, discover || jobs.get(node) || false);
    request();
  }
  // 跨域样式下，大容器连续切换 class 会反复使整棵子树失效。
  // 第一次立即安排检查，突发更新保留末次，持续变化时至少每 160 ms 安排一次。
  const large = new WeakSet();
  const bursts = new WeakMap();
  function changedClass(el) {
    if (el.childElementCount < 64 && !large.has(el)) return enqueue(el);
    const now = performance.now();
    let entry = bursts.get(el);
    if (!entry) bursts.set(el, entry = {last:-Infinity, timer:0});
    clearTimeout(entry.timer);
    const elapsed = now - entry.last;
    const run = () => {
      entry.last = performance.now();
      enqueue(el);
    };
    if (elapsed >= 160) run();
    else entry.timer = setTimeout(run, Math.min(48, 160 - elapsed));
  }
  function begin(node, discover) {
    if (!node.isConnected) return;
    const root = node.getRootNode();
    const state = states.get(root);
    if (!state) return;
    const {wide,base} = state;
    const top = node === document || node === document.documentElement || node === document.body;
    const branch = wide || discover || (base && top);
    // 旧标记一直保留到元素所在的批次。跨帧只传递待办节点。
    if (!branch && !node.hasAttribute?.(mark) && !node.hasAttribute?.('style')) return;
    walk(node,wide,discover || branch,false,branch);
  }
  function walk(node,wide,discover,childrenOnly,branch=true) {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT);
    queue.push({node,walker,wide,discover,branch,visited:0,
      next:!childrenOnly && node.nodeType === 1 ? node : walker.nextNode()});
  }
  function afterBranch(walker) {
    do {
      const next = walker.nextSibling();
      if (next) return next;
    } while (walker.parentNode());
    return null;
  }
  // 同一批任务按 DOM 子树合并。分批执行期间，同一节点只保留一次待复查任务。
  let cursor = 0;
  function flush() {
    scheduled = false;
    const started = performance.now();
    for (const root of refresh) {
      if (!root.isConnected) continue;
      const prev = states.get(root);
      inspect(root);
      const next = states.get(root);
      if (prev.wide || next.wide || prev.base || next.base || root.querySelector('['+mark+']')) jobs.set(root,true);
    }
    refresh.clear();
    if (jobs.size && !queue.length) {
      for (const [node,discover] of jobs) {
        let parent = node.parentNode;
        const wide = states.get(node.getRootNode())?.wide;
        while (parent && !(jobs.get(parent) || (wide && jobs.has(parent)))) parent = parent.parentNode;
        if (!parent) begin(node, discover);
      }
      jobs.clear();
    }
    do {
      drain(started);
    } while (cursor < queue.length && performance.now() - started < 2.5);
    if (cursor === queue.length) { cursor = 0; queue.length = 0; }
    if (queue.length || jobs.size || refresh.size) request();
  }
  function drain(started) {
    let count = 0;
    const updates = [], marked = [], limit = queue.length;
    while (cursor < limit) {
      const job = queue[cursor];
      if (!job.node.isConnected || !job.next) { cursor++; continue; }
      const el = job.next;
      // 分批扫描期间，协作编辑器可能移除或替换下一段。丢失游标时重排该分支。
      if (!el.isConnected || (count === 0 && !job.node.contains(el))) {
        enqueue(job.node, true);
        job.next = null;
        continue;
      }
      if (job.wide && ++job.visited === 512) large.add(job.node);
      if (job.discover && el.shadowRoot) mount(el.shadowRoot);
      let later = false;
      const existing = el.hasAttribute(mark);
      if (existing || job.wide || el === document.documentElement || el === document.body || el.hasAttribute('style')) {
        if (el.hasAttribute('style') && (dynamic.test(el.style?.fontFamily || el.style?.font || '') ||
            /--[\w-]+\s*:[^;]*var\(/i.test(el.getAttribute('style')))) {
          const state = states.get(el.getRootNode());
          if (state) state.inline = state.wide = true;
        }
        if (existing) {
          // 不同时清除父子两级。先确认父级最终字族，再处理其后代。
          marked.push(el);
          later = job.branch && !!el.firstElementChild;
        } else {
          const value = replacement(getComputedStyle(el).fontFamily);
          if (value) {
            later = job.branch && !!el.firstElementChild;
            updates.push([el, value]);
          }
        }
      }
      if (later) walk(el,job.wide,job.discover,true);
      job.next = !job.branch ? null : later ? afterBranch(job.walker) : job.walker.nextNode();
      if (marked.length >= 128 || (++count % 128 === 0 && performance.now() - started >= 2.5)) break;
    }
    // 从此处到本次写回不能 yield。批量读取，避免每个元素都触发一次同步样式计算。
    if (marked.length) {
      const old = marked.map(el=>el.getAttribute(mark));
      try {
        for (const el of marked) el.removeAttribute(mark);
        const values = marked.map(el=>replacement(getComputedStyle(el).fontFamily));
        for (let i=0;i<marked.length;i++) if (values[i]) apply(marked[i],values[i]);
      } catch {
        marked.forEach((el,i)=>{ if (old[i] !== null) el.setAttribute(mark,old[i]); });
      }
    }
    for (const [el,value] of updates) apply(el,value);
  }

  const relevantCSS = /(?:font(?:-family)?|all)\s*:|--|@|\\/i;
  // Grok 的滚动区域每帧写入以 px 表示的边距。只忽略这四个位置变量的数值，
  // 保留同一 style 中对字体、其他自定义属性和非数值内容的检查。
  const scrollOffset = /^--scroll-area-overflow-[xy]-(?:start|end)\s*:\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?px\s*$/;
  function fontProps(text,state) {
    const props = (text || '').match(/(?:^|;)\s*(?:font(?:-family)?|all|--[\w-]+)\s*:[^;]*/gi);
    if (!props) return '';
    const values = [];
    for (const prop of props) {
      const value = prop.replace(/^;?\s*/, '');
      if (scrollOffset.test(value)) continue;
      if (value.startsWith('--') && state && !state.opaque && !state.inline &&
          !state.fonts.has(value.slice(0,value.indexOf(':')).trim()) && !/var\s*\(/i.test(value)) continue;
      values.push(value);
    }
    return values.join(';');
  }
  const isSheet = el => el.tagName === 'STYLE' || (el.tagName === 'LINK' && el.relList.contains('stylesheet'));
  // 非字体样式表也会改变表的数量。更新快照，避免下一次键入或插入段落时误判为全页字体变化。
  function trackStyle(el, removed = []) {
    const root = el.getRootNode();
    const state = states.get(root);
    if (!state) return;
    sheetInfo.delete(el.sheet);
    if (refresh.has(root)) return;
    if (relevantCSS.test(el.textContent) || Array.from(removed).some(n => relevantCSS.test(n.textContent))) {
      dirty(root);
      return;
    }
    const css = el.sheet;
    if (!css) return;
    try {
      const index = state.sizes.findIndex(entry => entry[2] === el);
      const rules = css.cssRules;
      // style 可能被脚本通过 insertRule 填入，此时 textContent 仍为空。
      if (Array.prototype.some.call(rules, r => relevantCSS.test(r.cssText))) return dirty(root);
      const entry = [css, rules.length, el];
      if (index < 0) {
        state.sizes.push(entry);
        state.count++;
      } else state.sizes[index] = entry;
    } catch { dirty(root); }
  }
  function checkSheets(root) {
    const state = states.get(root);
    if (!state || refresh.has(root)) return;
    try {
      const count = root.styleSheets.length + root.adoptedStyleSheets.length -
        (sheet && root.adoptedStyleSheets.includes(sheet) ? 1 : 0);
      if (count !== state.count || state.sizes.some(([css,size]) => css.cssRules.length !== size)) dirty(root);
    } catch { dirty(root); }
  }
  const observer = new MutationObserver(records => {
    let checked;
    const check = root => (checked ??= new Set()).add(root);
    for (const r of records) {
      const el = r.target;
      if (r.type === 'attributes') {
        const key = r.attributeName;
        if (key !== 'style' && key !== 'class') {
          if (isSheet(el) || (key === 'rel' && /stylesheet/i.test(r.oldValue))) dirty(el.getRootNode());
          continue;
        }
        const value = el.getAttribute(key);
        if (value === r.oldValue) continue;
        if (key === 'style') {
          if (!/font|--|\ball\s*:/i.test((value || '') + ';' + (r.oldValue || ''))) continue;
          const scope = states.get(el.getRootNode());
          if (fontProps(value,scope) === fontProps(r.oldValue,scope)) continue;
        }
        const root = el.getRootNode();
        check(root);
        const state = states.get(root);
        if (key === 'class' && !state?.wide && !state?.base && !el.hasAttribute(mark) && !el.hasAttribute('style')) {
          if (el.shadowRoot) mount(el.shadowRoot);
          continue;
        }
        if (key === 'class' && state?.wide) changedClass(el);
        else enqueue(el);
      } else if (r.type === 'characterData') {
        if (el.parentElement?.tagName === 'STYLE') { sheetInfo.delete(el.parentElement.sheet); dirty(el.getRootNode()); }
      } else if (el.nodeName === 'STYLE') {
        trackStyle(el, r.removedNodes);
      } else {
        for (const n of r.addedNodes) {
          if (n.nodeType !== 1) continue;
          if (isSheet(n)) {
            if (n.tagName === 'STYLE') trackStyle(n);
            else dirty(el.getRootNode());
          } else {
            if (n.querySelector('style,link[rel~="stylesheet"]')) dirty(el.getRootNode());
            check(el.getRootNode());
            enqueue(n, true);
          }
        }
        for (const n of r.removedNodes) {
          if (n.nodeType === 1 && (isSheet(n) || n.querySelector('style,link[rel~="stylesheet"]'))) dirty(el.getRootNode());
        }
      }
    }
    if (checked) for (const root of checked) checkSheets(root);
  });

  function start() {
    mount(document);
    let timer;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => enqueue(document,true), 180);
    }, {passive:true});
  }
  if (!(document instanceof HTMLDocument)) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
