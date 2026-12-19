// ==UserScript==
// @name         优先使用 Noto Sans SC（苹方、微软雅黑）
// @namespace    local.font-preference
// @version      1.2.0
// @description  苹方 SC、微软雅黑优先使用本机 Noto Sans SC。对 system-ui 按本机实测的微软雅黑 UI 码位和字重进行替换，保留字体顺序。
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

  // 本机 Chrome 159 的 system-ui 逐字实测与微软雅黑 UI 字符映射表的交集。
  // 只向字体列表中未加引号的 system-ui 前插入一个受码位限制的字族。
  // 未覆盖或缺字时继续使用原有的 system-ui 与其余后备字体。
  const alias = 'LocalNotoForYaHeiUI';
  const mark = 'data-noto-yh-ui';
  const families = new Map();
  let sheet;
  function prepare() {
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
    const faces = [
      [100, light, noto.light], [200, light, noto.light], [300, light, noto.light],
      [400, regular, noto.regular], [500, regular, noto.medium],
      [600, bold, noto.bold], [700, bold, noto.bold]
    ];
    for (const [w, unicodeRange, sources] of faces) {
      const face = new FontFace(alias, local(sources), {
        weight: String(w), unicodeRange, variationSettings: '"wght" ' + (w === 600 ? 700 : w)
      });
      document.fonts.add(face);
    }
    sheet = new CSSStyleSheet();
  }
  function mapped(family) {
    if (families.has(family)) return families.get(family);
    let id = null;
    if (family.includes('system-ui') && !family.includes(alias)) {
      // 输入为 Chrome 序列化的计算样式；引号内的逗号不分隔字族。
      const parts = family.match(/(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^"',])+/g) || [];
      const index = parts.findIndex(p => p.trim() === 'system-ui');
      if (index >= 0) {
        if (!sheet) prepare();
        parts.splice(index, 0, alias);
        const i = sheet.cssRules.length;
        id = String(i);
        sheet.insertRule('[' + mark + '="' + id + '"] {}', i);
        sheet.cssRules[i].style.setProperty('font-family', parts.join(','), 'important');
      }
    }
    families.set(family, id);
    return id;
  }

  // 优先让后代继承；仅为仍明确指定 system-ui 的分支添加标记。
  // 不写入网页的行内样式，不改动文本节点。
  const observed = new WeakSet();
  const pending = new Set();
  let queued = false;
  function schedule(el) {
    if (!(el instanceof Element) || !el.isConnected) return;
    pending.add(el);
    if (!queued) {
      queued = true;
      if (document.hidden) setTimeout(flush, 60);
      else requestAnimationFrame(flush);
    }
  }
  function flush() {
    queued = false;
    const roots = [...pending];
    pending.clear();
    const batch = new Set();
    for (const el of roots) {
      if (!el.isConnected || batch.has(el)) continue;
      batch.add(el);
      for (const child of el.querySelectorAll('*')) batch.add(child);
    }
    const seen = new Map();
    const updates = [];
    for (const el of batch) {
      if (el.shadowRoot) observe(el.shadowRoot);
      if (el.hasAttribute(mark) || /^(SCRIPT|STYLE|META|LINK|HEAD|NOSCRIPT|TEMPLATE)$/.test(el.tagName)) continue;
      const ff = getComputedStyle(el).fontFamily;
      const id = mapped(ff);
      if (id === null) continue;
      seen.set(el, id);
      if (id !== seen.get(el.parentElement)) updates.push([el, id]);
    }
    for (const [el,id] of updates) {
      const root = el.getRootNode();
      if (!root.adoptedStyleSheets) continue;
      if (!root.adoptedStyleSheets.includes(sheet)) root.adoptedStyleSheets.push(sheet);
      el.setAttribute(mark, id);
      for (const child of el.children) schedule(child);
    }
  }
  function rescan(el) {
    if (!el) return;
    el.removeAttribute(mark);
    for (const n of el.querySelectorAll('[' + mark + ']')) n.removeAttribute(mark);
    schedule(el);
  }
  // 忽略滚动、轮播、拖动等位置变化，避免为无关的 style 更新遍历整棵子树。
  const fontProps = text => (text || '').match(/(?:^|;)\s*(?:font(?:-family)?|all|--[\w-]*font[\w-]*)\s*:[^;]*/gi)?.join(';') || '';
  const observer = new MutationObserver(records => {
    let full = false;
    for (const r of records) {
      if (r.type === 'attributes') {
        if (r.attributeName === 'style' &&
            fontProps(r.oldValue) === fontProps(r.target.getAttribute('style'))) continue;
        if (r.attributeName === 'class' && r.oldValue === r.target.getAttribute('class')) continue;
        if (r.target.hasAttribute(mark)) r.target.removeAttribute(mark);
        schedule(r.target);
      } else {
        if (r.target.nodeName === 'STYLE') full = true;
        for (const n of r.addedNodes) {
          if (n.nodeName === 'STYLE') full = true;
          else if (n.nodeType === 1) schedule(n);
        }
      }
    }
    if (full) schedule(document.documentElement);
  });
  function observe(root) {
    if (observed.has(root)) return;
    observed.add(root);
    observer.observe(root, {subtree:true, childList:true, attributes:true, attributeOldValue:true, attributeFilter:['class','style']});
    for (const el of root.children) schedule(el);
  }
  function start() {
    observe(document);
    document.addEventListener('load', e => {
      if (e.target.tagName === 'LINK' && e.target.rel === 'stylesheet') rescan(document.documentElement);
    }, true);
    let timer;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => rescan(document.documentElement), 180);
    }, {passive:true});
  }
  if (!(document instanceof HTMLDocument)) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
