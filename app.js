/* ============================================================
   app.js — 章节数据 + 渲染 + 翻页 + 详读档案
   ============================================================ */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');
  var ART = window.ART;
  var reducedMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = reducedMQ.matches;
  var qs = {};
  try { (location.search || '').replace(/^\?/, '').split('&').forEach(function (kv) { if (!kv) return; var a = kv.split('='); qs[decodeURIComponent(a[0])] = a[1] === undefined ? '1' : decodeURIComponent(a[1]); }); } catch (e) {}
  if (qs.snap) { reduced = true; root.classList.add('snap'); }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* ---------- 线稿小插图（案例卡片） ---------- */
  var VIG = {
    port: '<svg class="vig" viewBox="0 0 220 112" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<circle class="v-sun" cx="174" cy="62" r="24" fill="var(--accent)" stroke="none" opacity=".92"/>'
      + '<path d="M0 80h220" stroke-opacity=".45"/>'
      + '<g class="v-drift"><path d="M8 89h34M56 95h22M150 92h30M186 102h24M20 104h30" stroke-opacity=".4"/></g>'
      + '<path d="M90 80V46M122 80V46M90 53l32 13M122 53l-32 13M82 44h48M96 44V28h20v16M100 28l-24 5M116 28l16 4"/>'
      + '<g class="v-bob"><path d="M104 32v17" stroke-opacity=".7"/><rect x="96" y="49" width="18" height="9" fill="var(--accent)" stroke="var(--accent)"/>'
      + '<path d="M14 88h84l-9 13H24z" fill="currentColor" stroke="none"/>'
      + '<path d="M28 88V76h44v12M36 76V66h24v10M42 80h46v8" stroke-width="1.4"/></g></svg>',
    factory: '<svg class="vig" viewBox="0 0 220 112" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M8 98h204" stroke-opacity=".45"/>'
      + '<path d="M16 98V68l22-14v14l22-14v14l22-14v44z"/>'
      + '<path d="M40 76h6M62 76h6M40 86h6M62 86h6" stroke-opacity=".55"/>'
      + '<path d="M118 98V58h14V34h12v24h14v40z"/>'
      + '<path d="M124 66h8M138 66h8M124 78h8M138 78h8" stroke-opacity=".55"/>'
      + '<g class="v-smoke" fill="currentColor" stroke="none"><circle cx="138" cy="27" r="3.4" opacity=".3"/><circle cx="145" cy="18" r="2.6" opacity=".2"/><circle cx="138" cy="10" r="2" opacity=".13"/></g>'
      + '<circle class="v-ripple" cx="186" cy="38" r="13" stroke="var(--accent)" stroke-width="1.4"/>'
      + '<g class="v-spin"><circle cx="186" cy="38" r="13" stroke-dasharray="4 5"/></g><circle cx="186" cy="38" r="3.2" fill="var(--accent)" stroke="none"/>'
      + '<path d="M186 51l-10 22h-20M176 62l12-8"/><rect x="142" y="74" width="20" height="13" fill="var(--accent)" stroke="var(--accent)"/>'
      + '<path d="M148 67v7M156 67v7" stroke-opacity=".7"/></svg>',
    lake: '<svg class="vig" viewBox="0 0 220 112" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<circle cx="152" cy="64" r="36"/><circle cx="152" cy="64" r="24" stroke-opacity=".6"/><circle cx="152" cy="64" r="12" stroke-opacity=".38"/><circle class="v-ripple" cx="152" cy="64" r="12" stroke="var(--accent)" stroke-width="1.4"/><circle cx="152" cy="64" r="2.6" fill="var(--accent)" stroke="none"/>'
      + '<path d="M8 98V74h14V52h10v22h8V62h18v36z"/>'
      + '<path d="M56 98V84h14v14M76 98V70h10v28z" stroke-opacity=".7"/>'
      + '<path d="M0 98h220" stroke-opacity=".5"/><g class="v-drift"><path d="M112 30l8-6 8 6M128 24l6-4 6 4" stroke-opacity=".55"/></g></svg>'
  };

  /* ============================================================
     CHAPTERS
     ============================================================ */
  var CH = [
    /* 00 cover */
    {
      key: 'cover', label: '封面', sec: '封面',
      pal: { bg: '#f2eee4', fg: '#14110c', accent: '#ff4b1f' }, paint: 'cover', cls: 'hero left',
      html:
        '<div class="col rv" style="--d:0">' +
        '<p class="kicker">毛泽东思想概论 · 课堂展示<span class="thin">/ 第 7 组</span></p>' +
        '<h1><span class="row">从浦东新区</span><span class="row two">到临港新片区<span class="dot"></span></span></h1>' +
        '<div class="hero-sub"><span class="rule"></span><div><p>区域开发开放的演进调研</p><p class="en">FROM PUDONG TO LINGANG · A STUDY OF REGIONAL OPENING-UP</p></div></div>' +
        '<div class="hero-meta"><span><b>汇报人</b>刘凯旭</span><span><b>组别</b>第 7 组</span><span><b>学院</b>上海海事大学 经济管理学院 · 财管 262</span></div>' +
        '</div>' +
        '<p class="hero-hint rv" style="--d:450"><span><kbd>↓</kbd><kbd>→</kbd> 翻页</span><span><kbd>Enter</kbd> 打开详读档案</span><span>共 13 页</span></p>',
      dossier: {
        label: '封面 · 报告档案', title: '从浦东新区到临港新片区', sub: '区域开发开放的演进调研 · 思政课社会实践报告',
        html:
          '<p class="lead-p">本报告以上海浦东新区与临港新片区为对象，考察同一片土地上区域开发开放的演进：从 1990 年浦东开发开放起步，经由综合配套改革与自贸试验区试验，到 2019 年设立临港新片区、建设特殊经济功能区。报告关注空间形态与制度形式的同步变化，也梳理演进中遗留的结构性问题。</p>' +
          '<h3>摘要</h3>' +
          '<p>既有讨论多将浦东新区与临港新片区视为两个独立的政策事件。本文认为，二者实为同一开发开放空间序列中的前后阶段：浦东的开发区建设、综合配套改革与自贸试验区试验，为临港新片区的特殊经济功能区探索提供了经验与约束。据此，将演进划分为“开发区建设—综合配套改革—自贸试验区试验—特殊经济功能区”四个阶段，指出开放方式由政策优惠转向规则对接，空间形态由功能区转向节点城市。</p>' +
          '<p>报告同时指出：产业与人口导入不同步、制度创新偏重单项试点、产业链关键环节依赖外部供应、周边协同机制不健全，是当前较为集中的问题。</p>' +
          '<div class="kv"><span>关键词 · 浦东新区</span><span>临港新片区</span><span>制度型开放</span><span>空间演进</span><span>区域发展</span></div>' +
          '<h3>基本信息</h3>' +
          '<ul><li>课程：毛泽东思想概论 · 课堂展示</li><li>组别：第 7 组（个人独立完成）</li><li>汇报人：刘凯旭（学号 202610733042）</li><li>单位：上海海事大学 经济管理学院 · 财管 262</li><li>任课老师：许凌飞　｜　完成时间：2026 年 11 月 4 日</li></ul>' +
          '<h3>两个研究问题</h3>' +
          '<ol><li>浦东新区与临港新片区的空间形态与制度形式如何演变？</li><li>这一演进过程中遗留了哪些未解决的问题？</li></ol>' +
          '<h3>如何使用这个网页</h3>' +
          '<ul><li>滚轮、方向键、空格或右下角 NEXT 翻页；右下角刻度可直达任一节。</li><li>按 <b>Enter</b> 或点左下角「详读档案」，打开当前节的报告原文档案；<b>Esc</b> 返回。</li><li>地图与图表均为示意图，用来说明空间与时间关系，非精确比例。</li></ul>'
      }
    },

    /* 01 prologue */
    {
      key: 'prologue', label: '引言', sec: '01 引言',
      pal: { bg: '#14110d', fg: '#f1ebdf', accent: '#ff6a3d' }, paint: 'growth', cls: 'left',
      html:
        '<p class="kicker rv" style="--d:0">01 / 引言<span class="thin">PROLOGUE</span></p>' +
        '<h2 class="display rv" style="--d:70">三十年，<br>同一片<em>土地</em></h2>' +
        '<p class="lead rv" style="--d:140">既有讨论常把浦东新区与临港新片区当作两个独立的政策事件。放进同一个空间序列看——开发区建设、综合配套改革、自贸试验区试验、特殊经济功能区探索——它们是一条连续的演进线索。</p>' +
        '<div class="stats">' +
        '<div class="stat rv" style="--d:220"><div class="v">1990</div><div class="k">浦东开发开放公布 · 地区生产总值约 60 亿元</div></div>' +
        '<div class="stat rv" style="--d:290"><div class="v">2024</div><div class="k">浦东新区 GDP 17752.28 亿元 · 三产占比 76.7%</div></div>' +
        '<div class="stat rv" style="--d:360"><div class="v">578.58<small>万人</small></div><div class="k">2024 年浦东新区常住人口</div></div>' +
        '<div class="stat rv" style="--d:430"><div class="v">873<small>km²</small></div><div class="k">临港新片区规划范围 · 先行启动区 119.5 km²</div></div>' +
        '</div>' +
        '<p class="footnote rv" style="--d:520">注：296 倍为名义值、按当年价计算（17752.28 ÷ 60）。扣除价格因素，国家统计局口径下改革开放四十年年均增速约 9.5%，累计约三十多倍。</p>' +
        '<div class="art-note rv" style="--d:1000"><b>296<span>×</span></b><small>名义 GDP 增长 · 当年价<br>1990 → 2024</small></div>',
      dossier: {
        label: '引言 · 概念界定', title: '三十年，同一片<em>土地</em>', sub: '一、引言 · 概念界定',
        html:
          '<p>1990 年 4 月，浦东开发开放公布。彼时民间流传“宁要浦西一张床，不要浦东一间房”；1990 年浦东地区生产总值约 60 亿元，大片农田与码头，低矮厂房。</p>' +
          '<p>2024 年，浦东新区地区生产总值 17752.28 亿元，第三产业增加值占比 76.7%，常住人口 578.58 万人。按当年价计算，名义规模约为 1990 年的 296 倍；扣除价格因素，国家统计局口径下改革开放四十年年均增速约 9.5%，累计约三十多倍。</p>' +
          '<p>1980 年代的上海面临基础设施老化、住房紧张、财政上缴比例高、工业结构偏重、部分国有企业亏损等压力。1990 年决策后，“开发浦东、振兴上海、服务全国、面向世界”成为建设口号。浦东开发初期，建设重点放在道路交通、水电配套等基础设施上，而非制度设计。</p>' +
          '<p>2019 年 8 月 6 日，国务院印发《中国（上海）自由贸易试验区临港新片区总体方案》，8 月 20 日新片区正式揭牌。规划范围包括大治河以南、金汇港以东区域及小洋山岛、浦东国际机场南侧区域，共 873 km²，先行启动区 119.5 km²；新片区参照经济特区管理，目标到 2035 年建成特殊经济功能区。</p>' +
          '<p>本文围绕两个问题展开：<b>其一，浦东新区与临港新片区的空间形态与制度形式如何演变；其二，这一演进过程中遗留了哪些未解决的问题。</b></p>' +
          '<h3>概念界定</h3>' +
          '<ul><li><b>制度型开放：</b>开放的重点从商品和要素流动，转向规则、规制、管理、标准层面的对接，如负面清单管理、监管互认、立法授权等，而不仅是税收减免。</li>' +
          '<li><b>特殊经济功能区：</b>在特定空间范围内实行不同于区外的经济管理体制，承担开放压力测试功能，可参照经济特区管理。</li>' +
          '<li><b>演进：</b>本文从空间范围、功能定位、制度形式、治理结构四个方面观察变化。</li></ul>'
      }
    },

    /* 02 method */
    {
      key: 'method', label: '调研设计', sec: '02 调研设计',
      pal: { bg: '#dbe7ef', fg: '#0f2536', accent: '#ff4b1f' }, paint: 'map', opts: { stage: 0 }, cls: 'left',
      html:
        '<p class="kicker rv" style="--d:0">02 / 调研设计<span class="thin">METHOD</span></p>' +
        '<h2 class="display sm rv" style="--d:70">把两个片区<br>放进<em>同一张图</em></h2>' +
        '<div class="methods">' +
        '<div class="method rv" style="--d:150"><span class="no">A</span><h3>文献分析<span>政策文本</span></h3><p>临港新片区总体方案、管理办法、“十五五”规划等，梳理定位与授权的每一步变化。</p></div>' +
        '<div class="method rv" style="--d:210"><span class="no">B</span><h3>纵向比较<span>四组指标</span></h3><p>产出、结构、开放、城市四组指标，尽量同口径、同时点；无法对齐的年份只作趋势判断，不合并。</p></div>' +
        '<div class="method rv" style="--d:270"><span class="no">C</span><h3>参与式观察<span>临港校区</span></h3><p>笔者在上海海事大学临港校区学习生活，对滴水湖主城区做日常观察。</p></div>' +
        '</div>' +
        '<p class="footnote rv" style="--d:340">研究对象：浦东新区（1990 年以来）与临港新片区（873 km² 规划范围，以 431 km² 产城融合区为重点）。右图为示意图，非精确比例。</p>',
      dossier: {
        label: '调研设计 · 方法与口径', title: '调研设计', sub: '二、调研设计 · 资料口径 · 方法 · 不足',
        html:
          '<h3>研究对象</h3>' +
          '<p>本文选取浦东新区与临港新片区两个对象：前者观察 1990 年以来的整体演进，后者以 873 km² 规划范围为对象，重点落在 431 km² 的产城融合区。</p>' +
          '<h3>资料来源</h3>' +
          '<ul><li><b>政策文本：</b>临港新片区总体方案、临港新片区管理办法、临港新片区发展“十五五”规划等；</li><li><b>统计数据：</b>浦东新区历年统计公报、上海统计年鉴、临港新片区管委会公开数据；</li><li><b>公开报道与研究报告：</b>用于补充案例与时间线。</li></ul>' +
          '<h3>口径处理</h3>' +
          '<p>1990 年只有地区生产总值与工业产值等少量指标；2019 年以后的数据存在“浦东区域”与全范围两套口径，部分统计含奉贤区、部分不含。本文尽量采用同一口径、同一时点作比较，无法对齐的年份只作趋势判断，并在数据异常或缺失处留空，不合并计算。</p>' +
          '<h3>研究方法</h3>' +
          '<ul><li><b>文献分析：</b>梳理政策文本与统计数据，建立四阶段时间线；</li><li><b>纵向比较：</b>对产出、结构、开放、城市四组指标作跨时点比较；</li><li><b>参与式观察：</b>笔者在上海海事大学临港校区学习生活，对滴水湖主城区及周边作日常观察。</li></ul>' +
          '<h3>四组指标</h3>' +
          '<div class="cols2"><ul><li><b>产出：</b>地区生产总值、规模以上工业总产值、工业投资</li><li><b>结构：</b>第三产业增加值占比、战略性新兴产业产值占比</li><li><b>开放：</b>离岸贸易规模、特殊综合保税区销售额、制度创新案例数</li><li><b>城市：</b>常住人口、新增商业面积、人才引进落户人数</li></ul></div>' +
          '<h3>名义值与实际值</h3>' +
          '<p>2024 年浦东新区 GDP 约为 1990 年的 296 倍，系按当年价格计算的名义值。跨期比较应尽量使用实际增速；数据缺失时，文中已注明为名义值，不作实际增速解读。</p>' +
          '<h3>三点不足</h3>' +
          '<ul><li>没有开展问卷与访谈，对企业和居民的实际感受关注不够；</li><li>部分年份统计口径不一致，相关结论仅作趋势判断；</li><li>参与式观察范围有限，结论有待更多实地材料检验。</li></ul>'
      }
    },

    /* 03 stage 1 */
    {
      key: 's1', label: '阶段一 · 点上突破', sec: '03 阶段一 · 1990—1999',
      pal: { bg: '#f3ead6', fg: '#2a1d10', accent: '#c8461d' }, paint: 'map', opts: { stage: 1 }, cls: 'left',
      html:
        '<p class="kicker rv" style="--d:0">03 / 阶段一 · 1990—1999<span class="thin">POINT BREAKTHROUGH</span></p>' +
        '<h2 class="display sm rv" style="--d:70">点上突破：<br>先划出<em>四块地</em></h2>' +
        '<p class="lead rv" style="--d:140">先修路、通水、通电，再把土地成片开发、批租出让——启动靠的是“土地批租、滚动开发”，而不是制度设计。</p>' +
        '<div class="tags rv" style="--d:210"><span class="tag"><b>01</b><i>陆家嘴金融贸易区</i></span><span class="tag"><b>02</b><i>金桥出口加工区</i></span><span class="tag"><b>03</b><i>外高桥保税区</i></span><span class="tag"><b>04</b><i>张江高科技园区</i></span></div>' +
        '<ul class="stage-points rv" style="--d:290">' +
        '<li><b>管委会 + 开发公司：</b>1992 年设浦东新区，2000 年才正式建行政区；中间八年由管委会与陆家嘴、金桥、外高桥、张江四家开发公司主导。</li>' +
        '<li><b>滚动开发：</b>举债搞基建 → 熟地出让回收 → 投入下一区块。缓解了启动资金约束，也让产业用地比重高于居住与公共服务。</li>' +
        '<li><b>开放的姿态：</b>以“引进来”为主，制度创新尚未成为独立目标；留下产业基础与财政能力，也留下空间结构的碎片化。</li>' +
        '</ul>',
      dossier: {
        label: '阶段一 · 点上突破', title: '点上突破：<em>1990—1999</em>', sub: '四阶段演进 · 资料据国务院《临港新片区总体方案》及上海自贸区历年公开资料',
        html:
          '<table><caption>表1　浦东新区与临港新片区四阶段演进对照</caption><thead><tr><th>阶段</th><th>时间</th><th>标志性事件</th><th>空间范围</th><th>制度形式</th></tr></thead><tbody>' +
          '<tr><td>点上突破</td><td>1990—1999</td><td>宣布开发开放浦东；设立四个国家级开发区</td><td>约 520 km²（原浦东区域）</td><td>开发区体制、土地成片开发</td></tr>' +
          '<tr><td>综合配套改革</td><td>2000—2012</td><td>批准国家综合配套改革试验区；南汇区并入</td><td>约 1210 km²</td><td>综合配套改革、区级行政建制</td></tr>' +
          '<tr><td>自贸试验区</td><td>2013—2018</td><td>上海自贸试验区挂牌并扩区</td><td>28.78 → 120.72 km²</td><td>负面清单、准入前国民待遇</td></tr>' +
          '<tr><td>特殊经济功能区</td><td>2019—</td><td>临港新片区揭牌；洋山特殊综合保税区封关</td><td>873 km²（先行启动区 119.5 km²）</td><td>参照经济特区管理、法规授权</td></tr></tbody></table>' +
          '<h3>四个开发区</h3>' +
          '<p>1990 年代，浦东陆续设立陆家嘴金融贸易区、金桥出口加工区、外高桥保税区、张江高科技园区四个国家级开发区。外高桥保税区 1990 年设立、1992 年封关；张江高科技园区 1992 年挂牌，1999 年“聚焦张江”战略提出后进入快速发展阶段。1994 年东方明珠建成，陆家嘴中心区规划面积 1.7 km²。</p>' +
          '<h3>滚动开发</h3>' +
          '<p>浦东开发初期走的是“土地批租、滚动开发”的路子：先举债建设基础设施，把土地变成熟地后出让回收资金，再投入下一区块。这一模式缓解了启动阶段的资金约束，但开发主体有加快出让的压力，产业用地比重高于居住与公共服务用地，空间上的功能分离有其资金层面的解释。</p>' +
          '<h3>体制与遗产</h3>' +
          '<p>1992 年设立浦东新区，但直到 2000 年才正式建立行政区建制。中间八年，浦东新区管委会与陆家嘴集团、金桥集团、外高桥集团、张江集团四家国有开发公司共同主导开发。</p>' +
          '<p>这一阶段留下了两方面遗产：一是产业基础与财政能力；二是空间结构的碎片化。开放以“引进来”为主，制度创新尚未成为独立目标。</p>'
      }
    },

    /* 04 stage 2 */
    {
      key: 's2', label: '阶段二 · 综合配套改革', sec: '04 阶段二 · 2000—2012',
      pal: { bg: '#e3edda', fg: '#122a19', accent: '#1c7c54' }, paint: 'map', opts: { stage: 2 }, cls: 'left',
      html:
        '<p class="kicker rv" style="--d:0">04 / 阶段二 · 2000—2012<span class="thin">COMPREHENSIVE REFORM</span></p>' +
        '<h2 class="display sm rv" style="--d:70">综合配套改革：<br>从项目到<em>体制</em></h2>' +
        '<p class="lead rv" style="--d:140">2005 年，国务院批准浦东进行国家综合配套改革试点。改革对象由“项目”转向“体制”，浦东从政策高地变为制度试验场。</p>' +
        '<ul class="stage-points rv" style="--d:220">' +
        '<li><b>领域扩围：</b>从经济领域扩展到政府职能、社会事业、城乡统筹；行政审批制度改革、土地管理制度创新、金融创新试点先行先试。</li>' +
        '<li><b>南汇并入：</b>2009 年南汇区并入浦东，面积约 1210 km²。当时多被理解为行政资源整合，客观上为后来临港的成片开发预留了空间。</li>' +
        '<li><b>可复制性有限：</b>制度收益主要限于本地，这一阶段更多是“本地试验”，尚未形成可推广的制度产品。</li>' +
        '</ul>',
      dossier: {
        label: '阶段二 · 综合配套改革', title: '综合配套改革：<em>2000—2012</em>', sub: '四阶段演进 · 改革对象由项目转向体制',
        html:
          '<p>2000 年以后，浦东开发进入以综合配套改革为标志的阶段。2005 年，国务院批准浦东进行国家综合配套改革试点，改革领域从经济领域扩展到政府职能、社会事业、城乡统筹等方面。</p>' +
          '<p>这一阶段的先行先试包括：行政审批制度改革、土地管理制度创新、金融创新试点等。改革对象由“项目”转向“体制”，浦东的角色由“政策高地”变为“制度试验场”。</p>' +
          '<p>2009 年，南汇区并入浦东新区，面积约 1210 km²。当时这一调整多被理解为行政资源整合；从空间演进看，它客观上为后来临港地区的成片开发预留了空间。</p>' +
          '<p>这一阶段的制度收益主要限于本地，可复制性有限，仍是“本地试验”。</p>'
      }
    },

    /* 05 stage 3 */
    {
      key: 's3', label: '阶段三 · 自贸试验区', sec: '05 阶段三 · 2013—2018',
      pal: { bg: '#dcecf7', fg: '#0b2440', accent: '#e04a1c' }, paint: 'map', opts: { stage: 3 }, cls: 'left',
      html:
        '<p class="kicker rv" style="--d:0">05 / 阶段三 · 2013—2018<span class="thin">FREE TRADE ZONE</span></p>' +
        '<h2 class="display sm rv" style="--d:70">自贸试验区：<br>从给优惠到<em>调规则</em></h2>' +
        '<p class="lead rv" style="--d:140">2013 年 9 月，上海自贸试验区挂牌，启动区 28.78 km²；2014 年底扩区，纳入金桥、张江、陆家嘴，共 120.72 km²。</p>' +
        '<div class="stage-stats rv" style="--d:210">' +
        '<div class="sstat"><div class="v">190<small>项</small></div><div class="k">首张外商投资负面清单特别管理措施，逐年压减</div></div>' +
        '<div class="sstat"><div class="v">28.78<span class="arrow">→</span>120.72<small>km²</small></div><div class="k">2013 年挂牌 → 2014 年底扩区</div></div>' +
        '</div>' +
        '<ul class="stage-points rv" style="--d:280">' +
        '<li><b>调规则：</b>外商投资负面清单管理 + 准入前国民待遇；政府自身的审批与监管成为改革对象，事中事后监管逐步定型。</li>' +
        '<li><b>可推广：</b>负面清单与事中事后监管形成可推广的制度成果，改革重心由给优惠转向调规则。</li>' +
        '<li><b>空间瓶颈：</b>约 120 km² 的片区难以容纳从研发到制造的完整链条——空间约束成为另设新片区的直接原因。</li>' +
        '</ul>',
      dossier: {
        label: '阶段三 · 自贸试验区', title: '自贸试验区：<em>2013—2018</em>', sub: '四阶段演进 · 从给优惠到调规则',
        html:
          '<p>2013 年 9 月，中国（上海）自由贸易试验区挂牌，启动区面积 28.78 km²；2014 年底扩区，将金桥、张江、陆家嘴纳入，总面积 120.72 km²。</p>' +
          '<p>自贸试验区实行外商投资负面清单管理与准入前国民待遇，首张负面清单列明 190 项特别管理措施，此后逐年压减。</p>' +
          '<p>与前一阶段相比，改革重心由“给优惠”转向“调规则”，政府自身的审批与监管成为改革对象。负面清单管理与事中事后监管在这一阶段逐步定型，并形成可推广的制度成果。</p>' +
          '<p>但自贸试验区各片区合计约 120 km²，难以容纳从研发到制造的完整链条。空间约束，成为临港新片区另行设立的直接原因。</p>'
      }
    },

    /* 06 stage 4 */
    {
      key: 's4', label: '阶段四 · 特殊经济功能区', sec: '06 阶段四 · 2019 至今',
      pal: { bg: '#06182b', fg: '#e6f2fb', accent: '#45d6ff' }, paint: 'map', opts: { stage: 4 }, cls: 'left',
      html:
        '<p class="kicker rv" style="--d:0">06 / 阶段四 · 2019 至今<span class="thin">SPECIAL ECONOMIC FUNCTION AREA</span></p>' +
        '<h2 class="display sm rv" style="--d:70">特殊经济功能区：<br>近 900 平方公里的<em>产城</em></h2>' +
        '<p class="lead rv" style="--d:140">2019 年 8 月 20 日，临港新片区揭牌，参照经济特区管理；2021 年 6 月，全国人大常委会授权上海市人大及其常委会制定浦东新区法规。</p>' +
        '<div class="stage-stats rv" style="--d:210">' +
        '<div class="sstat"><div class="v">873<small>km²</small></div><div class="k">规划范围</div></div>' +
        '<div class="sstat"><div class="v">119.5<small>km²</small></div><div class="k">先行启动区</div></div>' +
        '<div class="sstat"><div class="v">28.83<small>km²</small></div><div class="k">洋山特殊综保区（规划）</div></div>' +
        '<div class="sstat"><div class="v">1<small>万亿元</small></div><div class="k">2035 年区域生产总值目标（超）</div></div>' +
        '</div>' +
        '<ul class="stage-points rv" style="--d:290">' +
        '<li><b>空间：</b>由一百余 km² 扩至近 900 km²，功能由产业园区扩至独立节点城市。</li>' +
        '<li><b>制度：</b>由行政文件上升为地方立法——跨境数据流动、离岸金融、国际航行船舶保税加注等压力测试。</li>' +
        '<li><b>载体：</b>洋山特殊综合保税区 2020 年 5 月一期封关验收，是全国唯一带“特殊”二字的综合保税区。</li>' +
        '</ul>',
      dossier: {
        label: '阶段四 · 特殊经济功能区', title: '特殊经济功能区：<em>2019 至今</em>', sub: '四阶段演进 · 空间、制度、功能三者同时推进',
        html:
          '<p>2018 年 11 月，首届中国国际进口博览会上宣布增设中国（上海）自由贸易试验区的新片区。2019 年 8 月 20 日，临港新片区正式揭牌。</p>' +
          '<p>新片区规划范围为大治河以南、金汇港以东区域以及小洋山岛、浦东国际机场南侧区域，共 873 km²，先行启动区 119.5 km²。新片区参照经济特区管理，目标到 2035 年建成特殊经济功能区，区域生产总值超过 1 万亿元。</p>' +
          '<p>2020 年 5 月，洋山特殊综合保税区一期封关验收，规划面积 28.83 km²，分芦潮港、小洋山岛、浦东机场南部三块；二期于 2021 年 1 月、三期于 2024 年 3 月验收。2021 年 6 月，全国人大常委会授权上海市人大及其常委会制定浦东新区法规。</p>' +
          '<p>2026 年，“十五五”规划以 431 km² 产城融合区为范围，提出到 2030 年形成 3 个千亿级制造业集群、地区生产总值年均增长 7.5%。</p>' +
          '<h3>三个变化同时推进</h3>' +
          '<ul><li><b>空间：</b>由一百余 km² 扩大至近 900 km²；</li><li><b>制度：</b>由行政文件上升为地方立法；</li><li><b>功能：</b>由产业园区扩展至独立节点城市。</li></ul>'
      }
    },

    /* 07 trends */
    {
      key: 'trends', label: '演进特征 · 五个维度', sec: '07 演进特征',
      pal: { bg: '#f1eee6', fg: '#17150f', accent: '#ff4b1f' }, paint: 'trends', cls: 'bottom',
      html:
        '<p class="kicker rv" style="--d:0">07 / 演进特征<span class="thin">FIVE DIMENSIONS</span></p>' +
        '<h2 class="display rv" style="--d:70">五个维度，一条<em>主线</em></h2>' +
        '<div class="trends">' +
        '<div class="trend rv" style="--d:150"><span class="no">01 / 空间组织</span><h3>功能区 → 城市</h3><div class="fromto"><span>开发区为单位</span><i>→</i><span>产城融合</span></div><p>浦东以开发区为单位、功能分区明确但彼此隔离；临港以产城融合的独立综合性节点城市为目标。</p><div class="metric">独立节点城市<small>评价由产值转向人口与服务</small></div></div>' +
        '<div class="trend rv" style="--d:210"><span class="no">02 / 制度供给</span><h3>文件 → 法规</h3><div class="fromto"><span>优惠与便利</span><i>→</i><span>规则与立法</span></div><p>税收优惠、土地政策、外资便利 → 负面清单 + 事中事后监管 → 跨境数据、离岸金融、保税加注压力测试，并以地方立法固定。</p><div class="metric">190 项<small>首张负面清单特别管理措施，逐年压减</small></div></div>' +
        '<div class="trend rv" style="--d:270"><span class="no">03 / 产业组织</span><h3>整机装配 → 本地链条</h3><div class="fromto"><span>汽车 · 电子信息 · 成套设备</span><i>→</i><span>“4+1”产业</span></div><p>集成电路、民用航空、高端装备、智能汽车、数字经济；高校就在南汇新城，上海海事大学、上海海洋大学、上海电机学院。</p><div class="metric">+160%<small>2024 年新片区集成电路产值同比增长（超）</small></div></div>' +
        '<div class="trend rv" style="--d:330"><span class="no">04 / 治理结构</span><h3>管委会 + 公司 → 管委会 + 授权</h3><div class="fromto"><span>土地批租、招商服务</span><i>→</i><span>地方立法、跨部门授权</span></div><p>开发阶段靠管委会 + 开发公司；新片区把改革成果固定为浦东新区法规，并对审批、土地、能耗等集中授权。</p><div class="metric">2021.6<small>全国人大常委会授权制定浦东新区法规</small></div></div>' +
        '<div class="trend rv" style="--d:390"><span class="no">05 / 开放平台</span><h3>通道 → 配置</h3><div class="fromto"><span>货物集散</span><i>→</i><span>保税研发 · 维修 · 加注</span></div><p>外高桥、洋山港、浦东机场承担货物集散；新片区把保税研发、保税维修、国际中转集拼、保税燃料加注做成新业态。</p><div class="metric">247.83 亿<small>美元 · 2024 年新片区离岸贸易额，同比 +87.52%</small></div></div>' +
        '</div>',
      dossier: {
        label: '演进特征 · 五个维度', title: '五个维度，一条<em>主线</em>', sub: '五、演进特征 · 空间 · 制度 · 产业 · 治理 · 开放平台',
        html:
          '<p>把四个阶段放在一起看，浦东与临港的演进体现在五个维度上，主线是开放方式由政策优惠转向规则对接、空间形态由功能区转向节点城市。</p>' +
          '<h3>空间组织：功能区 → 城市</h3>' +
          '<p>浦东新区的空间组织以开发区为单位，功能分区明确但彼此隔离；临港新片区则提出产城融合，目标从形成产能转向形成城市，评价标准也从产值转向人口与服务。</p>' +
          '<h3>制度供给：文件 → 法规</h3>' +
          '<p>改革开放之初靠税收优惠、土地政策、外资便利等政策文件；自贸试验区阶段确立负面清单与事中事后监管；新片区进一步开展跨境数据流动、离岸金融、国际航行船舶保税加注等压力测试，并以地方立法固定改革成果。</p>' +
          '<h3>产业组织：整机装配 → 本地链条</h3>' +
          '<p>浦东的产业从汽车、电子信息、成套设备等整机装配起步；新片区聚焦集成电路、民用航空、高端装备、智能汽车与数字经济（“4+1”产业）。2024 年新片区集成电路产值同比增长超过 160%，特斯拉上海储能超级工厂当年开工、当年竣工。南汇新城布局了上海海事大学、上海海洋大学、上海电机学院等高校，毕业生本地就业比例仍有待提升。</p>' +
          '<h3>治理结构：管委会 + 开发公司 → 管委会 + 法规授权</h3>' +
          '<p>开发阶段依靠管委会与开发公司，负责土地批租与招商服务；新片区在地方立法与跨部门授权方面进行了新的尝试。</p>' +
          '<h3>开放平台：通道 → 配置</h3>' +
          '<p>外高桥、洋山港、浦东机场承担货物集散功能；新片区发展保税研发、保税维修、国际中转集拼、保税燃料加注等新业态。2024 年新片区离岸贸易规模约 247.83 亿美元，同比增长 87.52%。</p>'
      }
    },

    /* 08 cases */
    {
      key: 'cases', label: '案例 · 三个切片', sec: '08 案例切片',
      pal: { bg: '#eef2f4', fg: '#10202c', accent: '#ff6b1a' }, paint: 'tides', cls: '',
      html:
        '<p class="kicker rv" style="--d:0">08 / 案例 · 三个切片<span class="thin">THREE VIGNETTES</span></p>' +
        '<h2 class="display sm rv" style="--d:70">把镜头拉近：<em>三个切片</em></h2>' +
        '<div class="cases">' +
        '<article class="case rv" style="--d:150">' + VIG.port +
        '<span class="cno">CASE A / 开放平台</span><h3>洋山特殊综合保税区</h3><p class="sub">全国唯一带“特殊”二字的综合保税区</p>' +
        '<p>规划 28.83 km²，分芦潮港、小洋山岛、浦东机场南部三块。“特殊”在监管方式：一线放开、二线管住。企业可做保税研发、保税维修、国际中转集拼、保税燃料加注。</p>' +
        '<div class="nums"><div><b>9371.63<small>亿元</small></b><span>2024 销售额 · +22.2%</span></div><div><b>2727.6<small>亿元</small></b><span>2024 进出口</span></div><div><b>191.09<small>万吨</small></b><span>保税油加注 · +108.7%</span></div><div><b>46.21<small>万 m³</small></b><span>保税 LNG 加注 · +75%</span></div></div>' +
        '<p class="insight"><b>难点</b>：海关、口岸与船供企业之间的流程衔接。海关绩效评估全国第四。</p></article>' +
        '<article class="case rv" style="--d:230">' + VIG.factory +
        '<span class="cno">CASE B / 产业项目</span><h3>“当年开工、当年竣工”</h3><p class="sub">特斯拉储能超级工厂 · 压缩的周期</p>' +
        '<p>2024 年特斯拉上海储能超级工厂当年开工、当年竣工；新片区集成电路产值同比增长超 160%；大飞机园“东扩西拓”，机身复材、机载系统配套进入。</p>' +
        '<div class="nums"><div><b>当年<small>开工 → 竣工</small></b><span>特斯拉上海储能超级工厂</span></div><div><b>+160%<small>超</small></b><span>新片区集成电路产值 · 2024</span></div><div><b>0.9%<small>降</small></b><span>2024 浦东规上工业总产值</span></div></div>' +
        '<p class="insight"><b>另一面</b>：审批、土地、能耗的集中授权压缩了周期，也意味着依赖少数大项目。</p></article>' +
        '<article class="case rv" style="--d:310">' + VIG.lake +
        '<span class="cno">CASE C / 节点城市</span><h3>滴水湖：功能仍在填充</h3><p class="sub">从空间框架，到人气与公共服务</p>' +
        '<p>2024 年新增商业面积约 19 万 m²，耀雪冰雪世界等 11 个商文体旅项目开业；上海滴水湖学校（筹）、浦东医院临港院区开工。</p>' +
        '<div class="nums"><div><b>19<small>万 m²</small></b><span>2024 新增商业面积</span></div><div><b>4.31<small>万人</small></b><span>引进落户人才 · +36.4%</span></div><div><b>11<small>个</small></b><span>商文体旅项目开业</span></div></div>' +
        '<p class="insight"><b>实地观察</b>：街区商业密度逐年提高，但工作时段人流偏低、公交非高峰发车间隔较长。</p></article>' +
        '</div>',
      dossier: {
        label: '案例 · 三个切片', title: '把镜头拉近：<em>三个切片</em>', sub: '案例 · 洋山特殊综合保税区 · 产业项目周期 · 滴水湖主城区',
        html:
          '<h3>案例一　洋山特殊综合保税区</h3>' +
          '<p>洋山特殊综合保税区 2020 年 5 月一期封关验收，规划面积 28.83 km²，分芦潮港、小洋山岛、浦东机场南部三块，是全国唯一带“特殊”二字的综合保税区。其差别主要在监管方式：“一线放开、二线管住”。区内企业可以开展保税研发、保税维修、国际中转集拼、保税燃料加注等业务。</p>' +
          '<p>2024 年，洋山特殊综合保税区销售额 9371.63 亿元，同比增长 22.2%；进出口额 2727.6 亿元。保税油加注量 191.09 万吨，同比增长 108.7%；保税 LNG 加注量 46.21 万 m³，同比增长 75%。海关总署绩效评估中位列全国第四。</p>' +
          '<p>难点在于海关、口岸与船供企业之间的流程衔接。</p>' +
          '<h3>案例二　产业项目的周期</h3>' +
          '<p>2024 年，特斯拉上海储能超级工厂实现当年开工、当年竣工；新片区集成电路产值同比增长超过 160%；大飞机园“东扩西拓”，机身复材、机载系统配套进入。</p>' +
          '<p>这些项目的推进，有赖于审批、土地、能耗等权限的集中授权，把签约到投产的周期压缩。另一面是依赖少数大项目：2024 年浦东新区规模以上工业总产值下降 0.9%。</p>' +
          '<h3>案例三　滴水湖主城区</h3>' +
          '<p>2024 年，新片区新增商业面积约 19 万 m²，耀雪冰雪世界等 11 个商文体旅项目开业；引进落户人才 4.31 万人，同比增长 36.4%；上海滴水湖学校（筹）、浦东医院临港院区等项目开工。</p>' +
          '<p>笔者观察：街区商业密度逐年提高，空置的临街物业陆续投入使用，但工作时段人流偏低、公交非高峰发车间隔较长。空间框架已基本形成，功能填充仍在进行中。</p>'
      }
    },

    /* 09 results */
    {
      key: 'results', label: '成效 · 数据', sec: '09 成效',
      pal: { bg: '#14110d', fg: '#f3eee3', accent: '#ff5a24' }, paint: 'results', cls: '',
      html:
        '<p class="kicker rv" style="--d:0">09 / 成效<span class="thin">WHAT CHANGED · 2024</span></p>' +
        '<h2 class="display sm rv" style="--d:70">存量在优化，<em>增量在突破</em></h2>' +
        '<div class="kpis">' +
        '<div class="kpi rv" style="--d:150"><b>17752.28<small>亿元</small></b><span>浦东新区地区生产总值 · 2024</span></div>' +
        '<div class="kpi rv" style="--d:210"><b>76.7<small>%</small></b><span>浦东第三产业增加值占比</span></div>' +
        '<div class="kpi rv" style="--d:270"><b>53.6<small>%</small></b><span>浦东规上工业中战新产业产值占比（7093.62 亿元）</span></div>' +
        '<div class="kpi hot rv" style="--d:330"><b>约 4230<small>亿元</small></b><span>临港新片区规上工业总产值 · 2024（设立初期不足千亿元）</span></div>' +
        '<div class="kpi rv" style="--d:390"><b>9371.63<small>亿元</small></b><span>洋山特殊综保区销售额 · 2024，同比 +22.2%</span></div>' +
        '<div class="kpi rv" style="--d:450"><b>410<small>亿元</small></b><span>临港工业投资 · 占全市比重保持 20% 以上</span></div>' +
        '</div>' +
        '<p class="results-foot rv" style="--d:520"><span>浦东以约 <b>1/5</b> 的面积贡献全市约 <b>1/3</b> 的经济总量</span><span>浦东居民人均可支配收入 <b>95176</b> 元 · +4.6%</span><span>洋山特综区海关绩效评估<b>全国第四</b></span></p>',
      dossier: {
        label: '成效 · 数据', title: '存量在优化，<em>增量在突破</em>', sub: '六、成效 · 表2 主要指标对照（2024 年）',
        html:
          '<table><caption>表2　浦东新区与临港新片区主要指标对照（2024 年）</caption><thead><tr><th>指标</th><th>浦东新区</th><th>临港新片区</th></tr></thead><tbody>' +
          '<tr><td>地区生产总值</td><td>17752.28 亿元</td><td>未单独公布</td></tr>' +
          '<tr><td>规模以上工业总产值</td><td>13244.71 亿元</td><td>约 4230 亿元</td></tr>' +
          '<tr><td>固定资产投资</td><td>—</td><td>1210 亿元（浦东区域）</td></tr>' +
          '<tr><td>第三产业增加值占比</td><td>76.7%</td><td>—</td></tr>' +
          '<tr><td>洋山特殊综合保税区销售额</td><td>—</td><td>9371.63 亿元</td></tr>' +
          '<tr><td>引进落户人才</td><td>—</td><td>4.31 万人</td></tr></tbody></table>' +
          '<p class="note">资料来源：2024 年上海市浦东新区国民经济和社会发展统计公报；临港新片区管委会公开数据。</p>' +
          '<h3>浦东新区</h3>' +
          '<p>2024 年，浦东新区地区生产总值 17752.28 亿元；规模以上工业总产值 13244.71 亿元，其中战略性新兴产业产值 7093.62 亿元，占规模以上工业总产值的 53.6%；居民人均可支配收入 95176 元，增长 4.6%。浦东以约五分之一的面积，贡献了全市约三分之一的经济总量。</p>' +
          '<h3>临港新片区</h3>' +
          '<p>设立六年，临港新片区规模以上工业总产值从设立初期不足千亿元，增长到 2024 年的约 4230 亿元；工业投资 410 亿元，占全市比重保持 20% 以上。洋山特殊综合保税区 2024 年销售额 9371.63 亿元，同比增长 22.2%，海关绩效评估位居全国第四。</p>' +
          '<p>总体看，“存量优化”与“增量突破”并行：浦东靠结构升级，临港靠增量扩张。</p>'
      }
    },

    /* 10 problems */
    {
      key: 'problems', label: '问题与成因', sec: '10 问题与成因',
      pal: { bg: '#ece6dc', fg: '#231712', accent: '#c93f1c' }, paint: 'tides', cls: '',
      html:
        '<p class="kicker rv" style="--d:0">10 / 不足与成因<span class="thin">WHAT REMAINS</span></p>' +
        '<h2 class="display sm rv" style="--d:70">四个<em>没有跟上</em></h2>' +
        '<div class="problems">' +
        '<div class="prob rv" style="--d:150"><span class="no">01</span><h3>人口与城市功能滞后于产业扩张</h3><p>厂区日间人员集中、夜间服务不足，公共服务供给滞后于产业投资。人留不住，服务业难以形成规模。</p></div>' +
        '<div class="prob rv" style="--d:210"><span class="no">02</span><h3>制度创新数量可观，系统集成不足</h3><p>2024 年新增全国首创性、标志性制度创新案例 <b>22 个</b>，但跨部门、跨领域联动改革偏少，部分经验难以异地推广。</p></div>' +
        '<div class="prob rv" style="--d:270"><span class="no">03</span><h3>产业链关键环节仍位于区外</h3><p>集成电路的设备与材料、航空发动机与机载系统，本地配套体系不完整；高增长主要由少数环节带动。</p></div>' +
        '<div class="prob rv" style="--d:330"><span class="no">04</span><h3>区域协同程度不高</h3><p>与毗邻地区在产业分工、税收分成、公共服务衔接上缺少稳定机制，要素基本单向流入。</p></div>' +
        '</div>' +
        '<div class="causes rv" style="--d:410"><span class="lbl">成因 / CAUSES</span>' +
        '<span class="cause"><b>路径依赖</b><span>重产业、轻城市</span></span>' +
        '<span class="cause"><b>考核导向</b><span>投资产值易量化、见效快</span></span>' +
        '<span class="cause"><b>事权分割</b><span>横跨浦东新区与奉贤区</span></span>' +
        '<span class="cause"><b>外部环境</b><span>产业链重构、技术管制趋紧</span></span>' +
        '</div>',
      dossier: {
        label: '问题与成因', title: '四个<em>没有跟上</em>', sub: '六、不足 · 四类问题与四点成因',
        html:
          '<p>问题亦较为集中，且多非机构设置或文件发布所能解决。</p>' +
          '<h3>一、人口与城市功能滞后于产业扩张</h3>' +
          '<p>2024 年新片区新增商业面积约 19 万平方米，引进落户人才 4.31 万人、同比增长 36.4%，滴水湖学校、浦东医院临港院区等项目也在开工，但相对于年度落地的产业投资，公共服务供给仍显滞后。厂区日间人员集中、夜间街区活动稀少，是笔者在校期间较为稳定的观察。人口结构不稳定，服务业难以形成规模，城市功能亦难以自我维持。</p>' +
          '<h3>二、制度创新数量可观，系统集成不足</h3>' +
          '<p>2024 年新片区新增全国首创性、标志性制度创新案例 22 个，单项经验本身具有示范意义，但跨部门、跨领域的联动改革偏少，部分经验因事权配置不同而难以异地推广，溢出效应受到限制。</p>' +
          '<h3>三、产业链关键环节仍位于区外</h3>' +
          '<p>集成电路的设备和材料、民用航空的发动机和机载系统，本地配套体系并不完整。2024 年集成电路产值增长很快，但主要由少数环节带动，产业链完整度与韧性有待观察。</p>' +
          '<h3>四、区域协同程度不高</h3>' +
          '<p>新片区要素集聚能力较强，但与毗邻地区在产业分工、税收分成与公共服务衔接方面缺少稳定机制，要素基本是单向流入。短期内有利于新片区快速成势，长期则可能削弱区域整体效率。</p>' +
          '<h3>制度成因</h3>' +
          '<ul><li><b>路径依赖：</b>开发阶段形成的“重产业、轻城市”倾向具有一定延续性，产业用地与居住、公共服务用地的供给节奏难以同步；</li><li><b>考核导向：</b>投资与产值易于量化、见效较快，人口导入与服务改善周期较长，在年度考核中不易体现；</li><li><b>事权分割：</b>新片区横跨浦东新区与奉贤区，部分社会事务仍由属地区政府承担，协调成本较高；</li><li><b>外部环境：</b>产业链重构和技术管制趋紧，本地配套的建设难度和成本同时上升。</li></ul>'
      }
    },

    /* 11 outlook */
    {
      key: 'outlook', label: '对策建议', sec: '11 对策建议',
      pal: { bg: '#f3f5ef', fg: '#13251c', accent: '#d9431b' }, paint: 'tides', cls: '',
      html:
        '<div class="outlook-grid">' +
        '<div>' +
        '<p class="kicker rv" style="--d:0">11 / 对策建议<span class="thin">RECOMMENDATIONS</span></p>' +
        '<h2 class="display sm rv" style="--d:60">从单项试点<br>到<em>系统集成</em></h2>' +
        '<ol class="recs">' +
        '<li class="rv" style="--d:130"><span class="no">01</span><h3>把人口导入与公共服务当作<span>主线而非配套</span></h3><p>供给进度与住宅用地出让、产业项目投产挂钩，按常住人口配置并动态调整；青年人才聚焦租赁住房、子女入学与通勤。</p></li>' +
        '<li class="rv" style="--d:190"><span class="no">02</span><h3>把单项试点<span>整合为集成方案</span></h3><p>跨境数据、离岸金融、保税新业态按主题成组推进，以企业感受度为评估标准，把可复制性写进验收指标，成熟做法用地方立法固定。</p></li>' +
        '<li class="rv" style="--d:250"><span class="no">03</span><h3>补齐产业链的<span>薄弱环节</span></h3><p>围绕集成电路设备材料、航空发动机与机载系统，首台套支持、应用场景开放、产业链招商，提高本地配套率。</p></li>' +
        '<li class="rv" style="--d:310"><span class="no">04</span><h3>和周边建立<span>可执行的协同机制</span></h3><p>产业转移、园区共建、税收分成、公共服务互认落实为协议与账目，先在毗邻地区试点，把单向集聚改为双向流动。</p></li>' +
        '<li class="rv" style="--d:370"><span class="no">05</span><h3>在考核里<span>纳入城市质量</span></h3><p>产值和投资之外，把常住人口增长、公共服务设施覆盖率、通勤时间、制度创新复制推广数量纳入年度评估。</p></li>' +
        '</ol>' +
        '</div>' +
        '<aside class="outlook-side rv" style="--d:430">' +
        '<p class="kicker">推进节奏<span class="thin">TIMING</span></p>' +
        '<ul class="rhythm">' +
        '<li><b>近期</b><span>公共服务与人才安居为先，稳定人口预期</span></li>' +
        '<li><b>中期</b><span>制度集成与产业链补链，形成可复制成果</span></li>' +
        '<li><b>长期</b><span>区域协同，把开放优势转化为长三角共享收益</span></li>' +
        '</ul>' +
        '<div class="stair" aria-hidden="true">' +
        '<svg viewBox="0 0 320 98" fill="none">' +
        '<path class="s-arrow" d="M10 72 C 56 72, 74 62, 108 58 S 180 42, 214 36 S 272 20, 302 12" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"/>' +
        '<path d="M291 7.5 L303 12 L294.5 19.5" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<line x1="4" y1="92" x2="316" y2="92" stroke="currentColor" stroke-opacity=".3"/>' +
        '<rect class="s-bar" style="--i:0" x="14" y="64" width="76" height="28" fill="var(--accent)" opacity=".26"/>' +
        '<rect class="s-bar" style="--i:1" x="110" y="46" width="76" height="46" fill="var(--accent)" opacity=".46"/>' +
        '<rect class="s-bar" style="--i:2" x="206" y="24" width="76" height="68" fill="var(--accent)" opacity=".74"/>' +
        '<text class="s-label" x="52" y="83" text-anchor="middle">近期</text>' +
        '<text class="s-label" x="148" y="83" text-anchor="middle">中期</text>' +
        '<text class="s-label" x="244" y="83" text-anchor="middle">长期</text>' +
        '</svg></div>' +
        '<p class="footnote">五项建议不宜同时铺开，次序失当将影响政策效果。政策与数据来源：国务院《临港新片区总体方案》、上海市人民政府《临港新片区管理办法》、浦东新区统计公报、临港新片区管委会公开数据。</p>' +
        '</aside>' +
        '</div>',
      dossier: {
        label: '对策建议 · 参考文献', title: '从单项试点到<em>系统集成</em>', sub: '七、对策建议 · 五项建议与推进节奏',
        html:
          '<h3>一、将人口导入与公共服务作为主线而非配套</h3>' +
          '<p>学校、医院、商业、文化设施的供给进度，应当同住宅用地出让和产业项目投产挂钩，按常住人口配置公共服务并动态调整；针对青年人才，在租赁住房、子女入学与通勤组织方面作出具体安排。产业可以先行，城市功能不宜长期滞后。</p>' +
          '<h3>二、将单项试点整合为集成方案</h3>' +
          '<p>跨境数据、离岸金融、保税新业态这些领域，宜按主题编制改革方案，明确部门分工和时序，以企业感受度作为评估标准，把可复制性写进试点验收指标；成熟做法及时通过地方立法予以固定，避免因人员变动而中断。</p>' +
          '<h3>三、补齐产业链的薄弱环节</h3>' +
          '<p>围绕集成电路设备材料、航空发动机与机载系统，通过首台套支持、应用场景开放与产业链招商提高本地配套率；对本地企业的技术改造和设备更新给出稳定预期，减少重招商、轻培育的落差。</p>' +
          '<h3>四、和周边地区建立可执行的协同机制</h3>' +
          '<p>产业转移、园区共建、税收分成、公共服务互认，均需落实为具体协议与账目，可以先在毗邻地区试点园区共建，再逐步扩大；把要素的单向集聚改成分工基础上的双向流动。</p>' +
          '<h3>五、在考核指标中纳入城市质量</h3>' +
          '<p>产值和投资之外，把常住人口增长、公共服务设施覆盖率、通勤时间、制度创新复制推广数量纳入年度评估，使“产城融合”由规划表述转化为可核查的工作要求。</p>' +
          '<h3>推进节奏</h3>' +
          '<p>五项建议不宜同时铺开。近期以公共服务与人才安居为先，稳定人口预期；中期集中于制度集成与产业链补链，形成若干可复制成果；长期依靠区域协同，将新片区的开放优势转化为长三角的共享收益。次序失当将影响政策效果。</p>'
      }
    },

    /* 12 closing */
    {
      key: 'closing', label: '结语', sec: '12 结语',
      pal: { bg: '#f3f5ef', fg: '#13251c', accent: '#e2451c' }, paint: 'dawn', cls: 'closing left',
      html:
        '<div class="col rv" style="--d:0">' +
        '<p class="kicker">12 / 结语<span class="thin">EPILOGUE</span></p>' +
        '<h2 class="display sm">改革只有<em>进行时</em>，<br>没有<em>完成时</em>。</h2>' +
        '<p class="lead">从划地招商起步，到用规则调整，再把规则写进法规、让园区长成城市——下一阶段的关键，与其说在于新增政策，不如说在于把已试行的制度整合为体系，让产业优势逐步转化为城市优势。</p>' +
        '<blockquote class="big">改革开放，过去于我更像教科书里的内容；<br>而在临港校区看到的滴水湖、洋山港与往来集装箱，<br>正是它最新鲜的实践点。<small>—— 调研手记 · 结语</small></blockquote>' +
        '<p class="credits rv" style="--d:300"><b>第 7 组 · 刘凯旭</b>　上海海事大学 经济管理学院 · 财管 262<br>毛泽东思想概论 · 课堂展示　｜　参考：国务院《临港新片区总体方案》、浦东新区统计公报等</p>' +
        '</div>',
      dossier: {
        label: '结语 · 参考文献', title: '改革只有<em>进行时</em>', sub: '八、结语 · 调研局限 · 参考文献',
        html:
          '<p>从浦东到临港，是同一片土地上开放方式的三次调整：先以划地招商起步，继而转向规则调整，最终将规则纳入法规并使园区发展为城市。空间扩展、制度升级、功能转变，每一步都遗留了上一阶段尚未解决的问题，即空间约束、功能分离、可复制性不足以及人口与城市功能滞后。</p>' +
          '<p>临港新片区设立六年，延续了浦东的经验，亦在特殊经济功能区建设与地方立法授权方面进行了新的尝试。下一阶段的关键，与其说在于新增政策，不如说在于将已试行的制度整合为体系，并使产业优势逐步转化为城市优势。</p>' +
          '<h3>调研局限</h3>' +
          '<p>本文的材料来自公开数据和文献，没有做访谈，对企业和居民的实际感受关注不够，部分判断尚显粗略。后续若选取若干典型企业开展深度访谈，并结合通勤与人口数据，结论可望更为可靠。</p>' +
          '<h3>调研感触</h3>' +
          '<blockquote>此次调研对本人亦有所触动。此前，改革开放于本人更接近历史教科书中的内容；查阅资料后可以发现，它与家庭收入、学费支出以及学校所在的临港新片区均有直接关联。上海海事大学位于临港新片区，其核心正是制度型开放。本人所见的滴水湖、洋山港及往来集装箱运输，此处正是改革开放最新的实践点。理解这一层，再论“改革只有进行时，没有完成时”，便不流于口号。</blockquote>' +
          '<h3>参考文献</h3>' +
          '<ol class="refs-list">' +
          '<li>[1] 国务院. 中国（上海）自由贸易试验区临港新片区总体方案[Z]. 2019.</li>' +
          '<li>[2] 上海市人民政府. 中国（上海）自由贸易试验区临港新片区管理办法[Z]. 2019.</li>' +
          '<li>[3] 中国（上海）自由贸易试验区临港新片区管理委员会. 中国（上海）自由贸易试验区临港新片区发展“十五五”规划[Z]. 2026.</li>' +
          '<li>[4] 上海市浦东新区统计局. 2024年上海市浦东新区国民经济和社会发展统计公报[R]. 2025.</li>' +
          '<li>[5] 上海市统计局. 上海统计年鉴[M]. 北京：中国统计出版社，相关年份.</li>' +
          '<li>[6] 国务院. 关于推进上海加快发展现代服务业和先进制造业建设国际金融中心和国际航运中心的意见[Z]. 2009.</li>' +
          '</ol>'
      }
    }
  ];

  var TOTAL = CH.length;
  var deck = document.getElementById('deck');
  var dlg = document.getElementById('dossier');

  /* ============================================================
     build DOM
     ============================================================ */
  var rail = document.getElementById('rail');
  var frag = document.createDocumentFragment();
  CH.forEach(function (ch, i) {
    var sec = document.createElement('section');
    sec.className = 'scene ' + (ch.cls || '');
    sec.id = 'sc-' + ch.key;
    sec.setAttribute('data-key', ch.key);
    sec.setAttribute('aria-label', pad(i) + ' ' + ch.label);
    sec.innerHTML = '<canvas aria-hidden="true"></canvas><div class="scrim"></div><div class="copy">' + ch.html + '</div>';
    frag.appendChild(sec);

    var rb = document.createElement('button');
    rb.type = 'button';
    rb.setAttribute('aria-label', pad(i) + ' ' + ch.label);
    rb.title = pad(i) + ' · ' + ch.label;
    rb.innerHTML = '<i></i>';
    rb.addEventListener('click', function () { goTo(i); });
    rail.appendChild(rb);
  });
  deck.appendChild(frag);

  var scenes = Array.prototype.slice.call(deck.querySelectorAll('.scene'));
  var railBtns = Array.prototype.slice.call(rail.querySelectorAll('button'));
  var elCur = document.getElementById('curNum');
  var elTotal = document.getElementById('totalNum');
  var elSec = document.getElementById('secName');
  var elBar = document.getElementById('progress');
  var btnAdvance = document.getElementById('advance');
  var btnOpen = document.getElementById('openBtn');
  elTotal.textContent = pad(TOTAL);

  /* ============================================================
     canvas setup
     ============================================================ */
  scenes.forEach(function (sec, i) {
    var ch = CH[i];
    var cv = sec.querySelector('canvas');
    var st = { cv: cv, paint: ch.paint ? ART[ch.paint] : null, pal: ch.pal, opts: ch.opts || null, w: 0, h: 0, d: 1, ctx: null, t0: performance.now(), dirty: true };
    sec._st = st;
    cv.style.background = ch.pal.bg;
    /* 每页自带调色板：离场或尚未登场时，页内文字、遮罩保持本色，不随当前页变色 */
    sec.style.setProperty('--paper', ch.pal.bg);
    sec.style.setProperty('--ink', ch.pal.fg);
    sec.style.setProperty('--accent', ch.pal.accent);
    fit(sec);
  });

  function fit(sec) {
    var st = sec._st, r = sec.getBoundingClientRect();
    var w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    var d = Math.min(window.devicePixelRatio || 1, 2);
    if (w === st.w && h === st.h && d === st.d) return;
    st.w = w; st.h = h; st.d = d;
    st.cv.width = Math.round(w * d); st.cv.height = Math.round(h * d);
    st.ctx = st.cv.getContext('2d');
    st.dirty = true;
    if (reduced) drawStatic(sec);
  }

  function drawAt(sec, t) {
    var st = sec._st;
    if (!st.ctx) return;
    var ctx = st.ctx, pal = st.pal;
    ctx.setTransform(st.d, 0, 0, st.d, 0, 0);
    ctx.clearRect(0, 0, st.w, st.h);
    ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, st.w, st.h);
    if (st.paint) {
      try { st.paint(ctx, st.w, st.h, t, pal, st.opts); } catch (err) { /* keep bg */ }
    }
  }
  function drawStatic(sec) { drawAt(sec, 3.2); sec._st.dirty = false; }

  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function (entries) {
      entries.forEach(function (en) { var sec = en.target; if (sec._st) fit(sec); });
    });
    scenes.forEach(function (sec) { ro.observe(sec); });
  } else {
    window.addEventListener('resize', function () { scenes.forEach(fit); });
  }

  /* ============================================================
     active scene / palette / chrome
     ============================================================ */
  var cur = -1;
  function setActive(i, opts) {
    if (i < 0 || i >= TOTAL || i === cur) return;
    var prev = cur;
    cur = i;
    var ch = CH[i], sec = scenes[i];
    root.style.setProperty('--paper', ch.pal.bg);
    root.style.setProperty('--ink', ch.pal.fg);
    root.style.setProperty('--accent', ch.pal.accent);
    /* 离场页先钉住文字（.leaving），随页面滑出、不回落；稍后再放开，下次进入可重新入场 */
    if (prev >= 0 && scenes[prev] !== sec) {
      var old = scenes[prev];
      old.classList.add('leaving');
      old.classList.remove('is-active');
      clearTimeout(old._lt);
      old._lt = setTimeout(function () { old.classList.remove('leaving'); }, 1500);
    }
    if (sec.classList.contains('leaving')) {
      clearTimeout(sec._lt);
      sec.classList.remove('leaving');
      void sec.offsetWidth; /* 先回到未揭示态，再加 is-active 才能触发过渡 */
    }
    sec.classList.add('is-active');
    /* 从平滑滚动 / 翻页动画进入时保留已开始的插画时间轴，避免画面从 0 重播闪一下 */
    if (!(opts && (opts.fromScroll || opts.keepT))) sec._st.t0 = performance.now();
    sec._st.dirty = true;
    elCur.textContent = pad(i);
    elSec.textContent = ch.sec;
    elBar.style.width = (TOTAL > 1 ? (i / (TOTAL - 1)) * 100 : 100) + '%';
    railBtns.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    btnAdvance.disabled = i === TOTAL - 1;
    var lbl = document.getElementById('advLabel');
    if (lbl) lbl.textContent = i === TOTAL - 1 ? 'END' : 'NEXT';
    if (reduced) drawStatic(sec);
    if (!(opts && opts.fromScroll)) {
      try { history.replaceState(null, '', '#' + ch.key); } catch (e) { /* file:// in some browsers */ }
    }
  }

  /* ---------- navigation：自绘翻页动画 ----------
     一次翻页 = 滚动位置按缓入缓出曲线逐帧逼近目标（单页约 0.79s，跨多页封顶 1.18s）；
     行程约 42% 时新页“登场”：调色板与顶栏切换、文字开始入场，而它的插画从起跑起就在画面里连续生长。 */
  var lockUntil = 0, acc = 0;
  var move = null;
  function easeInOutCubic(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function stopMove() {
    if (!move) return;
    cancelAnimationFrame(move.raf);
    move = null;
    root.classList.remove('is-moving');
  }
  function goTo(i, instant) {
    i = Math.max(0, Math.min(TOTAL - 1, i));
    if (move && move.i === i) return;
    if (i === cur && !move) return;
    var from = window.pageYOffset || root.scrollTop || 0;
    var to = scenes[i].offsetTop;
    var dist = Math.abs(to - from);
    stopMove();
    acc = 0;
    if (reduced || instant || dist < 2) {
      lockUntil = 0;
      setActive(i);
      window.scrollTo(0, to);
      return;
    }
    var pages = dist / Math.max(1, window.innerHeight);
    var dur = Math.round(Math.min(1180, 640 + 150 * Math.min(pages, 1) + 55 * Math.max(0, pages - 1)));
    var t0 = performance.now();
    var tgt = scenes[i];
    /* 起跑就把目标页插画重置到 0：滑入途中它连续生长，而不是先亮出完成态再重播 */
    tgt._st.t0 = t0; tgt._st.dirty = true;
    var m = { i: i, to: to, t0: t0, dur: dur, crossed: false, raf: 0 };
    move = m;
    lockUntil = t0 + dur * 0.84 + 70;
    root.classList.add('is-moving');
    var step = function (now) {
      if (move !== m) return;
      var k = Math.min(1, Math.max(0, (now - t0) / dur));
      window.scrollTo(0, from + (to - from) * easeInOutCubic(k));
      if (!m.crossed) {
        if (k >= 0.42) {
          m.crossed = true;
          setActive(i, { keepT: true });
        } else if (tgt._st.paint && i !== cur) {
          drawAt(tgt, (now - t0) / 1000);
        }
      }
      if (k < 1) { m.raf = requestAnimationFrame(step); }
      else {
        window.scrollTo(0, to);
        move = null;
        root.classList.remove('is-moving');
      }
    };
    m.raf = requestAnimationFrame(step);
  }
  function go(dir) {
    var now = performance.now();
    if (now < lockUntil) return;
    goTo(cur + dir);
  }

  window.addEventListener('wheel', function (e) {
    if (dlg.open) return;
    if (e.ctrlKey) return;
    if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    if (e.deltaMode === 1) e.deltaY *= 32; else if (e.deltaMode === 2) e.deltaY *= 300;
    e.preventDefault();
    var now = performance.now();
    if (now < lockUntil) { acc = 0; return; }
    if (acc !== 0 && Math.sign(e.deltaY) !== Math.sign(acc)) acc = e.deltaY * 0.5; else acc += e.deltaY;
    if (Math.abs(acc) > 42) { var dir = acc > 0 ? 1 : -1; acc = 0; go(dir); }
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (dlg.open) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tgt = e.target;
    if (tgt && tgt.closest && tgt.closest('button') && (e.key === ' ' || e.key === 'Enter')) return;
    switch (e.key) {
      case 'ArrowDown': case 'ArrowRight': case 'PageDown': case ' ': case 'Spacebar':
        e.preventDefault(); go(1); break;
      case 'ArrowUp': case 'ArrowLeft': case 'PageUp':
        e.preventDefault(); go(-1); break;
      case 'Home': e.preventDefault(); if (performance.now() >= lockUntil) goTo(0); break;
      case 'End': e.preventDefault(); if (performance.now() >= lockUntil) goTo(TOTAL - 1); break;
      case 'Enter': e.preventDefault(); openDossier(); break;
    }
  });

  btnAdvance.addEventListener('click', function () { if (performance.now() >= lockUntil) goTo(cur + 1); });

  /* ---------- observers: keep active in sync with scroll ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var best = null;
      entries.forEach(function (en) { if (en.isIntersecting && (!best || en.intersectionRatio > best.intersectionRatio)) best = en; });
      if (best) {
        var idx = scenes.indexOf(best.target);
        if (idx !== cur) {
          var now = performance.now();
          if (now < lockUntil) return; // programmatic navigation already handled
          setActive(idx, { fromScroll: true });
        }
      }
    }, { threshold: [0.2, 0.45, 0.7] });
    scenes.forEach(function (s) { io.observe(s); });
  }

  /* ============================================================
     dossier dialog
     ============================================================ */
  var elDNum = document.getElementById('d-num');
  var elDLabel = document.getElementById('d-label');
  var elDBody = document.getElementById('d-body');
  var elDNext = document.getElementById('d-next');
  var elDNextT = document.getElementById('d-next-t');
  var elDFoot = document.getElementById('d-foot');
  var elDClose = document.getElementById('d-close');

  function openDossier() {
    var ch = CH[cur];
    if (!ch || !ch.dossier) return;
    var d = ch.dossier;
    elDNum.textContent = pad(cur);
    elDLabel.textContent = d.label;
    elDBody.innerHTML = '<h2>' + d.title + '</h2><p class="subtitle">' + d.sub + '</p>' + d.html;
    elDBody.scrollTop = 0;
    elDFoot.textContent = 'DOSSIER ' + pad(cur) + ' / ' + pad(TOTAL - 1);
    var last = cur === TOTAL - 1;
    elDNextT.textContent = last ? '回到封面' : '下一节 · ' + CH[cur + 1].label;
    elDNext.disabled = false;
    dlg.style.setProperty('--paper', ch.pal.bg);
    dlg.style.setProperty('--ink', ch.pal.fg);
    dlg.style.setProperty('--accent', ch.pal.accent);
    dlg.style.setProperty('--sheetpaper', ch.pal.bg);
    if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); }
    else { dlg.setAttribute('open', ''); }
    btnOpen.setAttribute('aria-expanded', 'true');
  }
  function closeDossier() {
    if (typeof dlg.close === 'function' && dlg.open) dlg.close();
    else { dlg.removeAttribute('open'); dlg.dispatchEvent(new Event('close')); }
  }
  btnOpen.setAttribute('aria-expanded', 'false');
  btnOpen.addEventListener('click', openDossier);
  elDClose.addEventListener('click', closeDossier);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDossier(); });
  dlg.addEventListener('close', function () {
    btnOpen.setAttribute('aria-expanded', 'false');
    btnOpen.focus({ preventScroll: true });
  });
  elDNext.addEventListener('click', function () {
    var next = cur === TOTAL - 1 ? 0 : cur + 1;
    closeDossier();
    goTo(next);
  });

  /* ============================================================
     render loop
     ============================================================ */
  function frame(now) {
    if (!document.hidden && cur >= 0) {
      var sec = scenes[cur], st = sec._st;
      if (st.paint && !reduced) drawAt(sec, (now - st.t0) / 1000);
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);

  reducedMQ.addEventListener && reducedMQ.addEventListener('change', function () {
    reduced = reducedMQ.matches;
    scenes.forEach(function (s) { s._st.dirty = true; if (reduced) drawStatic(s); });
  });

  /* ============================================================
     init
     ============================================================ */
  function fromHash() {
    var h = (location.hash || '').replace('#', '');
    for (var i = 0; i < TOTAL; i++) if (CH[i].key === h) return i;
    return 0;
  }
  function init() {
    var start = fromHash();
    if (qs.only) {
      var oi = -1;
      for (var k = 0; k < TOTAL; k++) if (CH[k].key === qs.only) oi = k;
      if (oi >= 0) {
        scenes.forEach(function (s, j) { if (j !== oi) s.style.display = 'none'; });
        setActive(0, { fromScroll: true });
        setActive(oi, { fromScroll: true });
        window.scrollTo(0, 0);
        if (reduced) drawStatic(scenes[oi]);
        if (qs.open) setTimeout(openDossier, 80);
        return;
      }
    }
    setActive(0, { fromScroll: true });
    if (start !== 0) {
      setActive(start, { fromScroll: true });
      window.scrollTo(0, scenes[start].offsetTop);
    }
    // ensure layout settled after fonts
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { scenes.forEach(fit); });
    }
    window.addEventListener('hashchange', function () {
      var i = fromHash();
      if (i !== cur) { setActive(i, { fromScroll: true }); window.scrollTo(0, scenes[i].offsetTop); }
    });
    if (qs.open) { setTimeout(openDossier, 80); }
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(function () { scenes.forEach(function (s) { if (s !== scenes[cur] && !reduced) drawAt(s, 3.2); }); });
    }
  }
  init();

  // expose for debugging
  window.__deck = { goTo: goTo, CH: CH };
})();
