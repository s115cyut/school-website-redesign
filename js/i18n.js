/* ==========================================================================
   朝陽科技大學秘書處 — 繁體中文 / English 即時語言切換模組
   採用朝陽科技大學秘書處英文官網正式譯名，支援跨頁記憶（localStorage）與網址參數 ?lang=en
   ========================================================================== */

(() => {
  const STORAGE_KEY = 'cyut-secretariat-lang';

  // Exact Zh-TW -> EN mapping (using official CYUT Secretariat English terminology)
  const TEXT_MAP = {
    // Site identity & nav
    '跳至主要內容': 'Skip to main content',
    '朝陽科技大學 秘書處': 'Office of Secretariat, CYUT',
    '朝陽科技大學': 'Chaoyang University of Technology',
    '秘書處': 'Office of Secretariat',
    '秘書處導覽選單': 'Navigation Menu',
    '首頁': 'Home',
    '回首頁': 'Home',
    '回朝陽首頁': 'CYUT Main Site',
    '聯絡我們': 'Contact Us',
    '前往原網站': 'Original Website',
    '快速連結': 'Quick Links',
    '顯示與語系設定': 'Display & Language Settings',
    '搜尋': 'Search',
    '關鍵字': 'Keywords',
    '秘書處站內搜尋': 'Search Office of Secretariat',
    '返回頁面頂部': 'Back to top',

    // Top-level & sub-level navigation (official CYUT EN names)
    '秘書長': 'Secretary General',
    '秘書長簡介': 'Profile',
    '學經歷與學術專長': 'Education, Experience & Expertise',
    '研究成果及著作': 'Research & Publications',
    '組織編制': 'Organizational Structure',
    '組織編制總覽': 'Overview',
    '行政庶務組': 'Administration Affairs Section',
    '文書議事組': 'Documentation and Meeting Affairs Section',
    '公共事務組': 'Public Affairs Section',
    '稽核組': 'Auditing Section',
    '性別平等教育委員會': 'Gender Equity Education Committee',
    '全校法規': 'CYUT Regulations',
    '全校法規總覽': 'Regulations Overview',
    '委員會總覽': 'Committee Overview',
    '法規': 'Regulations',
    '性別平等教育委員會委員': 'Committee Members',
    '性別平等教育實施計畫': 'Implementation Plans',
    '最新消息': 'News',
    '下載專區': 'Downloads',
    '資料下載': 'Downloads',
    '資料下載總覽': 'All Downloads',
    '文書格式': 'Document Formats',
    '印信管理相關表單': 'Seal Management Forms',
    '檔案管理相關表單': 'Archive Management Forms',
    '會議提案相關表單': 'Meeting Proposal Forms',
    '電子看板播放申請表': 'Digital Signage Request Form',
    '相關連結': 'Related Links',
    '相關連結總覽': 'All Links',
    '公文相關': 'Official Document Resources',

    // Homepage sections & labels
    '會議資訊': 'Conferences & Meetings',
    '全部會議資訊': 'All Meetings',
    '會議日程表': 'Meeting Schedules',
    '性平會最新消息': 'Gender Equity Announcements',
    '更多（共 7 則）': 'View all (7)',
    '更多...': 'More...',
    '焦點新聞 NEWS': 'CYUT Featured News',
    '影音專區': 'Video Archive',
    '熱門連結': 'Featured Links',
    '左右滑動卡片循環瀏覽，或切換全部顯示。': 'Swipe cards to browse, or expand to show all.',
    '全部顯示': 'Show All',
    '收合堆疊': 'Collapse Deck',
    '上一張熱門連結': 'Previous featured link',
    '下一張熱門連結': 'Next featured link',
    '常用表單下載': 'Common Forms',
    '全校法規查詢': 'CYUT Regulations Portal',
    '全校法規查詢入口': 'CYUT Regulations Portal',
    '檢視原圖': 'View Full Image',
    '橫幅原圖檢視': 'Full-Size Banner View',
    '本處業務': 'Secretariat',
    '專區與下載': 'Resources',
    '站內搜尋': 'Site Search',
    '語系切換': 'Language',
    '另開新視窗觀看': 'Watch on YouTube',
    '朝陽首頁': 'CYUT Home',
    '朝陽官方FB': 'CYUT Official Facebook',
    '朝陽校友會': 'CYUT Alumni Association',
    '校友專區': 'Alumni Portal',
    '校友FB': 'Alumni Facebook',
    '教育部': 'Ministry of Education',
    '法令規章': 'MOE Laws & Regulations',
    '朝陽科技大學官網': 'CYUT Official Website',
    '校內其他網站': 'CYUT Site',
    '校內其他單位網站': 'CYUT Unit Site',
    '校內系統': 'CYUT Portal',
    '站外連結': 'External Link',
    '站內頁面': 'Internal Page',
    '站內全文': 'Full Schedule',
    '日程表全文': 'Full Schedule',
    '訪客': 'Visitors',
    '本校教職員': 'Faculty & Staff',
    '全國法規資料庫': 'Laws & Regulations Database of the R.O.C.',
    '國家發展委員會檔案管理局－文檔法規': 'National Archives Administration — Regulations',
    '台中市政府': 'Taichung City Government',
    '台中市新聞局': 'Information Bureau of Taichung City',
    '台中市政府教育局': 'Education Bureau of Taichung City',
    '紀念品申請系統': 'Souvenir Request System',
    '文書處理手冊': 'Document Processing Manual',
    '公文程式條例': 'Statute for Official Document Formats',
    '公文書橫式書寫數字使用原則': 'Principles for Horizontal Numbering in Official Documents',
    '教育部重編國語辭典修訂本': 'Revised Mandarin Chinese Dictionary (MOE)',
    '公文相關參考資源': 'Official Document References',
    '相關連結清單': 'Related Links Directory',

    // Secretary General & Staff labels
    '助理副校長兼秘書長': 'Assistant Vice President & Secretary General',
    '廖經芳 博士': 'Dr. Ching-Fang Liaw',
    '行政大樓 三樓 A-306.1室': 'Room A-306.1, 3F, Administration Building',
    '辦公室': 'Office',
    '電話': 'Phone',
    '傳真': 'Fax',
    '電子郵件': 'Email',
    '秘書': 'Secretary',
    '分機': 'Ext.',
    '秘書長室聯絡窗口': 'Secretary General Office Contact',
    '學經歷與研究成果': 'Profile, Biography & Publications',
    '本處各組室與委員會': 'Divisions & Committees',
    '主任': 'Director',
    '高級專員': 'Senior Specialist',
    '資深專員': 'Senior Officer',
    '專員': 'Specialist',
    '助理專員': 'Assistant Specialist',
    '前往性別平等教育委員會專區': 'Go to Gender Equity Education Committee',

    // Meetings, News, Downloads & Inner UI
    '會議與表單': 'Meetings & Forms',
    '法規與會議': 'Regulations & Meetings',
    '委員會專區項目': 'Committee Sections',
    '本校法規': 'CYUT Regulations',
    '教育法規': 'National Education Laws',
    '性平會法規': 'Gender Equity Laws',
    '性平會表單下載': 'Gender Equity Forms',
    '性平會下載專區': 'Gender Equity Downloads',
    '性別平等教育工作計畫及經費預算': 'Annual Work Plans & Budgets',
    '表單與格式分類': 'Form Categories',
    '對外發文請逕至公文系統創稿': 'For external official correspondence, please draft directly in the e-Document System.',
    '相關附件': 'Attachments',
    '開啟 / 下載': 'Open / Download',
    '下載檔案': 'Download File',
    '原站頁面': 'Original Source',
    '上一頁': 'Previous',
    '下一頁': 'Next',
    '返回秘書長專頁': 'Back to Secretary General',
    '返回會議資訊列表': 'Back to Meetings',
    '返回性平會最新消息': 'Back to Announcements',
    '返回性平會最新消息（第 2 頁）': 'Back to Announcements (Page 2)',
    '返回性平會下載專區': 'Back to Gender Equity Downloads',
    '返回文書格式列表': 'Back to Document Formats',
    '返回印信管理相關表單': 'Back to Seal Management Forms',
    '返回檔案管理相關表單': 'Back to Archive Management Forms',
    '返回會議提案相關表單': 'Back to Meeting Proposal Forms',
    '返回相關連結': 'Back to Related Links',
    '前往會議提案相關表單': 'Go to Meeting Proposal Forms',
    '法規提案與性別平等教育法規': 'Regulation Proposals & Gender Equity Laws',
    '法規小組會議提案表與法規格式': 'Regulation Committee Proposal Forms & Templates',
    '← 左右滑動檢視完整表格 →': '← Swipe horizontally to view full table →',

    // Banner captions & Videos
    '本校連續6年進榜世界大學影響力排名': 'CYUT Ranked in THE Impact Rankings for 6 Consecutive Years',
    '本校榮登QS世界大學排名  私立科大唯一進榜第一': 'CYUT Enters QS World University Rankings\nTop Private University of Technology in Taiwan',
    '本校榮登QS世界大學排名\n私立科大唯一進榜第一': 'CYUT Enters QS World University Rankings\nTop Private University of Technology in Taiwan',
    '校景001': 'CYUT Campus View 01',
    '朝陽校景-1': 'CYUT Campus View 02',
    '05': 'CYUT Campus View 03',
    '朝陽科技大學校園景觀': 'CYUT Campus Landscape',
    '朝陽科技大學行政大樓與校園風光': 'CYUT Administration Building & Campus View',
    '朝陽科技大學綠意校園一隅': 'CYUT Green Campus Vista',
    '檢視': 'Inspect',
    '收起': 'Collapse',
    '關閉': 'Close',
    '開啟原圖': 'Open Original',
    '朝陽科技大學30周年校慶紀念影片': 'CYUT 30th Anniversary Commemorative Video',
    'HAPPY NEW YEAR 朝陽永續~朝陽科技大學2024賀歲動畫': 'HAPPY NEW YEAR Sustainable CYUT — 2024 New Year Animation',

    // Key Announcement & Form Titles
    '115學年度第1學期法規小組會議召開日程表': 'Academic Year 115 (Fall) Regulation Committee Meeting Schedule',
    '115學年度第1學期行政暨學術主管聯席會議、校務會議、校務工作研（檢）討會召開日程表': 'Academic Year 115 (Fall) Administrative, Academic Affairs & University Council Meeting Schedule',
    '教育部性別平等教育委員會受理學生提案作法': 'MOE Gender Equity Education Committee Student Proposal Procedures',
    '會議紀錄': 'Meeting Minutes',
    '教育部性別平等教育委員會受理學生提案機制': 'MOE Gender Equity Education Committee Student Proposal Mechanism',
    '校園性別事件防治實務手冊-身體活動指導篇': 'Campus Gender Incident Prevention Handbook — Physical Activity Guidance',
    '學校校長及教職員工違反與性或性別有關之專業倫理防治指引': 'Guidelines on Preventing Professional Ethics Violations Related to Sex or Gender',
    '大專校院校園跟蹤騷擾事件處理指引': 'University Campus Stalking & Harassment Incident Handling Guidelines',
    '性騷擾防治措施申訴及裁處流程指引': 'Sexual Harassment Prevention, Complaint & Adjudication Guidelines',
    '朝陽科技大學113學年度性別平等教育工作計畫及經費預算': 'CYUT AY 113 Gender Equity Education Work Plan & Budget',
    '朝陽科技大學112學年度性別平等教育工作計畫及經費預算': 'CYUT AY 112 Gender Equity Education Work Plan & Budget',
    '朝陽科技大學事件申復申請書': 'CYUT Gender Incident Appeal Application Form',
    '朝陽科技大學校園性別事件檢舉申訴書': 'CYUT Campus Gender Incident Complaint Form',
    '朝陽科技大學疑似校園性別事件告知單': 'CYUT Suspected Campus Gender Incident Notice',
    '朝陽科技大學事件撤回申請書': 'CYUT Incident Withdrawal Application Form',
    '朝陽科技大學校園性別事件申請調查或申復委任書': 'CYUT Investigation or Appeal Power of Attorney',
    '朝陽科大性平教育實施要點': 'CYUT Gender Equity Education Implementation Guidelines',
    '朝陽科大性別平等教育委員會設置要點': 'CYUT Gender Equity Education Committee Charter',
    '朝陽科大校園性侵害性騷擾或性霸凌防治規定': 'CYUT Campus Sexual Assault, Harassment & Bullying Prevention Regulations',
    '朝陽科大校園性別平等教育委員會設置要點英文版': 'CYUT Gender Equity Education Committee Charter (English Version)',
    '朝陽科大校園性別事件防治規定英文版': 'CYUT Campus Gender Incident Prevention Regulations (English Version)',
    '性別平等教育法': 'Gender Equity Education Act',
    '性別平等教育法施行細則': 'Enforcement Rules for the Gender Equity Education Act',
    '校園性別事件防治準則': 'Regulations on the Prevention of Gender Incidents on Campus',
    '性騷擾防治法': 'Sexual Harassment Prevention Act',
    '性騷擾防治法施行細則': 'Enforcement Rules of the Sexual Harassment Prevention Act',
    '性騷擾防治準則': 'Regulations for Establishing Measures of Prevention of Sexual Harassment',
    '廖經芳助理副校長兼秘書長-學經歷與學術專長': 'Dr. Ching-Fang Liaw — Education, Experience & Expertise',
    '廖經芳助理副校長兼秘書長-研究成果及著作': 'Dr. Ching-Fang Liaw — Research & Publications',
    '學歷': 'Education',
    '經歷': 'Experience',
    '學術專長': 'Academic Expertise',
    '各單位蓋用印信申請單': 'Departmental Official Seal Application Form',
    '學生教務文件影本用印申請單': 'Student Academic Document Copy Seal Application Form',
    '單位戳章換（補）發申請表': 'Department Stamp Replacement / Reissue Application Form',
    '調案單': 'Archive Retrieval Request Form',
    '檔案分類表增修申請單': 'Archive Classification Revision Request Form',
    '行政或校務會議提案表': 'Administrative / University Council Proposal Form',
    '法規小組會議提案表': 'Regulation Committee Meeting Proposal Form',
    '法規格式': 'University Regulation Template',
    '法規修正對照表格式': 'Regulation Amendment Comparison Table Template',
    '簽': 'Official Memo (Qian)',
    '便簽': 'Brief Memo (Bian-Qian)',
    '簽稿會核單': 'Document Co-Review Slip',
    '書函稿－校內': 'Internal Official Letter Draft',
    '開會通知單－校內': 'Internal Meeting Notice',
    '通知': 'Notice',
    '通告': 'Circular Announcement',
    '聘書': 'Certificate of Appointment',
    '聘函': 'Letter of Appointment',
    '獎狀': 'Certificate of Merit',
    '感謝狀': 'Certificate of Appreciation',
    '證明書（敘述式）': 'Certificate (Narrative Format)',
    '證明書（條列式）': 'Certificate (Itemized Format)',

    // Motion & Interactive Components Showcase (motion.html)
    '動態效果': 'Motion & Interactions',
    '網站元件': 'Site Components',
    '全部': 'All',
    '彈簧動效': 'Spring Motion',
    '捲動與載入': 'Scroll & Loading',
    '選單與列表': 'Menus & Lists',
    '橫幅輪播': 'Banner Carousel',
    '滑動分頁': 'Sliding Tabs',
    '導覽列底線': 'Navbar Underline',
    '側欄選單': 'Sidebar Menu',
    '卡片堆疊': 'Swipe Deck',
    '捲動縮小頁首': 'Shrinking Header',
    '閱讀進度按鈕': 'Reading Progress Ring',
    '載入進度條': 'Loading Progress Bar',
    '捲動淡入': 'Scroll Reveal',
    '清單滑過高亮': 'List Hover Highlight',
    '即時搜尋彈窗': 'Live Search Modal',
    '懸停選單與抽屜': 'Hover Menu & Drawer',
    '表單': 'Forms',
    '總覽': 'Overview',
    '公告': 'News',
    '載入': 'Load',
    '閱讀進度': 'Reading Progress',
    '法規小組會議召開日程表': 'Regulation Committee Meeting Schedule',
    '文書格式常用表單下載': 'Common Document Format Forms',
    '印信管理申請相關表單': 'Seal Management Application Forms',
    '選單': 'Menu',
    '導覽選單': 'Menu'
  };

  // Compact English labels strictly for the sticky top navbar so the brand logo is never squeezed
  const NAV_SHORT_EN = {
    '秘書長': 'Secretary',
    '組織編制': 'Organization',
    '全校法規': 'Regulations',
    '性別平等教育委員會': 'Gender Equity',
    '資料下載': 'Downloads',
    '相關連結': 'Links'
  };

  // Dynamic pattern translations (counts, pagination, accordion titles, ext info)
  function translateDynamic(str) {
    const trimmed = str.trim();
    if (!trimmed) return null;
    if (TEXT_MAP[trimmed]) return TEXT_MAP[trimmed];

    let m;
    if ((m = trimmed.match(/^(.+)・單元選單$/))) {
      const base = TEXT_MAP[m[1]] || m[1];
      return `${base} · Section Menu`;
    }
    if ((m = trimmed.match(/^附檔\s*(\d+)\s*件$/))) {
      return `${m[1]} ${Number(m[1]) === 1 ? 'Attachment' : 'Attachments'}`;
    }
    if ((m = trimmed.match(/^(\d+)\s*項(?:表單)?$/))) {
      return `${m[1]} items`;
    }
    if ((m = trimmed.match(/^本校法規（(\d+)）$/))) {
      return `CYUT Regulations (${m[1]})`;
    }
    if ((m = trimmed.match(/^教育法規（(\d+)）$/))) {
      return `Education Laws (${m[1]})`;
    }
    if ((m = trimmed.match(/^第\s*(\d+)–(\d+)\s*則\s*／\s*共\s*(\d+)\s*則$/))) {
      return `Items ${m[1]}–${m[2]} of ${m[3]}`;
    }
    if ((m = trimmed.match(/^第\s*(\d+)\s*頁，共\s*(\d+)\s*頁$/))) {
      return `Page ${m[1]} of ${m[2]}`;
    }
    if ((m = trimmed.match(/^分機\s*(.+)$/))) {
      return `Ext. ${m[1]}`;
    }
    if ((m = trimmed.match(/^盤點基準日：(.+)$/))) {
      return `Content Audit Date: ${m[1]}`;
    }
    if ((m = trimmed.match(/^秘書長及\s*(\d+)\s*位同仁$/))) {
      return `Secretary General & ${m[1]} Staff Members`;
    }
    if ((m = trimmed.match(/^(\d+)\s*位同仁$/))) {
      return `${m[1]} ${Number(m[1]) === 1 ? 'Staff Member' : 'Staff Members'}`;
    }
    if (trimmed === '資料來源：') {
      return 'Source: ';
    }
    if (trimmed === '行政大樓三樓 · 電話 (04)2332-3000 分機 3013–3018、3731–3736') {
      return '3F, Administration Bldg. · Tel: +886-4-2332-3000 ext. 3013–3018, 3731–3736';
    }
    if (trimmed === '本校法規（5 件 PDF）與教育法規（6 項）') {
      return 'CYUT Regulations (5 PDFs) & National Education Laws (6 links)';
    }
    if (trimmed === '113 學年度、112 學年度工作計畫及經費預算') {
      return 'AY 113 & AY 112 Work Plans and Budgets';
    }
    if (trimmed === '申復申請書、檢舉申訴書、告知單、撤回申請書、委任書（5 項）') {
      return 'Appeal, Complaint, Notice, Withdrawal & Power of Attorney (5 forms)';
    }
    if (trimmed === '站內子分類（4 項公文參考連結）') {
      return 'Sub-category (4 official document references)';
    }
    if (trimmed === '若需下載法規提案格式或查閱性平會法規，可由下方入口前往。') {
      return 'Use the links below for regulation proposal templates or Gender Equity regulations.';
    }
    return null;
  }

  // Bilingual eyebrow pairing (Option B): when in EN mode, English eyebrows flip to Chinese so eyebrow + EN title never duplicate
  const EYEBROW_EN_TO_ZH = {
    'OFFICE OF SECRETARIAT · CYUT': '朝陽科技大學 秘書處',
    'MEETINGS': '會議資訊',
    'GENDER EQUITY EDUCATION COMMITTEE': '性別平等教育委員會',
    'NEWS': '最新消息',
    'VIDEO ARCHIVE': '影音專區',
    'DOWNLOADS': '資料下載',
    'CYUT REGULATIONS': '全校法規',
    'FEATURED LINKS': '熱門連結',
    'SECRETARY CONTACT': '聯絡窗口',
    'SECRETARY GENERAL': '秘書長',
    'SECRETARY GENERAL · BIOGRAPHY': '秘書長 · 學經歷與學術專長',
    'SECRETARY GENERAL · PUBLICATIONS': '秘書長 · 研究成果及著作',
    'ORGANIZATION': '組織編制',
    'UNIVERSITY REGULATIONS': '全校法規查詢',
    'RELATED SECTION': '相關專區',
    'REGULATIONS': '全校法規',
    'LATEST ANNOUNCEMENTS': '最新消息',
    'COMMITTEE DIRECTORY': '專區項目',
    'LAWS': '法規',
    'MEMBERS': '委員名單',
    'PLANS': '實施計畫',
    'FORMS': '下載專區',
    'GENDER EQUITY · LAWS': '性平會 · 法規',
    'GENDER EQUITY · PLANS': '性平會 · 實施計畫',
    'GENDER EQUITY · ANNOUNCEMENTS': '性平會 · 最新消息',
    'GENDER EQUITY · DOWNLOADS': '性平會 · 下載專區',
    'LINKS': '相關連結',
    'LINKS · OFFICIAL DOCUMENTS': '相關連結 · 公文相關',
    'RELATED FORMS': '相關表單',
    'MOTION & INTERACTIONS': '動態效果',
    'SPRING PHYSICS': '彈簧動效',
    'SCROLL & LOADING': '捲動與載入',
    'MENUS & LISTS': '選單與列表'
  };

  // Remember original text nodes once so switching back to zh-tw is 100% lossless
  const savedNodes = new WeakMap();
  const savedAttrs = new WeakMap();
  let originalTitle = document.title;

  function collectTranslatableNodes() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
        // Skip switching buttons themselves so "繁中 / EN" & motion toggle labels stay controlled directly
        if (parent.closest('.lang-switch-group') || parent.closest('.motion-toggle-btn')) return NodeFilter.FILTER_REJECT;
        // Preserve long verbatim Chinese statutory/publication body prose as-is
        if (parent.closest('.reading-prose')) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const list = [];
    let n;
    while ((n = walker.nextNode())) list.push(n);
    return list;
  }

  function applyLanguage(lang, silent = false) {
    const normalized = lang === 'en' ? 'en' : 'zh-tw';
    document.documentElement.lang = normalized === 'en' ? 'en' : 'zh-Hant-TW';
    document.body.setAttribute('data-lang', normalized);

    try {
      localStorage.setItem(STORAGE_KEY, normalized);
    } catch (_) {}

    // Update toggle buttons active state
    document.querySelectorAll('.lang-switch-btn').forEach((btn) => {
      const active = btn.getAttribute('data-set-lang') === normalized;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    // Translate text nodes losslessly
    const nodes = collectTranslatableNodes();
    for (const node of nodes) {
      if (!savedNodes.has(node)) savedNodes.set(node, node.nodeValue);
      const orig = savedNodes.get(node);
      if (normalized === 'zh-tw') {
        node.nodeValue = orig;
      } else {
        const leading = orig.match(/^\s*/)[0];
        const trailing = orig.match(/\s*$/)[0];
        const trimmed = orig.trim();
        const isEyebrow = !!(node.parentElement && node.parentElement.closest('.eyebrow-label'));
        if (isEyebrow) {
          if (EYEBROW_EN_TO_ZH[trimmed]) {
            node.nodeValue = `${leading}${EYEBROW_EN_TO_ZH[trimmed]}${trailing}`;
            continue;
          }
          // Article section-title eyebrows (e.g. 文書格式 / 會議資訊) stay Chinese above English titles,
          // while Secretary General role label above person's name still translates to English
          if (trimmed !== '助理副校長兼秘書長' && /[\u4e00-\u9fff]/.test(trimmed)) {
            node.nodeValue = orig;
            continue;
          }
        }
        const isTopNavLink = !!(node.parentElement && node.parentElement.closest('.site-nav .nav-link, .demo-nav-item'));
        if (isTopNavLink && NAV_SHORT_EN[trimmed]) {
          node.nodeValue = `${leading}${NAV_SHORT_EN[trimmed]}${trailing}`;
          continue;
        }
        const translated = translateDynamic(orig);
        node.nodeValue = translated ? `${leading}${translated}${trailing}` : orig;
      }
    }

    // Translate placeholders
    document.querySelectorAll('input[placeholder]').forEach((el) => {
      if (!savedAttrs.has(el)) savedAttrs.set(el, el.getAttribute('placeholder'));
      const orig = savedAttrs.get(el);
      if (normalized === 'zh-tw') {
        el.setAttribute('placeholder', orig);
      } else if (orig === '關鍵字') {
        el.setAttribute('placeholder', 'Keywords');
      } else if (orig.includes('輸入關鍵字')) {
        el.setAttribute('placeholder', 'Enter keywords');
      }
    });

    // Translate document.title cleanly
    if (normalized === 'zh-tw') {
      document.title = originalTitle;
    } else {
      const parts = originalTitle.split('｜').map(p => translateDynamic(p) || p);
      document.title = parts.join(' | ');
    }

    // Show/hide quiet notice on long Chinese-only prose pages when in EN mode
    document.querySelectorAll('.reading-prose').forEach((prose) => {
      let note = prose.parentElement?.querySelector('.en-prose-note');
      if (normalized === 'en') {
        if (!note) {
          note = document.createElement('p');
          note.className = 'en-prose-note small text-muted mb-3 fst-italic';
          note.textContent = 'Note: Official administrative records, schedules, and attachments below are preserved in their original Traditional Chinese text.';
          prose.parentElement.insertBefore(note, prose);
        }
        note.hidden = false;
      } else if (note) {
        note.hidden = true;
      }
    });

    // Notify other widgets (e.g. carousel caption, search modal)
    if (!silent) {
      window.dispatchEvent(new CustomEvent('cyut:langchange', { detail: { lang: normalized } }));
    }
  }

  // Expose helper
  window.CYUT_I18N = {
    getLang: () => document.body.getAttribute('data-lang') || 'zh-tw',
    translate: (s) => (window.CYUT_I18N.getLang() === 'en' ? (translateDynamic(s) || s) : s),
    setLang: applyLanguage,
    setOriginalTitle: (t) => { if (typeof t === 'string' && t) originalTitle = t; },
    reapply: () => applyLanguage(document.body.getAttribute('data-lang') || 'zh-tw', true)
  };

  // Bind buttons
  document.querySelectorAll('.lang-switch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyLanguage(btn.getAttribute('data-set-lang'));
    });
  });

  // Initialize from ?lang= query param or localStorage
  const params = new URLSearchParams(window.location.search);
  let initial = 'zh-tw';
  if (params.get('lang') === 'en') {
    initial = 'en';
  } else {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'en') initial = 'en';
    } catch (_) {}
  }
  applyLanguage(initial);
})();
