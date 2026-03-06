/**
 * 多方招投标监测
 * - 按日期倒序
 * - 支持搜索
 * - 按中国政府采购品目分类筛选
 * - 优先展示 AI/知识服务 相关
 */

(function () {
  'use strict';

  // 政府采购品目分类（参考财库〔2022〕31号）
  const CATEGORY_LABELS = {
    ai: 'AI/知识服务',
    C16: 'C16 信息技术服务',
    C23: 'C23 商务服务',
    C02: 'C02 教育服务',
    C03: 'C03 医疗卫生服务',
    C99: 'C99 其他服务',
    A02: 'A02 设备',
    A08: 'A08 无形资产',
    B01: 'B01 房屋施工',
    B99: 'B99 其他建筑工程',
  };

  const PLATFORM_LABELS = {
    ccgp: '中国政府采购网',
    local: '各省公共资源交易中心',
    enterprise: '企业招标平台',
  };

  // 模拟数据：多方平台、多品目、含 AI/知识服务，按日期倒序
  const MOCK_BIDDINGS = [
    {
      id: '1',
      title: '智慧政务人工智能辅助决策系统采购项目',
      description: '建设AI辅助决策系统，包含知识图谱、自然语言处理及智能推荐服务。',
      purchaser: '某省政务服务数据管理局',
      publishDate: '2025-03-03',
      category: 'C16',
      categoryCode: 'C16000000',
      platform: 'ccgp',
      isAI: true,
      budget: '约 800 万元',
    },
    {
      id: '2',
      title: '企业知识库与智能问答平台建设',
      description: '采购知识库管理、智能问答及文档检索服务，支持多模态检索。',
      purchaser: '某市国资委',
      publishDate: '2025-03-02',
      category: 'C23',
      categoryCode: 'C23000000',
      platform: 'local',
      isAI: true,
      budget: '约 350 万元',
    },
    {
      id: '3',
      title: '云计算与大数据平台运维服务',
      description: '政务云资源运维、大数据平台运维及安全服务。',
      purchaser: '某区大数据中心',
      publishDate: '2025-03-02',
      category: 'C16',
      categoryCode: 'C16000000',
      platform: 'ccgp',
      isAI: false,
      budget: '约 220 万元/年',
    },
    {
      id: '4',
      title: '人工智能训练与推理服务器采购',
      description: '采购AI服务器、GPU设备用于模型训练与推理。',
      purchaser: '某大学人工智能研究院',
      publishDate: '2025-03-01',
      category: 'A02',
      categoryCode: 'A02000000',
      platform: 'ccgp',
      isAI: true,
      budget: '约 500 万元',
    },
    {
      id: '5',
      title: '办公用房装修改造工程',
      description: '办公楼室内装修改造、强弱电及消防改造。',
      purchaser: '某事业单位',
      publishDate: '2025-02-28',
      category: 'B01',
      categoryCode: 'B01000000',
      platform: 'local',
      isAI: false,
      budget: '约 180 万元',
    },
    {
      id: '6',
      title: '智能客服与知识中台服务采购',
      description: '建设智能客服系统、知识中台及多轮对话能力。',
      purchaser: '某省人社厅',
      publishDate: '2025-02-27',
      category: 'C16',
      categoryCode: 'C16000000',
      platform: 'ccgp',
      isAI: true,
      budget: '约 600 万元',
    },
    {
      id: '7',
      title: '软件与信息系统开发服务（信息化二期）',
      description: '业务系统开发、数据治理及接口对接。',
      purchaser: '某市财政局',
      publishDate: '2025-02-26',
      category: 'C16',
      categoryCode: 'C16000000',
      platform: 'local',
      isAI: false,
      budget: '约 420 万元',
    },
    {
      id: '8',
      title: '专利与知识产权数据服务',
      description: '采购知识产权数据库、检索分析及知识服务。',
      purchaser: '某高新区管委会',
      publishDate: '2025-02-25',
      category: 'C23',
      categoryCode: 'C23000000',
      platform: 'enterprise',
      isAI: true,
      budget: '约 150 万元/年',
    },
    {
      id: '9',
      title: '教学设备与多媒体系统采购',
      description: '教室多媒体、录播及教学设备。',
      purchaser: '某职业技术学院',
      publishDate: '2025-02-24',
      category: 'A02',
      categoryCode: 'A02000000',
      platform: 'ccgp',
      isAI: false,
      budget: '约 90 万元',
    },
    {
      id: '10',
      title: '大模型应用与智能写作平台',
      description: '采购大语言模型应用服务、智能写作与内容生成平台。',
      purchaser: '某省级党媒',
      publishDate: '2025-02-23',
      category: 'C16',
      categoryCode: 'C16000000',
      platform: 'ccgp',
      isAI: true,
      budget: '约 280 万元',
    },
    {
      id: '11',
      title: '医疗卫生信息系统升级',
      description: '医院信息系统、电子病历及数据对接。',
      purchaser: '某市人民医院',
      publishDate: '2025-02-22',
      category: 'C03',
      categoryCode: 'C03000000',
      platform: 'local',
      isAI: false,
      budget: '约 310 万元',
    },
    {
      id: '12',
      title: '数字化档案馆与知识管理平台',
      description: '档案数字化、知识管理及智能检索服务。',
      purchaser: '某省档案馆',
      publishDate: '2025-02-21',
      category: 'C16',
      categoryCode: 'C16000000',
      platform: 'ccgp',
      isAI: true,
      budget: '约 460 万元',
    },
  ];

  let allItems = [...MOCK_BIDDINGS];

  const el = {
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    categorySelect: document.getElementById('category-select'),
    platformSelect: document.getElementById('platform-select'),
    sortDate: document.getElementById('sort-date'),
    resetFilters: document.getElementById('reset-filters'),
    biddingList: document.getElementById('bidding-list'),
    emptyState: document.getElementById('empty-state'),
    statTotal: document.getElementById('stat-total'),
    statAI: document.getElementById('stat-ai'),
    searchWrap: document.querySelector('.search-wrap'),
  };

  function normalizeKeyword(s) {
    return (s || '').toLowerCase().trim();
  }

  function matchSearch(item, q) {
    if (!q) return true;
    const nq = normalizeKeyword(q);
    const title = normalizeKeyword(item.title);
    const desc = normalizeKeyword(item.description);
    const purchaser = normalizeKeyword(item.purchaser);
    const categoryLabel = normalizeKeyword(CATEGORY_LABELS[item.category] || '');
    return title.includes(nq) || desc.includes(nq) || purchaser.includes(nq) || categoryLabel.includes(nq);
  }

  function filterByCategory(item, categoryValue) {
    if (!categoryValue) return true;
    if (categoryValue === 'ai') return item.isAI === true;
    return item.category === categoryValue;
  }

  function filterByPlatform(item, platformValue) {
    if (!platformValue) return true;
    return item.platform === platformValue;
  }

  function sortByDateDesc(a, b) {
    return (b.publishDate || '').localeCompare(a.publishDate || '');
  }

  function sortWithAIPriority(a, b) {
    if (a.isAI && !b.isAI) return -1;
    if (!a.isAI && b.isAI) return 1;
    return sortByDateDesc(a, b);
  }

  function getFilteredAndSorted() {
    const q = (el.searchInput && el.searchInput.value) ? el.searchInput.value.trim() : '';
    const category = el.categorySelect ? el.categorySelect.value : '';
    const platform = el.platformSelect ? el.platformSelect.value : '';

    let list = allItems.filter(function (item) {
      return matchSearch(item, q) && filterByCategory(item, category) && filterByPlatform(item, platform);
    });

    list.sort(sortWithAIPriority);
    return list;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = dateStr.replace(/-/g, '/');
    try {
      const dt = new Date(d);
      if (isNaN(dt.getTime())) return dateStr;
      return dt.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
    } catch (_) {
      return dateStr;
    }
  }

  function renderListItem(item) {
    const categoryLabel = CATEGORY_LABELS[item.category] || item.category || '其他';
    const platformLabel = PLATFORM_LABELS[item.platform] || item.platform || '';

    const li = document.createElement('li');
    li.className = 'bidding-card' + (item.isAI ? ' ai-priority' : '');
    li.innerHTML =
      '<div class="card-meta">' +
      '<span class="card-tag platform">' + escapeHtml(platformLabel) + '</span>' +
      '<span class="card-tag category">' + escapeHtml(categoryLabel) + '</span>' +
      (item.isAI ? '<span class="card-tag ai">AI/知识服务</span>' : '') +
      '</div>' +
      '<h2 class="card-title"><a href="#" data-id="' + escapeHtml(item.id) + '">' + escapeHtml(item.title) + '</a></h2>' +
      (item.description ? '<p class="card-desc">' + escapeHtml(item.description) + '</p>' : '') +
      '<div class="card-footer">' +
      '<span>采购人：' + escapeHtml(item.purchaser) + '</span>' +
      '<span>发布日期：' + formatDate(item.publishDate) + '</span>' +
      (item.budget ? '<span>预算：' + escapeHtml(item.budget) + '</span>' : '') +
      '</div>';
    return li;
  }

  function escapeHtml(s) {
    if (s == null) return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function render() {
    const list = getFilteredAndSorted();
    const aiCount = list.filter(function (i) { return i.isAI; }).length;

    if (el.statTotal) el.statTotal.innerHTML = '共 <strong>' + list.length + '</strong> 条';
    if (el.statAI) el.statAI.innerHTML = 'AI/知识服务 <strong>' + aiCount + '</strong> 条';

    if (el.biddingList) {
      el.biddingList.innerHTML = '';
      list.forEach(function (item) {
        el.biddingList.appendChild(renderListItem(item));
      });
    }

    if (el.emptyState) {
      el.emptyState.classList.toggle('hidden', list.length > 0);
    }
  }

  function toggleSearchClear() {
    if (el.searchWrap && el.searchInput) {
      el.searchWrap.classList.toggle('has-text', el.searchInput.value.trim().length > 0);
    }
  }

  function resetAll() {
    if (el.searchInput) el.searchInput.value = '';
    if (el.categorySelect) el.categorySelect.value = '';
    if (el.platformSelect) el.platformSelect.value = '';
    toggleSearchClear();
    render();
  }

  function bindEvents() {
    if (el.searchInput) {
      el.searchInput.addEventListener('input', function () {
        toggleSearchClear();
        render();
      });
      el.searchInput.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          el.searchInput.value = '';
          toggleSearchClear();
          render();
        }
      });
    }
    if (el.searchClear) {
      el.searchClear.addEventListener('click', function () {
        if (el.searchInput) el.searchInput.value = '';
        toggleSearchClear();
        render();
        el.searchInput.focus();
      });
    }
    if (el.categorySelect) el.categorySelect.addEventListener('change', render);
    if (el.platformSelect) el.platformSelect.addEventListener('change', render);
    if (el.resetFilters) el.resetFilters.addEventListener('click', resetAll);
    if (el.biddingList) {
      el.biddingList.addEventListener('click', function (e) {
        const a = e.target.closest('a[data-id]');
        if (a) {
          e.preventDefault();
          // 可扩展：打开详情或外链
          console.log('点击招标:', a.getAttribute('data-id'));
        }
      });
    }
  }

  toggleSearchClear();
  bindEvents();
  render();
})();
