import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/site-data.json'), 'utf8'));

fs.mkdirSync(path.join(ROOT, 'articles'), { recursive: true });

/* ============================================================================
   Helpers
   ============================================================================ */
function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function chipClass(ext) {
  const e = (ext || '').toUpperCase();
  if (e === 'PDF') return 'format-chip format-chip-pdf';
  if (e === '站外連結' || e === 'YOUTUBE') return 'format-chip format-chip-ext';
  return 'format-chip';
}

const ICONS = {
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  motionOn: `<svg class="icon-motion-on" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="15" cy="12" r="5"/><path d="M5 8h4"/><path d="M3 12h4"/><path d="M5 16h4"/></svg>`,
  motionOff: `<svg class="icon-motion-off" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="14" cy="12" r="5"/><path d="M4 12h3"/><line x1="3" y1="3" x2="21" y2="21"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
  external: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
  mail: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  arrowLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`,
  arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`,
  arrowUp: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>`,
  play: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7 4 20 12 7 20 7 4"/></svg>`,
  expand: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
  compress: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>`,
  chevronLeft: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>`,
  chevronRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>`,
  layers: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`
};

/* ============================================================================
   Verbatim Structured Data for Organization, Links, Laws, etc.
   ============================================================================ */
const NAV_TREE = [
  {
    id: 'secretary-general',
    label: '秘書長',
    href: 'secretary-general.html',
    children: [
      { label: '秘書長簡介', href: 'secretary-general.html' },
      { label: '學經歷與學術專長', href: 'secretary-general-bio.html' },
      { label: '研究成果及著作', href: 'secretary-general-publications.html' }
    ]
  },
  {
    id: 'organization',
    label: '組織編制',
    href: 'organization.html',
    children: [
      { label: '組織編制總覽', href: 'organization.html' },
      { label: '行政庶務組', href: 'org-admin.html' },
      { label: '文書議事組', href: 'org-document.html' },
      { label: '公共事務組', href: 'org-public-affairs.html' },
      { label: '稽核組', href: 'https://auditing.cyut.edu.tw/index.php', external: true },
      { label: '性別平等教育委員會', href: 'org-gender-equity.html' }
    ]
  },
  {
    id: 'regulations',
    label: '全校法規',
    href: 'regulations.html',
    children: [
      { label: '全校法規總覽', href: 'regulations.html' },
      { label: '訪客', href: 'https://cts.cyut.edu.tw/CTS0050/', external: true },
      { label: '本校教職員', href: 'http://teacher.cyut.edu.tw/EmpMainPage.aspx', external: true },
      { label: '性平會法規', href: 'gender-equity-laws.html' }
    ]
  },
  {
    id: 'gender-equity',
    label: '性別平等教育委員會',
    href: 'gender-equity.html',
    children: [
      { label: '委員會總覽', href: 'gender-equity.html' },
      { label: '法規', href: 'gender-equity-laws.html' },
      { label: '性別平等教育委員會委員', href: data.standaloneFiles.geCommitteeMembersPdf.local, fileBadge: 'PDF' },
      { label: '性別平等教育實施計畫', href: 'gender-equity-plans.html' },
      { label: '最新消息', href: 'gender-equity-news.html' },
      { label: '下載專區', href: 'gender-equity-downloads.html' }
    ]
  },
  {
    id: 'downloads',
    label: '資料下載',
    href: 'downloads.html',
    children: [
      { label: '資料下載總覽', href: 'downloads.html' },
      { label: '文書格式', href: 'downloads-doc-format.html' },
      { label: '印信管理相關表單', href: 'downloads-seal.html' },
      { label: '檔案管理相關表單', href: 'downloads-archive.html' },
      { label: '會議提案相關表單', href: 'downloads-proposal.html' },
      { label: '電子看板播放申請表', href: data.standaloneFiles.ledBoardFormDoc.local, fileBadge: 'DOC' }
    ]
  },
  {
    id: 'links',
    label: '相關連結',
    href: 'links.html',
    children: [
      { label: '相關連結總覽', href: 'links.html' },
      { label: '公文相關', href: 'links-official-doc.html' }
    ]
  }
];

const ORG_UNITS = {
  admin: {
    file: 'org-admin.html',
    title: '行政庶務組',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3062.php?Lang=zh-tw',
    includeSG: true,
    members: [
      {
        role: '助理專員',
        name: '郭士綸',
        phone: '(04)23323000 轉 3013',
        email: 'slun0102@cyut.edu.tw',
        duties: [
          '校長行程安排與聯繫。',
          '校長室公文進出登錄與交換傳遞。',
          '校長室電子郵件處理。',
          '本校捐贈致謝回禮事宜。',
          '本校歷年重要文件建置與資料更新作業。',
          '單位主管臨時交辦事項。'
        ]
      },
      {
        role: '專員',
        name: '張筱筠',
        phone: '(04)23323000 轉 3014',
        email: 't2005151@cyut.edu.tw',
        duties: [
          '秘書長行程之安排與聯繫。',
          '秘書處一般公文之傳閱、彙辦與整理。',
          '校長室及秘書處預算編列、彙整相關事宜。',
          '秘書處電子郵件處理。',
          '秘書處財產管理與維護。',
          '工讀生管理。',
          '臨時交辦事項。'
        ]
      },
      {
        role: '專員',
        name: '楊慧苑',
        phone: '(04)23323000 轉 3015',
        email: 'hyyang@cyut.edu.tw',
        duties: [
          '楊副校長行程之安排與聯繫。',
          '楊副校長室函件收發管理，重要文件建檔、管理。',
          '楊副校長室之財產管理與維護。',
          '楊副校長室公文書函進出之登錄與交換傳遞。',
          '楊副校長室外賓、訪客之聯絡、安排與接待。',
          '畢業典禮外賓邀請及謝函。',
          '臨時交辦事項。'
        ]
      },
      {
        role: '高級專員',
        name: '呂海芬',
        phone: '(04)23323000 轉 3016',
        email: 'hflu@cyut.edu.tw',
        duties: [
          '徐副校長行程之安排與聯繫。',
          '徐副校長室函件收發管理，重要文件建檔、管理。',
          '徐副校長室之財產管理與維護護。',
          '徐副校長室公文書函進出之登錄與交換傳遞。',
          '徐副校長室外賓、訪客之聯絡、安排與接待。',
          '副校長室電子郵件處理。',
          '校慶外賓邀請及謝函。',
          '本校與外界機關團體重要活動賀儀致贈事宜。',
          '校長室、副校長室、秘書長婚喪喜慶等相關事宜。',
          '臨時交辦事項。'
        ]
      },
      {
        role: '助理專員',
        name: '張永村',
        phone: '(04)23323000 轉 3503',
        email: 'cater24@cyut.edu.tw',
        duties: [
          '內部控制委員會各項業務。',
          '(1)協助各單位修改內部控制制度',
          '(2) 協助各單位修改管理作業規章',
          '(3)彙整各單位風險評估',
          '(4) 召開內部控制制度委員會會議',
          '(5) 配合稽核組審視各單位內部控制建議',
          '臨時交辦事項'
        ]
      },
      {
        role: '助理專員',
        name: '黃家珍',
        phone: '(04)23323000 轉 3504',
        email: 'a876236@cyut.edu.tw',
        duties: [
          '內部控制委員會各項業務。',
          '(1)協助各單位修改內部控制制度',
          '(2) 協助各單位修改管理作業規章',
          '(3)彙整各單位風險評估',
          '(4) 召開內部控制制度委員會會議',
          '(5) 配合稽核組審視各單位內部控制建議',
          '臨時交辦事項'
        ]
      }
    ]
  },
  document: {
    file: 'org-document.html',
    title: '文書議事組',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3063.php?Lang=zh-tw',
    includeSG: false,
    members: [
      {
        role: '主任',
        name: '張菁玲',
        phone: '(04)23323000 轉 3731',
        email: 'jlchang@cyut.edu.tw',
        duties: [
          '綜理文書議事組各項業務',
          '印信掌理',
          '發文校對及辦畢公文複檢',
          '機密公文之處理',
          '各單位公文處理時效及品質之管考',
          '分層負責明細表之修正事宜',
          '其他臨時交辦事項'
        ]
      },
      {
        role: '高級專員',
        name: '廖梓妍',
        phone: '(04)23323000 轉 3732',
        email: 'ziyan@cyut.edu.tw',
        duties: [
          '辦理校務會議、行政會議、學術主管會議及法規小組會議相關事宜',
          '協助審閱文稿',
          '辦理全校法規彙整及上傳網頁事宜',
          '本組電子郵件信箱管理',
          '其他臨時交辦事項'
        ]
      },
      {
        role: '資深專員',
        name: '陳玲君',
        phone: '(04)23323000 轉 3733',
        email: 'icchen@cyut.edu.tw',
        duties: [
          '總收文全般業務',
          '一般用印文件之資料校對等前置作業',
          '檔案室管理',
          '受會檢核教職員工離校手續有關公文辦理情形',
          '辦理校務工作研討會',
          '本組預算編列',
          '擔任本組公文車登記桌',
          '其他臨時交辦事項'
        ]
      },
      {
        role: '資深專員',
        name: '張瀞文',
        phone: '(04)23323000 轉 3735',
        email: 'ccwen@cyut.edu.tw',
        duties: [
          '對外發文全般業務',
          '紙本歸檔公文管理',
          '單位戳章製發與管理',
          '辦理校務工作檢討會',
          '本組財產管理',
          '擔任電子公文系統－本組登記桌',
          '其他臨時交辦事項'
        ]
      }
    ]
  },
  publicAffairs: {
    file: 'org-public-affairs.html',
    title: '公共事務組',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3064.php?Lang=zh-tw',
    includeSG: false,
    members: [
      {
        role: '主任',
        name: '王藍瑩',
        phone: '(04)23323000 轉 3017',
        email: 'cookie@cyut.edu.tw',
        duties: [
          '新聞發布及記者媒體接待。',
          '天然災害及緊急事件之媒體發布。',
          '形象文宣之設計及媒體廣告合作案統籌。',
          '本校簡介影片拍攝及製作。',
          '校慶紀念專刊編印及紀念影片製作。',
          '本校榮譽及朝陽優勢彙整。',
          '本校組織架構表更新。',
          '官方社群平台經營及後端維護 (Facebook、Instagram、LINE、YouTube、X、Telegram、LinkedIn、新浪微博、微信公眾號)。',
          '本組各項採購及核銷業務。',
          '主管交辦事項。'
        ]
      },
      {
        role: '助理專員',
        name: '李沂穎',
        phone: '(04)23323000 轉 3018',
        email: 't2025033@cyut.edu.tw',
        duties: [
          '媒體廣告合作案執行。',
          '外賓來訪及本校重大活動之攝影工作，建立影像資料庫。',
          '校務資訊公開專區管理維護。',
          '協助新聞發布及記者媒體接待。',
          '媒體新聞檢索系統後端管理。',
          '首頁焦點新聞、Banner、認識朝陽更新。',
          '英文網頁公開資訊、所有公告、焦點新聞更新及維護。',
          '勸募捐贈明細公告相關業務。',
          '官方社群平台經營及後端維護 (Facebook、Instagram、LINE、YouTube、X、Telegram、LinkedIn、新浪微博、微信公眾號)。',
          '電子看板申請登錄及更新維護 (行政大樓大廳及設計大樓外牆)。',
          '內部控制稽核專責人員。',
          '本組各項採購及核銷業務。',
          '主管交辦事項。'
        ]
      }
    ]
  },
  genderEquity: {
    file: 'org-gender-equity.html',
    title: '性別平等教育委員會',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3065.php?Lang=zh-tw',
    includeSG: false,
    members: [
      {
        role: '助理專員',
        name: '易秉諒',
        phone: '(04)23323000 轉 3905',
        email: 'ypl610305@cyut.edu.tw',
        duties: [
          '性別平等教育相關業務。',
          '性別平等教育委員會議召開。',
          '勞工代表委員會會議資料彙整及召開。',
          '法規會議資料彙整及召開。',
          '公益勸募資料彙整及陳報。',
          '長官臨時交辦事項。'
        ]
      }
    ]
  }
};

const GE_NEWS_SLUGS = ['66799', '50027', '49896', '49149', '49145', '49147', '49148'];
const GE_DOWNLOAD_SLUGS = ['49157', '49153', '49154', '49156', '49155'];
const DL_DOC_SLUGS = ['12292', '12293', '12294', '12291', '12297', '12296', '12295', '12298', '12299', '15677', '15678', '15679', '15680'];
const DL_SEAL_SLUGS = ['12303', '12304', '12305'];
const DL_ARCHIVE_SLUGS = ['12306', '12307'];
const DL_PROPOSAL_SLUGS = ['12308', '12309', '12310', '12311'];

const GE_SCHOOL_LAWS = [
  { title: '朝陽科大性平教育實施要點', file: data.standaloneFiles.geLaw1 },
  { title: '朝陽科大性別平等教育委員會設置要點', file: data.standaloneFiles.geLaw2 },
  { title: '朝陽科大校園性侵害性騷擾或性霸凌防治規定', file: data.standaloneFiles.geLaw3 },
  { title: '朝陽科大校園性別平等教育委員會設置要點英文版', file: data.standaloneFiles.geLaw4 },
  { title: '朝陽科大校園性別事件防治規定英文版', file: data.standaloneFiles.geLaw5 }
];

const GE_EDU_LAWS = [
  { title: '性別平等教育法', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=H0080067' },
  { title: '性別平等教育法施行細則', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=H0080068' },
  { title: '校園性別事件防治準則', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=H0080069' },
  { title: '性騷擾防治法', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050074' },
  { title: '性騷擾防治法施行細則', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050135' },
  { title: '性騷擾防治準則', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0050136' }
];

const RELATED_LINKS = [
  { title: '公文相關', href: 'links-official-doc.html', external: false, meta: '站內子分類（4 項公文參考連結）' },
  { title: '全國法規資料庫', href: 'http://law.moj.gov.tw/', external: true, meta: 'law.moj.gov.tw' },
  { title: '國家發展委員會檔案管理局－文檔法規', href: 'https://www.archives.gov.tw/MenuList.aspx?cnid=1398', external: true, meta: 'archives.gov.tw' },
  { title: '台中市政府', href: 'http://www.taichung.gov.tw/', external: true, meta: 'taichung.gov.tw' },
  { title: '台中市新聞局', href: 'http://www.news.taichung.gov.tw/', external: true, meta: 'news.taichung.gov.tw' },
  { title: '台中市政府教育局', href: 'http://www.tc.edu.tw/', external: true, meta: 'tc.edu.tw' },
  { title: '紀念品申請系統', href: 'https://teacher.cyut.edu.tw/EmpMainPage.aspx', external: true, meta: 'teacher.cyut.edu.tw' }
];

const OFFICIAL_DOC_LINKS = [
  { title: '文書處理手冊', href: 'https://www.ey.gov.tw/Page/43FD318D966A30DD', meta: '行政院' },
  { title: '公文程式條例', href: 'http://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=A0030018', meta: '全國法規資料庫' },
  { title: '公文書橫式書寫數字使用原則', href: 'https://www.ey.gov.tw/Page/8F768BC511A94C5D/1f6e18b4-7f15-4c4f-b65f-3f22fce91d4f', meta: '行政院' },
  { title: '教育部重編國語辭典修訂本', href: 'https://dict.revised.moe.edu.tw/', meta: '教育部' }
];

/* ============================================================================
   Shared Chrome (Header, Mobile Offcanvas, Search Modal, Footer, Back-to-Top)
   ============================================================================ */
function resolveHref(href, rootPrefix, external = false) {
  if (external || /^https?:\/\/|^mailto:|^#/i.test(href)) return href;
  return `${rootPrefix}${href}`;
}

function renderLayout({
  pageTitle,
  activeNav = '',
  activePage = '',
  rootPrefix = '',
  sourceUrl = data.sourceBase,
  bodyContent,
  extraModals = ''
}) {
  const fullTitle = pageTitle === '秘書處'
    ? '朝陽科技大學 秘書處'
    : `${pageTitle}｜朝陽科技大學 秘書處`;
  const metaDesc = pageTitle === '秘書處'
    ? '朝陽科技大學秘書處官方網站，提供會議資訊、全校法規、性別平等教育委員會專區、組織編制與常用表單下載服務。'
    : `${pageTitle} — 朝陽科技大學秘書處（Office of Secretariat, CYUT）公開資訊、法規表單與業務窗口。`;

  // Desktop Bootstrap 5 Navbar items (direct top-level links without dropdown menus or carets)
  const desktopNavHtml = NAV_TREE.map((item) => {
    const isActive = activeNav === item.id;
    return `
      <li class="nav-item">
        <a class="nav-link${isActive ? ' active' : ''}" data-nav-id="${item.id}" href="${resolveHref(item.href, rootPrefix)}"${isActive ? ' aria-current="page"' : ''}>${esc(item.label)}</a>
      </li>`;
  }).join('');

  // Mobile Bootstrap 5 Offcanvas Navigation (omit child if it duplicates parent href)
  const mobileNavHtml = NAV_TREE.map((item) => {
    const isActive = activeNav === item.id;
    const primaryHref = resolveHref(item.href, rootPrefix);
    const filteredChildren = (item.children || []).filter(sub => sub.external || sub.href !== item.href);
    const subs = filteredChildren.length > 0
      ? `<ul class="mobile-sublinks">${filteredChildren.map((sub) => {
          const href = resolveHref(sub.href, rootPrefix, sub.external);
          const attrs = sub.external || sub.fileBadge ? ' target="_blank" rel="noopener noreferrer"' : '';
          const subActive = !sub.external && activePage === sub.href;
          const tag = sub.external ? ICONS.external : (sub.fileBadge ? `<span class="${chipClass(sub.fileBadge)}">${esc(sub.fileBadge)}</span>` : '');
          return `<li><a class="${subActive ? 'active' : ''}" href="${href}"${attrs}><span>${esc(sub.label)}</span>${tag}</a></li>`;
        }).join('')}</ul>`
      : '';
    return `
      <div class="mobile-nav-group">
        <a class="mobile-nav-primary${isActive ? ' active' : ''}" href="${primaryHref}">${esc(item.label)}</a>
        ${subs}
      </div>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(metaDesc)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(metaDesc)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${rootPrefix}assets/images/banner-01-impact-ranking-display.jpg">
  <link rel="icon" type="image/png" sizes="32x32" href="${rootPrefix}assets/images/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="192x192" href="${rootPrefix}assets/images/favicon-192x192.png">
  <link rel="shortcut icon" href="${rootPrefix}assets/images/favicon.ico" type="image/x-icon">
  <link rel="apple-touch-icon" sizes="180x180" href="${rootPrefix}assets/images/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700&family=Noto+Sans+TC:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${rootPrefix}assets/vendor/bootstrap/bootstrap.min.css">
  <link rel="stylesheet" href="${rootPrefix}css/style.css">
  <script>try{var rm=localStorage.getItem('cyut-reduce-motion');if(rm==='1'){document.documentElement.classList.add('reduce-motion');}else{document.documentElement.classList.add('motion-enabled');}}catch(e){document.documentElement.classList.add('motion-enabled');}</script>
</head>
<body data-root="${rootPrefix}">
  <div class="top-progress-bar" id="topProgressBar" aria-hidden="true"></div>
  <a class="skip-link visually-hidden-focusable" href="#main-content">跳至主要內容</a>

  <!-- Sticky Primary Bootstrap 5 Navbar (with kj-117 scroll shrink) -->
  <header class="site-header" id="siteHeader">
    <nav class="navbar navbar-expand-lg" aria-label="主要導覽">
      <div class="container-xl">
        <div class="brand-dropdown">
          <a class="navbar-brand brand-logo-wrap" href="${rootPrefix}index.html" aria-label="朝陽科技大學秘書處首頁">
            <img class="brand-logo-img" src="${rootPrefix}assets/images/logo-secretariat.png" alt="朝陽科技大學 CYUT 秘書處 OFFICE OF SECRETARIAT" width="1401" height="346">
          </a>
          <ul class="brand-dropdown-menu" role="menu" aria-label="快速連結">
            <li role="none"><a class="brand-dropdown-item" role="menuitem" href="http://www.cyut.edu.tw/" target="_blank" rel="noopener noreferrer"><span>回朝陽首頁</span><span class="brand-dropdown-icon">${ICONS.external}</span></a></li>
            <li role="none"><a class="brand-dropdown-item" role="menuitem" href="mailto:secret@cyut.edu.tw"><span>聯絡我們</span><span class="brand-dropdown-icon">${ICONS.mail}</span></a></li>
          </ul>
        </div>

        <div class="d-flex align-items-center gap-2 order-lg-3">
          <div class="lang-switch-group d-none d-lg-inline-flex" role="group" aria-label="語系切換">
            <span class="lang-switch-pill" aria-hidden="true"></span>
            <button type="button" class="lang-switch-btn is-active" data-set-lang="zh-tw" aria-pressed="true">繁中</button>
            <button type="button" class="lang-switch-btn" data-set-lang="en" aria-pressed="false">EN</button>
          </div>
          <button type="button" class="btn-oat-icon btn-oat-square motion-toggle-btn d-none d-lg-inline-flex" id="motionToggleBtn" aria-pressed="false" aria-label="取消網站動畫" title="取消動畫">
            ${ICONS.motionOn}${ICONS.motionOff}
          </button>
          <button type="button" class="btn-oat-icon btn-oat-square" data-bs-toggle="modal" data-bs-target="#siteSearchModal" aria-label="開啟站內搜尋" title="搜尋">
            ${ICONS.search}
          </button>
          <button type="button" class="btn-oat-icon btn-oat-square d-lg-none" data-bs-toggle="offcanvas" data-bs-target="#mobileNavDrawer" aria-controls="mobileNavDrawer" aria-label="展開選單">
            ${ICONS.menu}
          </button>
        </div>

        <div class="collapse navbar-collapse order-lg-2 justify-content-end me-lg-3" id="desktopNavbar">
          <div class="site-nav-wrap" id="siteNavWrap">
            <ul class="navbar-nav site-nav align-items-lg-center gap-lg-1">
              ${desktopNavHtml}
            </ul>
            <span class="site-nav-underline" id="siteNavUnderline" aria-hidden="true"></span>
          </div>
        </div>
      </div>
    </nav>
  </header>

  <!-- Mobile Bootstrap 5 Offcanvas Menu -->
  <div class="offcanvas offcanvas-end site-offcanvas" tabindex="-1" id="mobileNavDrawer" aria-labelledby="mobileNavLabel">
    <div class="offcanvas-header">
      <h2 class="h6 mb-0 font-serif fw-semibold" id="mobileNavLabel">秘書處導覽選單</h2>
      <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="關閉選單"></button>
    </div>
    <div class="offcanvas-body d-flex flex-column">
      <nav aria-label="行動版導覽">
        ${mobileNavHtml}
      </nav>
      <div class="mobile-drawer-footer mt-auto">
        <div class="mobile-drawer-controls-row" aria-label="顯示與語系設定">
          <div class="lang-switch-group" role="group" aria-label="語系切換">
            <span class="lang-switch-pill" aria-hidden="true"></span>
            <button type="button" class="lang-switch-btn is-active" data-set-lang="zh-tw" aria-pressed="true">繁中</button>
            <button type="button" class="lang-switch-btn" data-set-lang="en" aria-pressed="false">EN</button>
          </div>
          <button type="button" class="btn-oat-icon motion-toggle-btn mobile-motion-btn" id="mobileMotionToggleBtn" aria-pressed="false" aria-label="取消網站動畫" title="取消動畫">
            ${ICONS.motionOn}${ICONS.motionOff}<span class="motion-toggle-label">動畫：開</span>
          </button>
        </div>
        <div class="mobile-drawer-actions">
          <a class="btn-oat mobile-drawer-btn" href="http://www.cyut.edu.tw/" target="_blank" rel="noopener noreferrer"><span>回朝陽首頁</span>${ICONS.external}</a>
          <a class="btn-paper mobile-drawer-btn" href="mailto:secret@cyut.edu.tw"><span>聯絡我們</span>${ICONS.mail}</a>
        </div>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <main id="main-content">
    ${bodyContent}
  </main>

  <!-- Footer (Dark Ink Band #141413) -->
  <footer class="site-footer py-5 mt-5">
    <div class="container-xl">
      <div class="row g-4 g-lg-5">
        <div class="col-12 col-md-6">
          <h2 class="font-serif h5 mb-3">朝陽科技大學</h2>
          <p class="mb-2">地址：413310臺中市霧峰區吉峰東路168號<br>168, Jifeng E. Rd., Wufeng District, Taichung, 413310 Taiwan, R.O.C.</p>
          <p class="mb-0">電話：886-4-23323000｜傳真：886-4-23742311<br>電子信箱：<a href="mailto:secret@cyut.edu.tw">secret@cyut.edu.tw</a></p>
        </div>

        <div class="col-12 col-md-6">
          <h2 class="font-serif h5 mb-3">朝陽科技大學 秘書處</h2>
          <p class="mb-2">地點：行政大樓三樓<br>電話：(04)2332-3000 分機 3013–3018、3731–3736</p>
          <div class="footer-links-stack">
            <a class="footer-source-link brand-source-link" href="${esc(sourceUrl || data.sourceBase)}" target="_blank" rel="noopener noreferrer"><span>前往原網站</span>${ICONS.external}</a>
            <a class="footer-source-link${activePage === 'motion.html' ? ' is-current' : ''}" href="${rootPrefix}motion.html"${activePage === 'motion.html' ? ' aria-current="page"' : ''}><span>動態效果</span>${ICONS.layers}</a>
          </div>
        </div>
      </div>
    </div>
  </footer>

  <!-- Site Search Modal (Bootstrap 5 Modal) -->
  <div class="modal fade search-modal" id="siteSearchModal" tabindex="-1" aria-labelledby="siteSearchLabel" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-scrollable">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title h5 font-serif mb-0" id="siteSearchLabel">秘書處站內搜尋</h2>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="關閉搜尋視窗"></button>
        </div>
        <div class="modal-body">
          <label class="visually-hidden" for="siteSearchInput">輸入關鍵字搜尋站內頁面與表單</label>
          <input type="search" id="siteSearchInput" class="form-control search-field-input mb-2" placeholder="輸入關鍵字">
          <div class="small text-muted mb-3 font-mono-meta" id="siteSearchCount"></div>
          <ul class="editorial-list search-result-list" id="siteSearchResults"></ul>
        </div>
      </div>
    </div>
  </div>

  ${extraModals}

  <!-- kj-211 Back to Top Reading Progress Ring -->
  <button type="button" class="back-to-top-ring" id="backToTopBtn" aria-label="返回頁面頂部">
    <svg class="progress-svg" viewBox="0 0 56 56" aria-hidden="true">
      <circle class="progress-bg" cx="28" cy="28" r="26"></circle>
      <circle class="progress-track" cx="28" cy="28" r="26"></circle>
      <circle class="progress-arc" cx="28" cy="28" r="26"></circle>
    </svg>
    ${ICONS.arrowUp}
  </button>

  <script src="${rootPrefix}assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
  <script src="${rootPrefix}js/search-index.js"></script>
  <script src="${rootPrefix}js/i18n.js"></script>
  <script src="${rootPrefix}js/main.js"></script>
</body>
</html>`;
}

/* ============================================================================
   Shared Inner Page Shell (Breadcrumb + Sticky Sidebar + Mobile Accordion)
   ============================================================================ */
function renderInnerShell({
  breadcrumbs,
  eyebrow,
  title,
  sidebarTitle,
  sidebarItems,
  activePage,
  rootPrefix = '',
  contentHtml
}) {
  const bcHtml = breadcrumbs.map((b, i) => {
    const isLast = i === breadcrumbs.length - 1;
    if (isLast || !b.href) {
      return `<li class="breadcrumb-item active" aria-current="page">${esc(b.label)}</li>`;
    }
    return `<li class="breadcrumb-item"><a href="${resolveHref(b.href, rootPrefix)}">${esc(b.label)}</a></li>`;
  }).join('');

  const renderLinks = () => sidebarItems.map((s) => {
    const isActive = !s.external && activePage === s.href;
    const href = resolveHref(s.href, rootPrefix, s.external);
    const attrs = s.external || s.fileBadge ? ' target="_blank" rel="noopener noreferrer"' : '';
    const trailing = s.external
      ? ICONS.external
      : s.fileBadge
        ? `<span class="${chipClass(s.fileBadge)}">${esc(s.fileBadge)}</span>`
        : '';
    return `<li><a class="sidebar-nav-link${isActive ? ' active' : ''}" href="${href}"${attrs}${isActive ? ' aria-current="page"' : ''}><span>${esc(s.label)}</span>${trailing}</a></li>`;
  }).join('');

  const hasSidebar = sidebarItems && sidebarItems.length > 0;

  return `
    <section class="page-header-band">
      <div class="container-xl">
        <nav aria-label="目前位置">
          <ol class="breadcrumb editorial-breadcrumb">${bcHtml}</ol>
        </nav>
        ${eyebrow ? `<div class="eyebrow-label mb-1">${esc(eyebrow)}</div>` : ''}
        <h1 class="page-title mb-0">${esc(title)}</h1>
      </div>
    </section>

    <section class="py-4 py-lg-5">
      <div class="container-xl">
        <div class="row g-4 g-lg-5">
          ${hasSidebar ? `
            <aside class="col-12 col-lg-3" aria-label="${esc(sidebarTitle)}導覽">
              <!-- Mobile Collapsible Section Menu (Bootstrap 5 Accordion) -->
              <div class="accordion mobile-section-accordion d-lg-none mb-2" id="mobileSectionNav">
                <div class="accordion-item">
                  <h2 class="accordion-header">
                    <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#mobileSectionCollapse" aria-expanded="false" aria-controls="mobileSectionCollapse">
                      ${esc(sidebarTitle)}・單元選單
                    </button>
                  </h2>
                  <div id="mobileSectionCollapse" class="accordion-collapse collapse" data-bs-parent="#mobileSectionNav">
                    <div class="accordion-body p-2">
                      <ul class="sidebar-nav-list">${renderLinks()}</ul>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Desktop Sticky Sidebar -->
              <div class="docs-sidebar-sticky d-none d-lg-block">
                <div class="sidebar-nav-card">
                  <div class="sidebar-section-title">${esc(sidebarTitle)}</div>
                  <div class="sidebar-nav-wrap" data-sidebar-group="${esc(sidebarTitle)}">
                    <span class="sidebar-active-pill" aria-hidden="true"></span>
                    <ul class="sidebar-nav-list">${renderLinks()}</ul>
                  </div>
                </div>
              </div>
            </aside>
            <div class="col-12 col-lg-9">
              ${contentHtml}
            </div>
          ` : `
            <div class="col-12 col-lg-10">
              ${contentHtml}
            </div>
          `}
        </div>
      </div>
    </section>
  `;
}

function renderSecretaryGeneralBlock(rootPrefix = '', showSubLinks = true) {
  return `
    <div class="oat-panel mb-4">
      <div class="row g-4 align-items-start">
        <div class="col-12 col-sm-auto">
          <div class="sg-portrait-frame">
            <img src="${rootPrefix}assets/images/secretary-general-liaw.jpg" alt="助理副校長兼秘書長 廖經芳 博士" width="300" height="400">
          </div>
        </div>
        <div class="col-12 col-sm">
          <div class="eyebrow-label mb-1">助理副校長兼秘書長</div>
          <h2 class="font-serif h3 mb-3">廖經芳 博士</h2>
          <dl class="row g-2 mb-3 small">
            <dt class="col-sm-3 text-muted fw-normal">辦公室</dt>
            <dd class="col-sm-9 mb-1">行政大樓 三樓 A-306.1室</dd>
            <dt class="col-sm-3 text-muted fw-normal">電話</dt>
            <dd class="col-sm-9 mb-1 font-mono-meta">(04)2332-3000 轉 3011</dd>
            <dt class="col-sm-3 text-muted fw-normal">傳真</dt>
            <dd class="col-sm-9 mb-1 font-mono-meta">(04)2374-2311</dd>
            <dt class="col-sm-3 text-muted fw-normal">電子郵件</dt>
            <dd class="col-sm-9 mb-1"><a class="link-editorial" href="mailto:cfliaw@cyut.edu.tw">cfliaw@cyut.edu.tw</a></dd>
          </dl>
          ${showSubLinks ? `
            <div class="d-flex flex-wrap gap-2 pt-2 border-top">
              <a class="btn-ink" href="${rootPrefix}secretary-general-bio.html">學經歷與學術專長 ${ICONS.arrowRight}</a>
              <a class="btn-oat" href="${rootPrefix}secretary-general-publications.html">研究成果及著作 ${ICONS.arrowRight}</a>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

function renderArticleRow(slug, rootPrefix = '') {
  const art = data.articles[slug];
  const exts = [...new Set(art.attachments.map(a => a.ext).filter(Boolean))];
  const chips = exts.map(e => `<span class="${chipClass(e)}">${esc(e)}</span>`).join('');
  const attNote = art.attachments.length > 0 ? `<span>附檔 ${art.attachments.length} 件</span>` : '';
  return `
    <li class="editorial-list-item">
      <a class="editorial-row-link" href="${rootPrefix}articles/${slug}.html">
        <div class="editorial-row-main">
          <div class="editorial-row-title">${esc(art.title)}</div>
          <div class="editorial-row-meta">
            <span>${esc(art.sectionTitle)}</span>
            ${attNote}
            ${chips}
          </div>
        </div>
        <span class="editorial-row-arrow" aria-hidden="true">→</span>
      </a>
    </li>
  `;
}

/* ============================================================================
   1. HOMEPAGE (index.html)
   ============================================================================ */
function buildHomePage() {
  const banners = data.banners;
  const slidesHtml = banners.map((b, i) => {
    const displaySrc = b.src.replace(/\.jpg$/i, '-display.jpg');
    const cleanAlt = b.alt.replace(/\s{2,}/g, ' ');
    const displayCaption = b.alt.replace(/\s{2,}/g, '\n');
    return `
    <div class="hero-pager-slide" data-caption="${esc(displayCaption)}" data-display-src="${displaySrc}" role="tabpanel" aria-label="第 ${i + 1} 張橫幅">
      <img class="hero-slide-img" src="${displaySrc}" alt="${esc(cleanAlt)}" width="2000" height="721" loading="eager" decoding="async" draggable="false">
    </div>
  `;
  }).join('');

  const dotsHtml = banners.map((b, i) => `
    <button type="button" class="hero-pager-dot" role="tab" data-slide-index="${i}" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="切換至第 ${i + 1} 張橫幅：${esc(b.alt)}"></button>
  `).join('');

  const meetingPdf = data.standaloneFiles.meetingSchedulePdf;

  const body = `
    <!-- Band 1: Pagination Dots Spring Carousel with Fixed Bottom-Left Brand Overlay -->
    <section class="home-hero-band py-4">
      <div class="container-xl">
        <!-- Pagination Dots Spring Carousel (direct in-place spring zoom, no separate white-framed modal) -->
        <div class="hero-pager-slot" id="heroPagerSlot">
          <div class="hero-zoom-backdrop" id="heroZoomBackdrop" aria-hidden="true"></div>
          <div class="hero-pager-wrap" id="heroPager">
            <div class="hero-pager-view" id="heroPagerView" role="region" aria-roledescription="carousel" aria-label="秘書處輪播橫幅">
              <div class="hero-pager-strip" id="heroPagerStrip">
                ${slidesHtml}
              </div>
              <div class="hero-brand-overlay">
                <div class="eyebrow-label hero-brand-eyebrow mb-1">OFFICE OF SECRETARIAT · CYUT</div>
                <h1 class="hero-brand-title mb-0">朝陽科技大學 秘書處</h1>
              </div>
              <button type="button" class="hero-inspect-btn" id="heroInspectBtn" aria-expanded="false" aria-label="放大檢視此橫幅">
                <span class="hero-inspect-icon-expand">${ICONS.expand}</span>
                <span class="hero-inspect-icon-collapse">${ICONS.compress}</span>
                <span class="hero-inspect-label">檢視</span>
              </button>
            </div>
            <div class="hero-pager-dots-row">
              <div class="hero-pager-dots" id="heroPagerDots" role="tablist" aria-label="輪播頁碼">
                <span class="hero-pager-act" id="heroPagerAct" aria-hidden="true"></span>
                ${dotsHtml}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Band 2: Primary Content Grid (會議資訊 + 性平會最新消息 + 最新消息 + 常用入口) -->
    <section class="band-paper py-5">
      <div class="container-xl">
        <div class="row g-4 g-lg-5">
          <!-- Left Main Column -->
          <div class="col-12 col-lg-8">
            <!-- 會議資訊 -->
            <div class="mb-5">
              <div class="section-header-bar">
                <div>
                  <div class="eyebrow-label">MEETINGS</div>
                  <h2 class="section-heading">會議資訊</h2>
                </div>
                <a class="link-editorial small" href="meetings.html">全部會議資訊 ${ICONS.arrowRight}</a>
              </div>
              <ul class="editorial-list">
                <li class="editorial-list-item">
                  <a class="editorial-row-link" href="articles/66156.html">
                    <div class="editorial-row-main">
                      <div class="editorial-row-title">115學年度第1學期法規小組會議召開日程表</div>
                      <div class="editorial-row-meta">
                        <span>會議資訊</span>
                        <span class="format-chip">日程表全文</span>
                      </div>
                    </div>
                    <span class="editorial-row-arrow" aria-hidden="true">→</span>
                  </a>
                </li>
                <li class="editorial-list-item">
                  <a class="editorial-row-link" href="${meetingPdf.local}" target="_blank" rel="noopener noreferrer">
                    <div class="editorial-row-main">
                      <div class="editorial-row-title">115學年度第1學期行政暨學術主管聯席會議、校務會議、校務工作研（檢）討會召開日程表</div>
                      <div class="editorial-row-meta">
                        <span>會議資訊</span>
                        <span class="format-chip format-chip-pdf">PDF</span>
                        <span class="font-mono-meta">${formatBytes(meetingPdf.size)}</span>
                      </div>
                    </div>
                    <span class="editorial-row-arrow" aria-hidden="true">→</span>
                  </a>
                </li>
              </ul>
            </div>

            <!-- 性平會最新消息 (Direct entry to Task 2) -->
            <div class="mb-5">
              <div class="section-header-bar">
                <div>
                  <div class="eyebrow-label">GENDER EQUITY EDUCATION COMMITTEE</div>
                  <h2 class="section-heading">性平會最新消息</h2>
                </div>
                <a class="link-editorial small" href="gender-equity-news.html">更多（共 7 則） ${ICONS.arrowRight}</a>
              </div>
              <ul class="editorial-list">
                ${GE_NEWS_SLUGS.slice(0, 4).map(slug => renderArticleRow(slug, '')).join('')}
              </ul>
            </div>

            <!-- 最新消息 (Verbatim original section) -->
            <div class="mb-5">
              <div class="section-header-bar">
                <div>
                  <div class="eyebrow-label">NEWS</div>
                  <h2 class="section-heading">最新消息</h2>
                </div>
              </div>
              <ul class="editorial-list">
                <li class="editorial-list-item">
                  <a class="editorial-row-link" href="https://web.cyut.edu.tw/p/403-1000-134-1.php?Lang=zh-tw" target="_blank" rel="noopener noreferrer">
                    <div class="editorial-row-main">
                      <div class="editorial-row-title">焦點新聞 NEWS</div>
                      <div class="editorial-row-meta">
                        <span>朝陽科技大學官網</span>
                        <span class="format-chip format-chip-ext">校內其他網站 ${ICONS.external}</span>
                      </div>
                    </div>
                    <span class="editorial-row-arrow" aria-hidden="true">→</span>
                  </a>
                </li>
              </ul>
            </div>

            <!-- 影音專區 (Balances left & right columns cleanly on desktop) -->
            <div data-reveal>
              <div class="section-header-bar mb-3">
                <div>
                  <div class="eyebrow-label">VIDEO ARCHIVE</div>
                  <h2 class="section-heading">影音專區</h2>
                </div>
              </div>
              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <a class="video-row-card" href="https://youtu.be/_6bsSEu8v1E?si=oEmAvssIs1fLTJsx" target="_blank" rel="noopener noreferrer">
                    <span class="video-play-badge">${ICONS.play}</span>
                    <div class="flex-grow-1 min-w-0">
                      <div class="fw-semibold mb-1">朝陽科技大學30周年校慶紀念影片</div>
                      <div class="d-flex align-items-center gap-2 small text-muted">
                        <span class="format-chip format-chip-ext">YouTube</span>
                        <span>另開新視窗觀看</span>
                      </div>
                    </div>
                    <span class="text-muted">${ICONS.external}</span>
                  </a>
                </div>

                <div class="col-12 col-md-6">
                  <a class="video-row-card" href="https://youtu.be/AbHhoIP2-WI?si=UeZio_B517x1FZI5" target="_blank" rel="noopener noreferrer">
                    <span class="video-play-badge">${ICONS.play}</span>
                    <div class="flex-grow-1 min-w-0">
                      <div class="fw-semibold mb-1">HAPPY NEW YEAR 朝陽永續~朝陽科技大學2024賀歲動畫</div>
                      <div class="d-flex align-items-center gap-2 small text-muted">
                        <span class="format-chip format-chip-ext">YouTube</span>
                        <span>另開新視窗觀看</span>
                      </div>
                    </div>
                    <span class="text-muted">${ICONS.external}</span>
                  </a>
                </div>
              </div>
            </div>

            <!-- Integrated Featured Links (inside main col-lg-8 to match width above) -->
            <div class="featured-links-integrated mt-5 pt-4 border-top" id="featuredLinksSection" data-reveal>
              <div class="featured-links-layout">
                <div class="featured-links-panel">
                  <div class="featured-links-header mb-2">
                    <div class="eyebrow-label mb-1">FEATURED LINKS</div>
                    <div class="featured-links-title-row">
                      <h2 class="section-heading mb-0">熱門連結</h2>
                      <button type="button" class="btn-oat-icon swipe-deck-expand-btn d-lg-none" aria-expanded="false" aria-controls="featuredLinksDeck">
                        ${ICONS.expand}<span class="swipe-deck-expand-label">全部顯示</span>
                      </button>
                    </div>
                  </div>

                  <div class="swipe-deck-meta-bar">
                    <p class="small text-muted mb-0 swipe-deck-hint-text">左右滑動卡片循環瀏覽，或切換全部顯示。</p>
                    <div class="swipe-deck-toolbar d-none d-lg-inline-flex">
                      <div class="swipe-deck-controls" aria-label="熱門連結卡片控制">
                        <button type="button" class="btn-oat-icon btn-oat-square swipe-deck-btn" id="featuredDeckPrev" aria-label="上一張熱門連結">
                          ${ICONS.chevronLeft}
                        </button>
                        <span class="swipe-deck-counter font-mono-meta" id="featuredDeckCounter" aria-live="polite">01 / 03</span>
                        <button type="button" class="btn-oat-icon btn-oat-square swipe-deck-btn" id="featuredDeckNext" aria-label="下一張熱門連結">
                          ${ICONS.chevronRight}
                        </button>
                      </div>
                      <button type="button" class="btn-oat-icon swipe-deck-expand-btn" id="featuredDeckExpandBtn" aria-expanded="false" aria-controls="featuredLinksDeck">
                        ${ICONS.expand}<span class="swipe-deck-expand-label">全部顯示</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="swipe-deck-stage">
                <div class="swipe-deck" id="featuredLinksDeck" tabindex="0" role="region" aria-roledescription="carousel" aria-label="熱門連結滑動卡片堆疊">
                  <article class="swipe-deck-card" data-deck-index="0">
                    <div class="swipe-deck-media">
                      <img src="assets/images/link-cyut.jpg" alt="朝陽科技大學圖片" width="366" height="400" draggable="false">
                    </div>
                    <div class="swipe-deck-body">
                      <h3 class="font-serif h5 mb-0">
                        <a class="swipe-deck-title-link text-decoration-none" href="http://web.cyut.edu.tw/bin/home.php?Lang=zh-tw" target="_blank" rel="noopener noreferrer">朝陽科技大學</a>
                      </h3>
                      <ul class="swipe-deck-links list-unstyled mb-0">
                        <li><a class="link-editorial" href="https://www.facebook.com/cyut.edu/?hc_ref=ARRfAGmM0ig8HHhdH_xGx3rjTLX03-bnLxvW9cVWh0himTlo73Ql-_IWDoNBLpRMZHk" target="_blank" rel="noopener noreferrer">朝陽官方FB ${ICONS.external}</a></li>
                      </ul>
                    </div>
                  </article>

                  <article class="swipe-deck-card" data-deck-index="1">
                    <div class="swipe-deck-media">
                      <img src="assets/images/link-alumni.jpg" alt="朝陽校友會圖片" width="366" height="400" draggable="false">
                    </div>
                    <div class="swipe-deck-body">
                      <h3 class="font-serif h5 mb-0">
                        <a class="swipe-deck-title-link text-decoration-none" href="http://www.cyutalumni.com.tw/" target="_blank" rel="noopener noreferrer">朝陽校友會</a>
                      </h3>
                      <ul class="swipe-deck-links list-unstyled mb-0">
                        <li><a class="link-editorial" href="https://zh-tw.facebook.com/%E6%9C%9D%E9%99%BD%E7%A7%91%E6%8A%80%E5%A4%A7%E5%AD%B8%E6%A0%A1%E5%8F%8B%E6%9C%83-276735632507471/" target="_blank" rel="noopener noreferrer">校友FB ${ICONS.external}</a></li>
                      </ul>
                    </div>
                  </article>

                  <article class="swipe-deck-card" data-deck-index="2">
                    <div class="swipe-deck-media">
                      <img src="assets/images/link-moe.jpg" alt="教育部圖片" width="365" height="400" draggable="false">
                    </div>
                    <div class="swipe-deck-body">
                      <h3 class="font-serif h5 mb-0">
                        <a class="swipe-deck-title-link text-decoration-none" href="https://www.edu.tw/" target="_blank" rel="noopener noreferrer">教育部</a>
                      </h3>
                      <ul class="swipe-deck-links list-unstyled mb-0">
                        <li><a class="link-editorial" href="http://edu.law.moe.gov.tw/LawQuery.aspx" target="_blank" rel="noopener noreferrer">法令規章 ${ICONS.external}</a></li>
                        <li><a class="link-editorial" href="http://edu.law.moe.gov.tw/index.aspx" target="_blank" rel="noopener noreferrer">最新消息 ${ICONS.external}</a></li>
                      </ul>
                    </div>
                  </article>
                </div>

                <!-- Tablet & Mobile Pagination Dots matching hero carousel -->
                <div class="hero-pager-dots-row swipe-deck-dots-row d-flex d-lg-none">
                  <div class="hero-pager-dots swipe-deck-dots" id="featuredDeckDots" role="tablist" aria-label="熱門連結頁碼">
                    <span class="hero-pager-act" id="featuredDeckDotAct" aria-hidden="true"></span>
                    <button type="button" class="hero-pager-dot is-active" data-deck-dot="0" role="tab" aria-selected="true" aria-label="第 1 張：朝陽科技大學"></button>
                    <button type="button" class="hero-pager-dot" data-deck-dot="1" role="tab" aria-selected="false" aria-label="第 2 張：朝陽校友會"></button>
                    <button type="button" class="hero-pager-dot" data-deck-dot="2" role="tab" aria-selected="false" aria-label="第 3 張：教育部"></button>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>

          <!-- Right Institutional Directory Rail (hidden on mobile and tablet) -->
          <div class="col-12 col-lg-4 d-none d-lg-block">
            <div class="oat-panel mb-4" data-reveal>
              <div class="eyebrow-label mb-1">DOWNLOADS</div>
              <h2 class="font-serif h5 mb-2">常用表單下載</h2>
              <ul class="list-unstyled mb-0">
                <li class="py-2 border-top d-flex justify-content-between align-items-center">
                  <a class="text-decoration-none fw-medium" href="downloads-doc-format.html">文書格式</a>
                  <span class="font-mono-meta small text-muted">13 項</span>
                </li>
                <li class="py-2 border-top d-flex justify-content-between align-items-center">
                  <a class="text-decoration-none fw-medium" href="downloads-seal.html">印信管理相關表單</a>
                  <span class="font-mono-meta small text-muted">03 項</span>
                </li>
                <li class="py-2 border-top d-flex justify-content-between align-items-center">
                  <a class="text-decoration-none fw-medium" href="downloads-archive.html">檔案管理相關表單</a>
                  <span class="font-mono-meta small text-muted">02 項</span>
                </li>
                <li class="py-2 border-top d-flex justify-content-between align-items-center">
                  <a class="text-decoration-none fw-medium" href="downloads-proposal.html">會議提案相關表單</a>
                  <span class="font-mono-meta small text-muted">04 項</span>
                </li>
                <li class="py-2 border-top d-flex justify-content-between align-items-center gap-2">
                  <a class="text-decoration-none fw-medium" href="${data.standaloneFiles.ledBoardFormDoc.local}" target="_blank" rel="noopener noreferrer">電子看板播放申請表</a>
                  <span class="format-chip">DOC</span>
                </li>
              </ul>
            </div>

            <div class="oat-panel" data-reveal>
              <div class="eyebrow-label mb-1">CYUT REGULATIONS</div>
              <h2 class="font-serif h5 mb-2">全校法規查詢</h2>
              <ul class="list-unstyled mb-0">
                <li class="py-2 border-top">
                  <a class="text-decoration-none fw-medium d-flex justify-content-between align-items-center" href="https://cts.cyut.edu.tw/CTS0050/" target="_blank" rel="noopener noreferrer">
                    <span>訪客</span>
                    <span class="text-muted">${ICONS.external}</span>
                  </a>
                </li>
                <li class="py-2 border-top">
                  <a class="text-decoration-none fw-medium d-flex justify-content-between align-items-center" href="http://teacher.cyut.edu.tw/EmpMainPage.aspx" target="_blank" rel="noopener noreferrer">
                    <span>本校教職員</span>
                    <span class="text-muted">${ICONS.external}</span>
                  </a>
                </li>
                <li class="py-2 border-top">
                  <a class="text-decoration-none fw-medium d-flex justify-content-between align-items-center" href="gender-equity-laws.html">
                    <span>性平會法規</span>
                    <span class="text-muted">→</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  fs.writeFileSync(path.join(ROOT, 'index.html'), renderLayout({
    pageTitle: '秘書處',
    activeNav: 'home',
    activePage: 'index.html',
    sourceUrl: 'https://secret.cyut.edu.tw/index.php?Lang=zh-tw',
    bodyContent: body
  }), 'utf8');
}

/* ============================================================================
   2. MEETINGS LIST (meetings.html)
   ============================================================================ */
function buildMeetingsPage() {
  const meetingPdf = data.standaloneFiles.meetingSchedulePdf;
  const content = `
    <div class="section-header-bar mb-0">
      <div>
        <div class="eyebrow-label">02 ITEMS</div>
        <h2 class="section-heading">會議日程表</h2>
      </div>
      <a class="btn-paper btn-sm" href="downloads-proposal.html">前往會議提案相關表單 ${ICONS.arrowRight}</a>
    </div>
    <ul class="editorial-list">
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="articles/66156.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">115學年度第1學期法規小組會議召開日程表</div>
            <div class="editorial-row-meta">
              <span>會議資訊</span>
              <span class="format-chip">站內全文</span>
            </div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="${meetingPdf.local}" target="_blank" rel="noopener noreferrer">
          <div class="editorial-row-main">
            <div class="editorial-row-title">115學年度第1學期行政暨學術主管聯席會議、校務會議、校務工作研（檢）討會召開日程表</div>
            <div class="editorial-row-meta">
              <span>會議資訊</span>
              <span class="format-chip format-chip-pdf">PDF</span>
              <span class="font-mono-meta">${formatBytes(meetingPdf.size)}</span>
            </div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
    </ul>
  `;

  const body = renderInnerShell({
    breadcrumbs: [{ label: '首頁', href: 'index.html' }, { label: '會議資訊' }],
    eyebrow: 'MEETINGS',
    title: '會議資訊',
    sidebarTitle: '會議與表單',
    sidebarItems: [
      { label: '會議資訊', href: 'meetings.html' },
      { label: '會議提案相關表單', href: 'downloads-proposal.html' },
      { label: '全校法規', href: 'regulations.html' }
    ],
    activePage: 'meetings.html',
    contentHtml: content
  });

  fs.writeFileSync(path.join(ROOT, 'meetings.html'), renderLayout({
    pageTitle: '會議資訊',
    activeNav: '',
    activePage: 'meetings.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/403-1058-578-1.php?Lang=zh-tw',
    bodyContent: body
  }), 'utf8');
}

/* ============================================================================
   3. SECRETARY GENERAL PAGES (3 pages)
   ============================================================================ */
function buildSecretaryGeneralPages() {
  const sgSidebar = NAV_TREE[0].children;

  // Main SG page
  const mainContent = `
    ${renderSecretaryGeneralBlock('', true)}
    <div class="paper-card">
      <div class="eyebrow-label mb-1">SECRETARY CONTACT</div>
      <h2 class="font-serif h5 mb-3">秘書長室聯絡窗口</h2>
      <dl class="row g-2 mb-0">
        <dt class="col-sm-3 text-muted fw-normal">秘書</dt>
        <dd class="col-sm-9 mb-1">張筱筠</dd>
        <dt class="col-sm-3 text-muted fw-normal">分機</dt>
        <dd class="col-sm-9 mb-1 font-mono-meta">3014</dd>
        <dt class="col-sm-3 text-muted fw-normal">電子郵件</dt>
        <dd class="col-sm-9 mb-0"><a class="link-editorial" href="mailto:t2005151@cyut.edu.tw">t2005151@cyut.edu.tw</a></dd>
      </dl>
    </div>
  `;

  fs.writeFileSync(path.join(ROOT, 'secretary-general.html'), renderLayout({
    pageTitle: '秘書長',
    activeNav: 'secretary-general',
    activePage: 'secretary-general.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3844.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [{ label: '首頁', href: 'index.html' }, { label: '秘書長' }],
      eyebrow: 'SECRETARY GENERAL',
      title: '秘書長',
      sidebarTitle: '秘書長',
      sidebarItems: sgSidebar,
      activePage: 'secretary-general.html',
      contentHtml: mainContent
    })
  }), 'utf8');

  // Bio page (verbatim)
  const bioContent = `
    <div class="mb-4">
      <a class="btn-paper" href="secretary-general.html">${ICONS.arrowLeft} 返回秘書長專頁</a>
    </div>
    <p class="table-scroll-hint d-md-none">← 左右滑動檢視完整表格 →</p>
    <article class="reading-prose">
      ${data.secretaryGeneral.bioHtml}
    </article>
  `;

  fs.writeFileSync(path.join(ROOT, 'secretary-general-bio.html'), renderLayout({
    pageTitle: '學經歷與學術專長',
    activeNav: 'secretary-general',
    activePage: 'secretary-general-bio.html',
    sourceUrl: data.secretaryGeneral.bioSourceUrl,
    bodyContent: renderInnerShell({
      breadcrumbs: [
        { label: '首頁', href: 'index.html' },
        { label: '秘書長', href: 'secretary-general.html' },
        { label: '學經歷與學術專長' }
      ],
      eyebrow: 'SECRETARY GENERAL · BIOGRAPHY',
      title: '學經歷與學術專長',
      sidebarTitle: '秘書長',
      sidebarItems: sgSidebar,
      activePage: 'secretary-general-bio.html',
      contentHtml: bioContent
    })
  }), 'utf8');

  // Publications page (100% verbatim long-form reading)
  const pubContent = `
    <div class="d-flex flex-wrap gap-2 mb-4">
      <a class="btn-paper" href="secretary-general.html">${ICONS.arrowLeft} 返回秘書長專頁</a>
      <a class="btn-oat" href="secretary-general-bio.html">學經歷與學術專長</a>
    </div>
    <article class="reading-prose">
      ${data.secretaryGeneral.pubHtml}
    </article>
  `;

  fs.writeFileSync(path.join(ROOT, 'secretary-general-publications.html'), renderLayout({
    pageTitle: '研究成果及著作',
    activeNav: 'secretary-general',
    activePage: 'secretary-general-publications.html',
    sourceUrl: data.secretaryGeneral.pubSourceUrl,
    bodyContent: renderInnerShell({
      breadcrumbs: [
        { label: '首頁', href: 'index.html' },
        { label: '秘書長', href: 'secretary-general.html' },
        { label: '研究成果及著作' }
      ],
      eyebrow: 'SECRETARY GENERAL · PUBLICATIONS',
      title: '研究成果及著作',
      sidebarTitle: '秘書長',
      sidebarItems: sgSidebar,
      activePage: 'secretary-general-publications.html',
      contentHtml: pubContent
    })
  }), 'utf8');
}

/* ============================================================================
   4. ORGANIZATION PAGES (organization.html + 4 unit pages)
   ============================================================================ */
function buildOrganizationPages() {
  const orgSidebar = NAV_TREE[1].children;

  // Overview
  const overviewContent = `
    <div class="section-header-bar mb-0">
      <div>
        <div class="eyebrow-label">05 UNITS</div>
        <h2 class="section-heading">本處各組室與委員會</h2>
      </div>
    </div>
    <ul class="editorial-list">
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="org-admin.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">行政庶務組</div>
            <div class="editorial-row-meta"><span>秘書長及 6 位同仁</span><span class="font-mono-meta">分機 3011、3013–3016、3503–3504</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="org-document.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">文書議事組</div>
            <div class="editorial-row-meta"><span>4 位同仁</span><span class="font-mono-meta">分機 3731–3733、3735</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="org-public-affairs.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">公共事務組</div>
            <div class="editorial-row-meta"><span>2 位同仁</span><span class="font-mono-meta">分機 3017–3018</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="https://auditing.cyut.edu.tw/index.php" target="_blank" rel="noopener noreferrer">
          <div class="editorial-row-main">
            <div class="editorial-row-title">稽核組</div>
            <div class="editorial-row-meta"><span class="format-chip format-chip-ext">校內其他單位網站 ${ICONS.external}</span><span>auditing.cyut.edu.tw</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">↗</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="org-gender-equity.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">性別平等教育委員會</div>
            <div class="editorial-row-meta"><span>1 位同仁</span><span class="font-mono-meta">分機 3905</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
    </ul>
  `;

  fs.writeFileSync(path.join(ROOT, 'organization.html'), renderLayout({
    pageTitle: '組織編制',
    activeNav: 'organization',
    activePage: 'organization.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3061.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [{ label: '首頁', href: 'index.html' }, { label: '組織編制' }],
      eyebrow: 'ORGANIZATION',
      title: '組織編制',
      sidebarTitle: '組織編制',
      sidebarItems: orgSidebar,
      activePage: 'organization.html',
      contentHtml: overviewContent
    })
  }), 'utf8');

  // Each of the 4 internal units
  for (const unit of Object.values(ORG_UNITS)) {
    const membersHtml = unit.members.map((m) => `
      <article class="staff-card">
        <div class="row g-3">
          <div class="col-12 col-md-4">
            <span class="staff-role-tag">${esc(m.role)}</span>
            <h2 class="font-serif h4 mb-2">${esc(m.name)}</h2>
            <div class="small text-muted mb-1">電話：<span class="font-mono-meta text-dark">${esc(m.phone)}</span></div>
            <div class="small text-muted">E-mail：<a class="link-editorial" href="mailto:${esc(m.email)}">${esc(m.email)}</a></div>
          </div>
          <div class="col-12 col-md-8">
            <ul class="staff-duties">
              ${m.duties.map(d => `<li>${esc(d)}</li>`).join('')}
            </ul>
          </div>
        </div>
      </article>
    `).join('');

    const contentHtml = `
      ${unit.includeSG ? renderSecretaryGeneralBlock('', true) : ''}
      <div>${membersHtml}</div>
      ${unit.file === 'org-gender-equity.html' ? `
        <div class="mt-4 pt-3 border-top">
          <a class="btn-ink" href="gender-equity.html">前往性別平等教育委員會專區 ${ICONS.arrowRight}</a>
        </div>
      ` : ''}
    `;

    fs.writeFileSync(path.join(ROOT, unit.file), renderLayout({
      pageTitle: `${unit.title}｜組織編制`,
      activeNav: 'organization',
      activePage: unit.file,
      sourceUrl: unit.sourceUrl,
      bodyContent: renderInnerShell({
        breadcrumbs: [
          { label: '首頁', href: 'index.html' },
          { label: '組織編制', href: 'organization.html' },
          { label: unit.title }
        ],
        eyebrow: 'ORGANIZATION',
        title: unit.title,
        sidebarTitle: '組織編制',
        sidebarItems: orgSidebar,
        activePage: unit.file,
        contentHtml
      })
    }), 'utf8');
  }
}

/* ============================================================================
   5. REGULATIONS PAGE (regulations.html)
   ============================================================================ */
function buildRegulationsPage() {
  const content = `
    <div class="section-header-bar mb-0">
      <div>
        <div class="eyebrow-label">UNIVERSITY REGULATIONS</div>
        <h2 class="section-heading">全校法規查詢入口</h2>
      </div>
    </div>
    <ul class="editorial-list mb-4">
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="https://cts.cyut.edu.tw/CTS0050/" target="_blank" rel="noopener noreferrer">
          <div class="editorial-row-main">
            <div class="editorial-row-title">訪客</div>
            <div class="editorial-row-meta">
              <span class="font-mono-meta">cts.cyut.edu.tw/CTS0050/</span>
              <span class="format-chip format-chip-ext">校內系統 ${ICONS.external}</span>
            </div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">↗</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="http://teacher.cyut.edu.tw/EmpMainPage.aspx" target="_blank" rel="noopener noreferrer">
          <div class="editorial-row-main">
            <div class="editorial-row-title">本校教職員</div>
            <div class="editorial-row-meta">
              <span class="font-mono-meta">teacher.cyut.edu.tw/EmpMainPage.aspx</span>
              <span class="format-chip format-chip-ext">校內系統 ${ICONS.external}</span>
            </div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">↗</span>
        </a>
      </li>
    </ul>

    <div class="oat-panel">
      <div class="eyebrow-label mb-1">RELATED SECTION</div>
      <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
        <div>
          <div class="fw-semibold">法規提案與性別平等教育法規</div>
          <div class="small text-muted">若需下載法規提案格式或查閱性平會法規，可由下方入口前往。</div>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <a class="btn-oat" href="downloads-proposal.html">會議提案相關表單</a>
          <a class="btn-paper" href="gender-equity-laws.html">性平會法規</a>
        </div>
      </div>
    </div>
  `;

  fs.writeFileSync(path.join(ROOT, 'regulations.html'), renderLayout({
    pageTitle: '全校法規',
    activeNav: 'regulations',
    activePage: 'regulations.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3070.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [{ label: '首頁', href: 'index.html' }, { label: '全校法規' }],
      eyebrow: 'REGULATIONS',
      title: '全校法規',
      sidebarTitle: '法規與會議',
      sidebarItems: [
        { label: '全校法規', href: 'regulations.html' },
        { label: '會議資訊', href: 'meetings.html' },
        { label: '會議提案相關表單', href: 'downloads-proposal.html' },
        { label: '性平會法規', href: 'gender-equity-laws.html' }
      ],
      activePage: 'regulations.html',
      contentHtml: content
    })
  }), 'utf8');
}

/* ============================================================================
   6. GENDER EQUITY EDUCATION COMMITTEE (6 pages including 2-page pagination)
   ============================================================================ */
function buildGenderEquityPages() {
  const geSidebar = NAV_TREE[3].children;

  // 6a. Overview (gender-equity.html)
  const overviewHtml = `
    <div class="mb-5">
      <div class="section-header-bar">
        <div>
          <div class="eyebrow-label">LATEST ANNOUNCEMENTS</div>
          <h2 class="section-heading">性平會最新消息</h2>
        </div>
        <a class="link-editorial small" href="gender-equity-news.html">更多... ${ICONS.arrowRight}</a>
      </div>
      <ul class="editorial-list">
        ${GE_NEWS_SLUGS.slice(0, 4).map(s => renderArticleRow(s, '')).join('')}
      </ul>
    </div>

    <div class="section-header-bar mb-3">
      <div>
        <div class="eyebrow-label">COMMITTEE DIRECTORY</div>
        <h2 class="section-heading">委員會專區項目</h2>
      </div>
    </div>
    <div class="row g-3">
      <div class="col-12 col-sm-6">
        <a class="paper-card h-100 d-block text-decoration-none" href="gender-equity-laws.html">
          <div class="eyebrow-label mb-1">LAWS</div>
          <div class="font-serif h5 mb-1">法規</div>
          <div class="small text-muted">本校法規（5 件 PDF）與教育法規（6 項）</div>
        </a>
      </div>
      <div class="col-12 col-sm-6">
        <a class="paper-card h-100 d-block text-decoration-none" href="${data.standaloneFiles.geCommitteeMembersPdf.local}" target="_blank" rel="noopener noreferrer">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="eyebrow-label">MEMBERS</span>
            <span class="format-chip format-chip-pdf">PDF</span>
          </div>
          <div class="font-serif h5 mb-1">性別平等教育委員會委員</div>
          <div class="small text-muted font-mono-meta">${formatBytes(data.standaloneFiles.geCommitteeMembersPdf.size)}</div>
        </a>
      </div>
      <div class="col-12 col-sm-6">
        <a class="paper-card h-100 d-block text-decoration-none" href="gender-equity-plans.html">
          <div class="eyebrow-label mb-1">PLANS</div>
          <div class="font-serif h5 mb-1">性別平等教育實施計畫</div>
          <div class="small text-muted">113 學年度、112 學年度工作計畫及經費預算</div>
        </a>
      </div>
      <div class="col-12 col-sm-6">
        <a class="paper-card h-100 d-block text-decoration-none" href="gender-equity-downloads.html">
          <div class="eyebrow-label mb-1">FORMS</div>
          <div class="font-serif h5 mb-1">下載專區</div>
          <div class="small text-muted">申復申請書、檢舉申訴書、告知單、撤回申請書、委任書（5 項）</div>
        </a>
      </div>
    </div>
  `;

  fs.writeFileSync(path.join(ROOT, 'gender-equity.html'), renderLayout({
    pageTitle: '性別平等教育委員會',
    activeNav: 'gender-equity',
    activePage: 'gender-equity.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3077.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [{ label: '首頁', href: 'index.html' }, { label: '性別平等教育委員會' }],
      eyebrow: 'GENDER EQUITY EDUCATION COMMITTEE',
      title: '性別平等教育委員會',
      sidebarTitle: '性別平等教育委員會',
      sidebarItems: geSidebar,
      activePage: 'gender-equity.html',
      contentHtml: overviewHtml
    })
  }), 'utf8');

  // 6b. Laws (gender-equity-laws.html) — showcases db-tab-pill spring tab switcher!
  const lawsHtml = `
    <div class="mb-4">
      <div class="spring-tabs-wrap" data-spring-tabs="geLaws" role="tablist" aria-label="法規分類切換">
        <span class="spring-tab-pill" aria-hidden="true"></span>
        <button type="button" class="spring-tab-btn" role="tab" aria-selected="true" data-target-pane="paneSchoolLaws">本校法規（${GE_SCHOOL_LAWS.length}）</button>
        <button type="button" class="spring-tab-btn" role="tab" aria-selected="false" data-target-pane="paneEduLaws">教育法規（${GE_EDU_LAWS.length}）</button>
      </div>
    </div>

    <div id="paneSchoolLaws" data-tab-panel="geLaws" role="tabpanel">
      <div class="section-header-bar">
        <h2 class="section-heading">本校法規</h2>
        <span class="font-mono-meta small text-muted">05 PDF</span>
      </div>
      <ul class="editorial-list">
        ${GE_SCHOOL_LAWS.map(law => `
          <li class="editorial-list-item">
            <a class="editorial-row-link" href="${law.file.local}" target="_blank" rel="noopener noreferrer">
              <div class="editorial-row-main">
                <div class="editorial-row-title">${esc(law.title)}</div>
                <div class="editorial-row-meta">
                  <span class="format-chip format-chip-pdf">PDF</span>
                  <span class="font-mono-meta">${formatBytes(law.file.size)}</span>
                </div>
              </div>
              <span class="editorial-row-arrow" aria-hidden="true">→</span>
            </a>
          </li>
        `).join('')}
      </ul>
    </div>

    <div id="paneEduLaws" data-tab-panel="geLaws" role="tabpanel" class="d-none" hidden>
      <div class="section-header-bar">
        <h2 class="section-heading">教育法規</h2>
        <span class="font-mono-meta small text-muted">06 LINKS</span>
      </div>
      <ul class="editorial-list">
        ${GE_EDU_LAWS.map(law => `
          <li class="editorial-list-item">
            <a class="editorial-row-link" href="${law.url}" target="_blank" rel="noopener noreferrer">
              <div class="editorial-row-main">
                <div class="editorial-row-title">${esc(law.title)}</div>
                <div class="editorial-row-meta">
                  <span>全國法規資料庫</span>
                  <span class="format-chip format-chip-ext">站外連結 ${ICONS.external}</span>
                </div>
              </div>
              <span class="editorial-row-arrow" aria-hidden="true">↗</span>
            </a>
          </li>
        `).join('')}
      </ul>
    </div>
  `;

  fs.writeFileSync(path.join(ROOT, 'gender-equity-laws.html'), renderLayout({
    pageTitle: '法規｜性別平等教育委員會',
    activeNav: 'gender-equity',
    activePage: 'gender-equity-laws.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-6613.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [
        { label: '首頁', href: 'index.html' },
        { label: '性別平等教育委員會', href: 'gender-equity.html' },
        { label: '法規' }
      ],
      eyebrow: 'GENDER EQUITY · LAWS',
      title: '法規',
      sidebarTitle: '性別平等教育委員會',
      sidebarItems: geSidebar,
      activePage: 'gender-equity-laws.html',
      contentHtml: lawsHtml
    })
  }), 'utf8');

  // 6c. Implementation Plans (gender-equity-plans.html)
  const p113 = data.standaloneFiles.gePlan113Pdf;
  const p112 = data.standaloneFiles.gePlan112Pdf;
  const plansHtml = `
    <div class="section-header-bar">
      <h2 class="section-heading">性別平等教育工作計畫及經費預算</h2>
      <span class="font-mono-meta small text-muted">02 PDF</span>
    </div>
    <ul class="editorial-list">
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="${p113.local}" target="_blank" rel="noopener noreferrer">
          <div class="editorial-row-main">
            <div class="editorial-row-title">朝陽科技大學113學年度性別平等教育工作計畫及經費預算</div>
            <div class="editorial-row-meta"><span class="format-chip format-chip-pdf">PDF</span><span class="font-mono-meta">${formatBytes(p113.size)}</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="${p112.local}" target="_blank" rel="noopener noreferrer">
          <div class="editorial-row-main">
            <div class="editorial-row-title">朝陽科技大學112學年度性別平等教育工作計畫及經費預算</div>
            <div class="editorial-row-meta"><span class="format-chip format-chip-pdf">PDF</span><span class="font-mono-meta">${formatBytes(p112.size)}</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
    </ul>
  `;

  fs.writeFileSync(path.join(ROOT, 'gender-equity-plans.html'), renderLayout({
    pageTitle: '性別平等教育實施計畫｜性別平等教育委員會',
    activeNav: 'gender-equity',
    activePage: 'gender-equity-plans.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-6615.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [
        { label: '首頁', href: 'index.html' },
        { label: '性別平等教育委員會', href: 'gender-equity.html' },
        { label: '性別平等教育實施計畫' }
      ],
      eyebrow: 'GENDER EQUITY · PLANS',
      title: '性別平等教育實施計畫',
      sidebarTitle: '性別平等教育委員會',
      sidebarItems: geSidebar,
      activePage: 'gender-equity-plans.html',
      contentHtml: plansHtml
    })
  }), 'utf8');

  // 6d. News Page 1 (5 items) & Page 2 (2 items) — faithful to original RPage 2-page pagination!
  function buildGeNewsPage(pageNum, slugs, fileName, sourceUrl) {
    const startIdx = pageNum === 1 ? 1 : 6;
    const endIdx = pageNum === 1 ? 5 : 7;
    const html = `
      <div class="section-header-bar">
        <div>
          <div class="eyebrow-label">PAGE ${pageNum} OF 2</div>
          <h2 class="section-heading">性平會最新消息</h2>
        </div>
        <span class="font-mono-meta small text-muted">第 ${startIdx}–${endIdx} 則 ／ 共 7 則</span>
      </div>
      <ul class="editorial-list mb-4">
        ${slugs.map(s => renderArticleRow(s, '')).join('')}
      </ul>

      <nav aria-label="公告列表分頁" class="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <span class="small text-muted font-mono-meta">第 ${pageNum} 頁，共 2 頁</span>
        <ul class="pagination editorial-pagination mb-0">
          <li class="page-item${pageNum === 1 ? ' disabled' : ''}">
            <a class="page-link" href="gender-equity-news.html"${pageNum === 1 ? ' tabindex="-1" aria-disabled="true"' : ''}>上一頁</a>
          </li>
          <li class="page-item${pageNum === 1 ? ' active' : ''}">
            <a class="page-link" href="gender-equity-news.html"${pageNum === 1 ? ' aria-current="page"' : ''}>1</a>
          </li>
          <li class="page-item${pageNum === 2 ? ' active' : ''}">
            <a class="page-link" href="gender-equity-news-2.html"${pageNum === 2 ? ' aria-current="page"' : ''}>2</a>
          </li>
          <li class="page-item${pageNum === 2 ? ' disabled' : ''}">
            <a class="page-link" href="gender-equity-news-2.html"${pageNum === 2 ? ' tabindex="-1" aria-disabled="true"' : ''}>下一頁</a>
          </li>
        </ul>
      </nav>
    `;

    fs.writeFileSync(path.join(ROOT, fileName), renderLayout({
      pageTitle: pageNum === 1 ? '最新消息｜性別平等教育委員會' : '最新消息（第 2 頁）｜性別平等教育委員會',
      activeNav: 'gender-equity',
      activePage: 'gender-equity-news.html',
      sourceUrl,
      bodyContent: renderInnerShell({
        breadcrumbs: [
          { label: '首頁', href: 'index.html' },
          { label: '性別平等教育委員會', href: 'gender-equity.html' },
          { label: '最新消息' }
        ],
        eyebrow: 'GENDER EQUITY · ANNOUNCEMENTS',
        title: '最新消息',
        sidebarTitle: '性別平等教育委員會',
        sidebarItems: geSidebar,
        activePage: 'gender-equity-news.html',
        contentHtml: html
      })
    }), 'utf8');
  }

  buildGeNewsPage(1, GE_NEWS_SLUGS.slice(0, 5), 'gender-equity-news.html', 'https://secret.cyut.edu.tw/p/412-1058-6616.php?Lang=zh-tw');
  buildGeNewsPage(2, GE_NEWS_SLUGS.slice(5), 'gender-equity-news-2.html', 'https://secret.cyut.edu.tw/p/403-1058-1584-1.php?Lang=zh-tw');

  // 6e. Gender Equity Downloads (gender-equity-downloads.html)
  const geDlHtml = `
    <div class="section-header-bar">
      <h2 class="section-heading">性平會表單下載</h2>
      <span class="font-mono-meta small text-muted">05 FORMS</span>
    </div>
    <ul class="editorial-list">
      ${GE_DOWNLOAD_SLUGS.map(s => renderArticleRow(s, '')).join('')}
    </ul>
  `;

  fs.writeFileSync(path.join(ROOT, 'gender-equity-downloads.html'), renderLayout({
    pageTitle: '下載專區｜性別平等教育委員會',
    activeNav: 'gender-equity',
    activePage: 'gender-equity-downloads.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-6617.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [
        { label: '首頁', href: 'index.html' },
        { label: '性別平等教育委員會', href: 'gender-equity.html' },
        { label: '下載專區' }
      ],
      eyebrow: 'GENDER EQUITY · DOWNLOADS',
      title: '下載專區',
      sidebarTitle: '性別平等教育委員會',
      sidebarItems: geSidebar,
      activePage: 'gender-equity-downloads.html',
      contentHtml: geDlHtml
    })
  }), 'utf8');
}

/* ============================================================================
   7. DOWNLOADS PAGES (downloads.html + 4 category pages)
   ============================================================================ */
function buildDownloadPages() {
  const dlSidebar = NAV_TREE[4].children;
  const ledDoc = data.standaloneFiles.ledBoardFormDoc;

  // Overview
  const overviewHtml = `
    <div class="section-header-bar">
      <div>
        <div class="eyebrow-label">05 CATEGORIES</div>
        <h2 class="section-heading">表單與格式分類</h2>
      </div>
    </div>
    <ul class="editorial-list">
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="downloads-doc-format.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">文書格式</div>
            <div class="editorial-row-meta"><span>對外發文請逕至公文系統創稿</span><span class="font-mono-meta">13 項表單</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="downloads-seal.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">印信管理相關表單</div>
            <div class="editorial-row-meta"><span class="font-mono-meta">03 項表單</span><span class="format-chip format-chip-pdf">PDF</span><span class="format-chip">DOCX</span><span class="format-chip">ODT</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="downloads-archive.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">檔案管理相關表單</div>
            <div class="editorial-row-meta"><span class="font-mono-meta">02 項表單</span><span class="format-chip format-chip-pdf">PDF</span><span class="format-chip">DOCX</span><span class="format-chip">ODT</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="downloads-proposal.html">
          <div class="editorial-row-main">
            <div class="editorial-row-title">會議提案相關表單</div>
            <div class="editorial-row-meta"><span class="font-mono-meta">04 項表單</span><span class="format-chip">DOC / DOCX</span><span class="format-chip">ODT</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
      <li class="editorial-list-item">
        <a class="editorial-row-link" href="${ledDoc.local}" target="_blank" rel="noopener noreferrer">
          <div class="editorial-row-main">
            <div class="editorial-row-title">電子看板播放申請表</div>
            <div class="editorial-row-meta"><span class="format-chip">DOC</span><span class="font-mono-meta">${formatBytes(ledDoc.size)}</span></div>
          </div>
          <span class="editorial-row-arrow" aria-hidden="true">→</span>
        </a>
      </li>
    </ul>
  `;

  fs.writeFileSync(path.join(ROOT, 'downloads.html'), renderLayout({
    pageTitle: '資料下載',
    activeNav: 'downloads',
    activePage: 'downloads.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3066.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [{ label: '首頁', href: 'index.html' }, { label: '資料下載' }],
      eyebrow: 'DOWNLOADS',
      title: '資料下載',
      sidebarTitle: '資料下載',
      sidebarItems: dlSidebar,
      activePage: 'downloads.html',
      contentHtml: overviewHtml
    })
  }), 'utf8');

  const categories = [
    {
      file: 'downloads-doc-format.html',
      title: '文書格式',
      sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3067.php?Lang=zh-tw',
      notice: '對外發文請逕至公文系統創稿',
      slugs: DL_DOC_SLUGS
    },
    {
      file: 'downloads-seal.html',
      title: '印信管理相關表單',
      sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3820.php?Lang=zh-tw',
      notice: '',
      slugs: DL_SEAL_SLUGS
    },
    {
      file: 'downloads-archive.html',
      title: '檔案管理相關表單',
      sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3069.php?Lang=zh-tw',
      notice: '',
      slugs: DL_ARCHIVE_SLUGS
    },
    {
      file: 'downloads-proposal.html',
      title: '會議提案相關表單',
      sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3822.php?Lang=zh-tw',
      notice: '',
      slugs: DL_PROPOSAL_SLUGS
    }
  ];

  for (const cat of categories) {
    const html = `
      ${cat.notice ? `<div class="editorial-notice mb-4" role="note">${esc(cat.notice)}</div>` : ''}
      <div class="section-header-bar">
        <h2 class="section-heading">${esc(cat.title)}</h2>
        <span class="font-mono-meta small text-muted">${String(cat.slugs.length).padStart(2, '0')} ITEMS</span>
      </div>
      <ul class="editorial-list">
        ${cat.slugs.map(s => renderArticleRow(s, '')).join('')}
      </ul>
    `;

    fs.writeFileSync(path.join(ROOT, cat.file), renderLayout({
      pageTitle: `${cat.title}｜資料下載`,
      activeNav: 'downloads',
      activePage: cat.file,
      sourceUrl: cat.sourceUrl,
      bodyContent: renderInnerShell({
        breadcrumbs: [
          { label: '首頁', href: 'index.html' },
          { label: '資料下載', href: 'downloads.html' },
          { label: cat.title }
        ],
        eyebrow: 'DOWNLOADS',
        title: cat.title,
        sidebarTitle: '資料下載',
        sidebarItems: dlSidebar,
        activePage: cat.file,
        contentHtml: html
      })
    }), 'utf8');
  }
}

/* ============================================================================
   8. RELATED LINKS PAGES (links.html + links-official-doc.html)
   ============================================================================ */
function buildLinksPages() {
  const linksSidebar = NAV_TREE[5].children;

  const linksHtml = `
    <div class="section-header-bar">
      <h2 class="section-heading">相關連結清單</h2>
      <span class="font-mono-meta small text-muted">07 ITEMS</span>
    </div>
    <ul class="editorial-list">
      ${RELATED_LINKS.map(item => `
        <li class="editorial-list-item">
          <a class="editorial-row-link" href="${item.href}"${item.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>
            <div class="editorial-row-main">
              <div class="editorial-row-title">${esc(item.title)}</div>
              <div class="editorial-row-meta">
                <span>${esc(item.meta)}</span>
                ${item.external ? `<span class="format-chip format-chip-ext">站外連結 ${ICONS.external}</span>` : `<span class="format-chip">站內頁面</span>`}
              </div>
            </div>
            <span class="editorial-row-arrow" aria-hidden="true">${item.external ? '↗' : '→'}</span>
          </a>
        </li>
      `).join('')}
    </ul>
  `;

  fs.writeFileSync(path.join(ROOT, 'links.html'), renderLayout({
    pageTitle: '相關連結',
    activeNav: 'links',
    activePage: 'links.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3072.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [{ label: '首頁', href: 'index.html' }, { label: '相關連結' }],
      eyebrow: 'LINKS',
      title: '相關連結',
      sidebarTitle: '相關連結',
      sidebarItems: linksSidebar,
      activePage: 'links.html',
      contentHtml: linksHtml
    })
  }), 'utf8');

  const officialDocHtml = `
    <div class="mb-4">
      <a class="btn-paper" href="links.html">${ICONS.arrowLeft} 返回相關連結</a>
    </div>
    <div class="section-header-bar">
      <h2 class="section-heading">公文相關參考資源</h2>
      <span class="font-mono-meta small text-muted">04 LINKS</span>
    </div>
    <ul class="editorial-list">
      ${OFFICIAL_DOC_LINKS.map(item => `
        <li class="editorial-list-item">
          <a class="editorial-row-link" href="${item.href}" target="_blank" rel="noopener noreferrer">
            <div class="editorial-row-main">
              <div class="editorial-row-title">${esc(item.title)}</div>
              <div class="editorial-row-meta">
                <span>${esc(item.meta)}</span>
                <span class="format-chip format-chip-ext">站外連結 ${ICONS.external}</span>
              </div>
            </div>
            <span class="editorial-row-arrow" aria-hidden="true">↗</span>
          </a>
        </li>
      `).join('')}
    </ul>
  `;

  fs.writeFileSync(path.join(ROOT, 'links-official-doc.html'), renderLayout({
    pageTitle: '公文相關｜相關連結',
    activeNav: 'links',
    activePage: 'links-official-doc.html',
    sourceUrl: 'https://secret.cyut.edu.tw/p/412-1058-3857.php?Lang=zh-tw',
    bodyContent: renderInnerShell({
      breadcrumbs: [
        { label: '首頁', href: 'index.html' },
        { label: '相關連結', href: 'links.html' },
        { label: '公文相關' }
      ],
      eyebrow: 'LINKS · OFFICIAL DOCUMENTS',
      title: '公文相關',
      sidebarTitle: '相關連結',
      sidebarItems: linksSidebar,
      activePage: 'links-official-doc.html',
      contentHtml: officialDocHtml
    })
  }), 'utf8');
}

/* ============================================================================
   9. ALL 35 ARTICLE / FORM DETAIL PAGES (articles/<slug>.html)
   ============================================================================ */
function buildArticleDetailPages() {
  for (const [slug, art] of Object.entries(data.articles)) {
    // Determine parent nav & sidebar context so direct-URL entry shows exact unit!
    let activeNav = '';
    let sidebarTitle = '';
    let sidebarItems = [];
    let breadcrumbs = [{ label: '首頁', href: 'index.html' }];
    let activePage = '';

    if (art.section === 'meetings') {
      activeNav = '';
      sidebarTitle = '會議與表單';
      sidebarItems = [
        { label: '會議資訊', href: 'meetings.html' },
        { label: '會議提案相關表單', href: 'downloads-proposal.html' },
        { label: '全校法規', href: 'regulations.html' }
      ];
      activePage = 'meetings.html';
      breadcrumbs.push({ label: '會議資訊', href: 'meetings.html' }, { label: art.title });
    } else if (art.section.startsWith('gender-equity')) {
      activeNav = 'gender-equity';
      sidebarTitle = '性別平等教育委員會';
      sidebarItems = NAV_TREE[3].children;
      activePage = art.section === 'gender-equity-news' ? 'gender-equity-news.html' : 'gender-equity-downloads.html';
      breadcrumbs.push(
        { label: '性別平等教育委員會', href: 'gender-equity.html' },
        { label: art.section === 'gender-equity-news' ? '最新消息' : '下載專區', href: activePage },
        { label: art.title }
      );
    } else {
      activeNav = 'downloads';
      sidebarTitle = '資料下載';
      sidebarItems = NAV_TREE[4].children;
      activePage = `${art.section}.html`;
      breadcrumbs.push(
        { label: '資料下載', href: 'downloads.html' },
        { label: art.sectionTitle, href: activePage },
        { label: art.title }
      );
    }

    const bodySection = art.plainText
      ? `${art.bodyHtml.includes('editorial-table') ? '<p class="table-scroll-hint d-md-none">← 左右滑動檢視完整表格 →</p>' : ''}<article class="reading-prose mb-4">${art.bodyHtml}</article>`
      : '';

    const attachmentsSection = art.attachments.length > 0
      ? `
        <section class="attachment-panel" aria-labelledby="attachmentsHeading">
          <div class="d-flex justify-content-between align-items-baseline mb-3">
            <h2 class="font-serif h5 mb-0" id="attachmentsHeading">相關附件</h2>
            <span class="font-mono-meta small text-muted">${String(art.attachments.length).padStart(2, '0')} FILES</span>
          </div>
          <div>
            ${art.attachments.map(att => {
              const localHref = `../${att.localPath}`;
              const isPdf = att.ext === 'PDF';
              const actionText = isPdf ? '開啟 / 下載' : '下載檔案';
              return `
                <div class="attachment-row">
                  <div class="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                    <span class="${chipClass(att.ext)}">${esc(att.ext || 'FILE')}</span>
                    <span class="attachment-name">${esc(att.label)}</span>
                  </div>
                  <div class="d-flex align-items-center gap-2">
                    ${att.size ? `<span class="font-mono-meta small text-muted">${formatBytes(att.size)}</span>` : ''}
                    <a class="btn-oat btn-sm" href="${localHref}" target="_blank" rel="noopener noreferrer"${!isPdf ? ` download="${esc(att.label)}"` : ''}>
                      ${ICONS.download}
                      <span>${actionText}</span>
                    </a>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      `
      : '';

    const extraCrossLink = slug === '66156'
      ? `
        <div class="oat-panel mt-4">
          <div class="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
            <div>
              <div class="eyebrow-label mb-1">RELATED FORMS</div>
              <div class="fw-semibold">法規小組會議提案表與法規格式</div>
            </div>
            <a class="btn-ink" href="../downloads-proposal.html">前往會議提案相關表單 ${ICONS.arrowRight}</a>
          </div>
        </div>
      `
      : '';

    const bottomBackLink = art.plainText.length > 600
      ? `
      <div class="mt-5 pt-3 border-top">
        <a class="btn-oat" href="${art.backUrl}">${ICONS.arrowLeft} ${esc(art.backLabel)}</a>
      </div>`
      : '';

    const contentHtml = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-4 border-bottom">
        <a class="btn-paper" href="${art.backUrl}">${ICONS.arrowLeft} ${esc(art.backLabel)}</a>
        <a class="small text-muted text-decoration-none" href="${esc(art.sourceUrl)}" target="_blank" rel="noopener noreferrer">原站頁面 ${ICONS.external}</a>
      </div>

      ${bodySection}
      ${attachmentsSection}
      ${extraCrossLink}
      ${bottomBackLink}
    `;

    fs.writeFileSync(path.join(ROOT, 'articles', `${slug}.html`), renderLayout({
      pageTitle: `${art.title}｜${art.sectionTitle}`,
      activeNav,
      activePage,
      rootPrefix: '../',
      sourceUrl: art.sourceUrl,
      bodyContent: renderInnerShell({
        breadcrumbs,
        eyebrow: art.sectionTitle,
        title: art.title,
        sidebarTitle,
        sidebarItems,
        activePage,
        rootPrefix: '../',
        contentHtml
      })
    }), 'utf8');
  }
}

/* ============================================================================
   9b. MOTION & INTERACTIVE COMPONENTS GALLERY (motion.html)
   ============================================================================ */
function buildMotionPage() {
  const heroDemoSlides = data.banners.slice(0, 3);
  const heroDemoSlidesHtml = heroDemoSlides.map((b, i) => {
    const displaySrc = b.src.replace(/\.jpg$/i, '-display.jpg');
    const cleanAlt = b.alt.replace(/\s{2,}/g, ' ');
    const displayCaption = b.alt.replace(/\s{2,}/g, '\n');
    return `
    <div class="hero-pager-slide" data-caption="${esc(displayCaption)}" data-display-src="${displaySrc}" role="tabpanel" aria-label="第 ${i + 1} 張橫幅">
      <img class="hero-slide-img" src="${displaySrc}" alt="${esc(cleanAlt)}" width="2000" height="721" loading="eager" decoding="async" draggable="false">
    </div>
  `;
  }).join('');
  const heroDemoDotsHtml = heroDemoSlides.map((b, i) => `
    <button type="button" class="hero-pager-dot" role="tab" data-slide-index="${i}" aria-selected="${i === 0 ? 'true' : 'false'}" aria-label="切換至第 ${i + 1} 張橫幅：${esc(b.alt)}"></button>
  `).join('');

  const renderCard = ({
    id,
    category,
    title,
    techs = [],
    stageHtml = '',
    stageClass = ''
  }) => `
    <article class="motion-spec-card" data-motion-card="${esc(id)}" data-category="${esc(category)}">
      <div class="motion-stage${stageClass ? ` ${stageClass}` : ''}" data-motion-stage="${esc(id)}">
        ${stageHtml}
      </div>
      <div class="motion-card-meta">
        <h2 class="motion-card-title">${esc(title)}</h2>
        <div class="motion-spec-tags" aria-label="使用技術">
          ${techs.map(t => `<span class="motion-tech-chip font-mono-meta">${esc(t)}</span>`).join('')}
        </div>
      </div>
    </article>
  `;

  const bodyContent = `
    <section class="page-header-band">
      <div class="container-xl">
        <nav aria-label="目前位置">
          <ol class="breadcrumb editorial-breadcrumb">
            <li class="breadcrumb-item"><a href="index.html">首頁</a></li>
            <li class="breadcrumb-item active" aria-current="page">動態效果</li>
          </ol>
        </nav>
        <div class="eyebrow-label mb-1">MOTION & INTERACTIONS</div>
        <h1 class="page-title mb-0">動態效果</h1>
      </div>
    </section>

    <section class="py-4 py-lg-5">
      <div class="container-xl">
        <div class="motion-filter-bar mb-4">
          <div class="spring-tabs-wrap" id="motionFilterTabs" data-spring-tabs="motionGalleryFilter" role="tablist" aria-label="動態效果分類篩選">
            <span class="spring-tab-pill" aria-hidden="true"></span>
            <button type="button" class="spring-tab-btn" role="tab" aria-selected="true" data-filter-cat="all">全部</button>
            <button type="button" class="spring-tab-btn" role="tab" aria-selected="false" data-filter-cat="spring">彈簧動效</button>
            <button type="button" class="spring-tab-btn" role="tab" aria-selected="false" data-filter-cat="scroll">捲動與載入</button>
            <button type="button" class="spring-tab-btn" role="tab" aria-selected="false" data-filter-cat="menu">選單與列表</button>
          </div>
        </div>

        <div class="motion-gallery-grid" id="motionGalleryGrid">
          ${renderCard({
            id: 'hero-carousel',
            category: 'spring',
            title: '橫幅輪播',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-hero',
            stageHtml: `
              <div class="hero-pager-slot motion-hero-demo" id="heroPagerSlot">
                <div class="hero-zoom-backdrop" id="heroZoomBackdrop" aria-hidden="true"></div>
                <div class="hero-pager-wrap" id="heroPager">
                  <div class="hero-pager-view" id="heroPagerView" role="region" aria-roledescription="carousel" aria-label="橫幅輪播示範">
                    <div class="hero-pager-strip" id="heroPagerStrip">
                      ${heroDemoSlidesHtml}
                    </div>
                    <button type="button" class="hero-inspect-btn" id="heroInspectBtn" aria-expanded="false" aria-label="放大檢視此橫幅">
                      <span class="hero-inspect-icon-expand">${ICONS.expand}</span>
                      <span class="hero-inspect-icon-collapse">${ICONS.compress}</span>
                      <span class="hero-inspect-label">檢視</span>
                    </button>
                  </div>
                  <div class="hero-pager-dots-row">
                    <div class="hero-pager-dots" id="heroPagerDots" role="tablist" aria-label="輪播頁碼">
                      <span class="hero-pager-act" id="heroPagerAct" aria-hidden="true"></span>
                      ${heroDemoDotsHtml}
                    </div>
                  </div>
                </div>
              </div>
            `
          })}

          ${renderCard({
            id: 'tabs',
            category: 'spring',
            title: '滑動分頁',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-center',
            stageHtml: `
              <div class="spring-tabs-wrap" id="demoSpringTabs" data-spring-tabs="motionDemoTabs" role="tablist" aria-label="滑動分頁示範">
                <span class="spring-tab-pill" aria-hidden="true"></span>
                <button type="button" class="spring-tab-btn" role="tab" aria-selected="true">總覽</button>
                <button type="button" class="spring-tab-btn" role="tab" aria-selected="false">公告</button>
                <button type="button" class="spring-tab-btn" role="tab" aria-selected="false">表單</button>
              </div>
            `
          })}

          ${renderCard({
            id: 'navbar-line',
            category: 'spring',
            title: '導覽列底線',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-center',
            stageHtml: `
              <div class="demo-nav-stage">
                <div class="demo-nav-wrap" id="demoNavWrap" role="tablist" aria-label="導覽列底線示範">
                  <button type="button" class="demo-nav-item is-active" role="tab" aria-selected="true">秘書長</button>
                  <button type="button" class="demo-nav-item" role="tab" aria-selected="false">組織編制</button>
                  <button type="button" class="demo-nav-item" role="tab" aria-selected="false">全校法規</button>
                  <span class="demo-nav-underline" id="demoNavUnderline" aria-hidden="true"></span>
                </div>
              </div>
            `
          })}

          ${renderCard({
            id: 'sidebar-pill',
            category: 'spring',
            title: '側欄選單',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-center',
            stageHtml: `
              <div class="demo-sidebar-nav demo-sidebar-solo" id="demoSidebarNav" role="tablist" aria-label="側欄選單示範">
                <span class="demo-sidebar-pill" id="demoSidebarPill" aria-hidden="true"></span>
                <button type="button" class="demo-sidebar-btn is-active" role="tab" aria-selected="true" data-demo-sb="0">行政庶務組</button>
                <button type="button" class="demo-sidebar-btn" role="tab" aria-selected="false" data-demo-sb="1">文書議事組</button>
                <button type="button" class="demo-sidebar-btn" role="tab" aria-selected="false" data-demo-sb="2">公共事務組</button>
              </div>
            `
          })}

          ${renderCard({
            id: 'swipe-deck',
            category: 'spring',
            title: '卡片堆疊',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-center',
            stageHtml: `
              <div class="featured-links-integrated motion-deck-demo" id="featuredLinksSection">
                <div class="swipe-deck-stage">
                  <div class="swipe-deck" id="featuredLinksDeck" tabindex="0" role="region" aria-roledescription="carousel" aria-label="卡片堆疊示範">
                    <article class="swipe-deck-card" data-deck-index="0">
                      <div class="swipe-deck-media">
                        <img src="assets/images/link-cyut.jpg" alt="朝陽科技大學圖片" width="366" height="400" draggable="false">
                      </div>
                      <div class="swipe-deck-body">
                        <h3 class="font-serif h6 mb-0">
                          <a class="swipe-deck-title-link text-decoration-none" href="#featuredLinksDeck" data-demo-noop="1">朝陽科技大學</a>
                        </h3>
                        <ul class="swipe-deck-links list-unstyled mb-0">
                          <li><a class="link-editorial" href="#featuredLinksDeck" data-demo-noop="1">朝陽官方FB</a></li>
                        </ul>
                      </div>
                    </article>

                    <article class="swipe-deck-card" data-deck-index="1">
                      <div class="swipe-deck-media">
                        <img src="assets/images/link-alumni.jpg" alt="朝陽校友會圖片" width="366" height="400" draggable="false">
                      </div>
                      <div class="swipe-deck-body">
                        <h3 class="font-serif h6 mb-0">
                          <a class="swipe-deck-title-link text-decoration-none" href="#featuredLinksDeck" data-demo-noop="1">朝陽校友會</a>
                        </h3>
                        <ul class="swipe-deck-links list-unstyled mb-0">
                          <li><a class="link-editorial" href="#featuredLinksDeck" data-demo-noop="1">校友FB</a></li>
                        </ul>
                      </div>
                    </article>

                    <article class="swipe-deck-card" data-deck-index="2">
                      <div class="swipe-deck-media">
                        <img src="assets/images/link-moe.jpg" alt="教育部圖片" width="365" height="400" draggable="false">
                      </div>
                      <div class="swipe-deck-body">
                        <h3 class="font-serif h6 mb-0">
                          <a class="swipe-deck-title-link text-decoration-none" href="#featuredLinksDeck" data-demo-noop="1">教育部</a>
                        </h3>
                        <ul class="swipe-deck-links list-unstyled mb-0">
                          <li><a class="link-editorial" href="#featuredLinksDeck" data-demo-noop="1">法令規章</a></li>
                        </ul>
                      </div>
                    </article>
                  </div>
                </div>
              </div>
            `
          })}

          ${renderCard({
            id: 'shrinking-header',
            category: 'scroll',
            title: '捲動縮小頁首',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-flush',
            stageHtml: `
              <div class="stage-scroll" id="demoHeaderViewport" tabindex="0" aria-label="捲動縮小頁首示範">
                <div class="stage-shd" id="demoMiniHeader">
                  <span class="stage-shd-logo">CYUT</span>
                  <span class="stage-shd-nav" aria-hidden="true"><i></i><i></i><i></i></span>
                </div>
                <div class="stage-bento">
                  <div class="stage-bento-hero">
                    <span class="skel-pill w-28"></span>
                    <span class="skel-line w-62"></span>
                    <span class="skel-line w-44"></span>
                  </div>
                  <div class="stage-bento-card">
                    <span class="skel-line w-55"></span>
                    <span class="skel-line w-85"></span>
                  </div>
                  <div class="stage-bento-card">
                    <span class="skel-line w-48"></span>
                    <span class="skel-line w-78"></span>
                  </div>
                  <div class="stage-bento-card stage-bento-wide">
                    <span class="skel-line w-40"></span>
                    <span class="skel-line w-90"></span>
                    <span class="skel-line w-68"></span>
                  </div>
                  <div class="stage-bento-card">
                    <span class="skel-line w-60"></span>
                    <span class="skel-line w-82"></span>
                  </div>
                  <div class="stage-bento-card">
                    <span class="skel-line w-50"></span>
                    <span class="skel-line w-74"></span>
                  </div>
                </div>
              </div>
            `
          })}

          ${renderCard({
            id: 'reading-ring',
            category: 'scroll',
            title: '閱讀進度按鈕',
            techs: ['HTML', 'CSS', 'SVG', 'JavaScript'],
            stageClass: 'motion-stage-flush',
            stageHtml: `
              <div class="stage-scroll" id="demoRingViewport" tabindex="0" aria-label="閱讀進度按鈕示範">
                <div class="stage-article">
                  <div class="stage-article-kicker font-mono-meta">OFFICE OF SECRETARIAT</div>
                  <div class="stage-article-title">閱讀進度</div>
                  <div class="stage-article-para" aria-hidden="true">
                    <span class="skel-line w-100"></span>
                    <span class="skel-line w-88"></span>
                    <span class="skel-line w-64"></span>
                  </div>
                  <div class="stage-article-para" aria-hidden="true">
                    <span class="skel-line w-96"></span>
                    <span class="skel-line w-100"></span>
                    <span class="skel-line w-72"></span>
                  </div>
                  <div class="stage-article-para" aria-hidden="true">
                    <span class="skel-line w-92"></span>
                    <span class="skel-line w-84"></span>
                    <span class="skel-line w-58"></span>
                  </div>
                  <div class="stage-article-para" aria-hidden="true">
                    <span class="skel-line w-100"></span>
                    <span class="skel-line w-78"></span>
                    <span class="skel-line w-52"></span>
                  </div>
                  <div class="stage-article-para" aria-hidden="true">
                    <span class="skel-line w-94"></span>
                    <span class="skel-line w-66"></span>
                  </div>
                </div>
              </div>
              <button type="button" class="stage-ring-btn" id="demoRingBtn" aria-label="返回示範頂部">
                <svg class="stage-ring-svg" viewBox="0 0 56 56" aria-hidden="true">
                  <circle class="stage-ring-bg" cx="28" cy="28" r="25"></circle>
                  <circle class="stage-ring-track" cx="28" cy="28" r="25"></circle>
                  <circle class="stage-ring-arc" id="demoRingArc" cx="28" cy="28" r="25"></circle>
                </svg>
                ${ICONS.arrowUp}
              </button>
            `
          })}

          ${renderCard({
            id: 'scroll-reveal',
            category: 'scroll',
            title: '捲動淡入',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-flush',
            stageHtml: `
              <div class="stage-pbar" aria-hidden="true"><i id="demoRevealPbar"></i></div>
              <div class="stage-scroll" id="demoRevealViewport" tabindex="0" aria-label="捲動淡入示範">
                <div class="stage-reveal-stream">
                  <div class="stage-reveal-card is-revealed">
                    <span class="stage-reveal-num font-mono-meta">01</span>
                    <div class="stage-reveal-lines" aria-hidden="true">
                      <span class="skel-line w-46 skel-strong"></span>
                      <span class="skel-line w-82"></span>
                    </div>
                  </div>
                  <div class="stage-reveal-card is-revealed">
                    <span class="stage-reveal-num font-mono-meta">02</span>
                    <div class="stage-reveal-lines" aria-hidden="true">
                      <span class="skel-line w-52 skel-strong"></span>
                      <span class="skel-line w-76"></span>
                    </div>
                  </div>
                  <div class="stage-reveal-card" data-demo-reveal>
                    <span class="stage-reveal-num font-mono-meta">03</span>
                    <div class="stage-reveal-lines" aria-hidden="true">
                      <span class="skel-line w-44 skel-strong"></span>
                      <span class="skel-line w-88"></span>
                    </div>
                  </div>
                  <div class="stage-reveal-card" data-demo-reveal>
                    <span class="stage-reveal-num font-mono-meta">04</span>
                    <div class="stage-reveal-lines" aria-hidden="true">
                      <span class="skel-line w-58 skel-strong"></span>
                      <span class="skel-line w-72"></span>
                    </div>
                  </div>
                  <div class="stage-reveal-card" data-demo-reveal>
                    <span class="stage-reveal-num font-mono-meta">05</span>
                    <div class="stage-reveal-lines" aria-hidden="true">
                      <span class="skel-line w-48 skel-strong"></span>
                      <span class="skel-line w-80"></span>
                    </div>
                  </div>
                </div>
              </div>
            `
          })}

          ${renderCard({
            id: 'loading-bar',
            category: 'scroll',
            title: '載入進度條',
            techs: ['HTML', 'CSS', 'JavaScript'],
            stageClass: 'motion-stage-flush stage-flush-col',
            stageHtml: `
              <div class="demo-progress-track" aria-hidden="true">
                <div class="demo-progress-fill" id="demoProgressFill"></div>
              </div>
              <div class="stage-load-body">
                <div class="stage-load-skel" aria-hidden="true">
                  <span class="skel-line w-38"></span>
                  <span class="skel-line w-68"></span>
                </div>
                <button type="button" class="btn-ink btn-sm stage-load-btn" id="demoTopProgressBtn">載入</button>
              </div>
            `
          })}

          ${renderCard({
            id: 'list-hover',
            category: 'menu',
            title: '清單滑過高亮',
            techs: ['HTML', 'CSS'],
            stageClass: 'motion-stage-center',
            stageHtml: `
              <div class="stage-list-card" id="demoListCard">
                <ul class="editorial-list stage-editorial-list">
                  <li class="editorial-list-item">
                    <a class="editorial-row-link" href="#demoListCard" data-demo-noop="1">
                      <div class="editorial-row-main">
                        <div class="editorial-row-title">法規小組會議召開日程表</div>
                        <div class="editorial-row-meta"><span>會議資訊</span></div>
                      </div>
                      <span class="editorial-row-arrow" aria-hidden="true">→</span>
                    </a>
                  </li>
                  <li class="editorial-list-item">
                    <a class="editorial-row-link" href="#demoListCard" data-demo-noop="1">
                      <div class="editorial-row-main">
                        <div class="editorial-row-title">文書格式常用表單下載</div>
                        <div class="editorial-row-meta"><span class="format-chip format-chip-pdf">PDF</span></div>
                      </div>
                      <span class="editorial-row-arrow" aria-hidden="true">→</span>
                    </a>
                  </li>
                  <li class="editorial-list-item">
                    <a class="editorial-row-link" href="#demoListCard" data-demo-noop="1">
                      <div class="editorial-row-main">
                        <div class="editorial-row-title">印信管理申請相關表單</div>
                        <div class="editorial-row-meta"><span class="format-chip">DOC</span></div>
                      </div>
                      <span class="editorial-row-arrow" aria-hidden="true">→</span>
                    </a>
                  </li>
                </ul>
              </div>
            `
          })}

          ${renderCard({
            id: 'search-modal',
            category: 'menu',
            title: '即時搜尋彈窗',
            techs: ['HTML', 'CSS', 'JavaScript', 'Bootstrap 5'],
            stageClass: 'motion-stage-flush stage-flush-col',
            stageHtml: `
              <div class="stage-overlay-host" id="demoSearchFrame">
                <div class="stage-mini-bar">
                  <span class="stage-bar-logo">CYUT</span>
                  <button type="button" class="stage-search-btn" id="demoOpenSearchBtn" aria-label="開啟搜尋">${ICONS.search}</button>
                </div>
                <div class="stage-bg-skel" aria-hidden="true">
                  <span class="skel-pill w-28"></span>
                  <span class="skel-line w-68"></span>
                  <span class="skel-line w-90"></span>
                  <span class="skel-line w-54"></span>
                  <div class="stage-bg-cards">
                    <span></span><span></span>
                  </div>
                </div>
                <div class="stage-modal-backdrop" id="demoSearchBackdrop" aria-hidden="true">
                  <div class="stage-modal-dialog" role="dialog" aria-label="秘書處站內搜尋示範">
                    <div class="stage-modal-head">
                      <span class="stage-modal-title">秘書處站內搜尋</span>
                      <button type="button" class="stage-close-btn" id="demoCloseSearchBtn" aria-label="關閉搜尋">×</button>
                    </div>
                    <div class="stage-modal-body">
                      <input type="search" class="stage-search-field" id="demoSearchInput" placeholder="輸入關鍵字">
                      <ul class="stage-search-results" id="demoSearchResults"></ul>
                    </div>
                  </div>
                </div>
              </div>
            `
          })}

          ${renderCard({
            id: 'menu-drawer',
            category: 'menu',
            title: '懸停選單與抽屜',
            techs: ['HTML', 'CSS', 'JavaScript', 'Bootstrap 5'],
            stageClass: 'motion-stage-flush stage-flush-col',
            stageHtml: `
              <div class="stage-overlay-host" id="demoDrawerFrame">
                <div class="stage-mini-bar">
                  <div class="brand-dropdown stage-brand-dd" id="demoBrandDd">
                    <button type="button" class="stage-menu-trigger" id="demoMenuBtn">選單</button>
                    <ul class="brand-dropdown-menu stage-dd-menu" role="menu" aria-label="快速連結示範">
                      <li role="none"><a class="brand-dropdown-item" role="menuitem" href="#demoDrawerFrame" data-demo-noop="1"><span>回朝陽首頁</span><span class="brand-dropdown-icon">${ICONS.external}</span></a></li>
                      <li role="none"><a class="brand-dropdown-item" role="menuitem" href="#demoDrawerFrame" data-demo-noop="1"><span>聯絡我們</span><span class="brand-dropdown-icon">${ICONS.mail}</span></a></li>
                      <li role="none"><a class="brand-dropdown-item" role="menuitem" href="#demoDrawerFrame" data-demo-noop="1"><span>動態效果</span><span class="brand-dropdown-icon">${ICONS.layers}</span></a></li>
                    </ul>
                  </div>
                  <button type="button" class="stage-icon-btn" id="demoOpenDrawerBtn" aria-label="開啟側邊抽屜">${ICONS.menu}</button>
                </div>
                <div class="stage-bg-skel" aria-hidden="true">
                  <span class="skel-pill w-28"></span>
                  <span class="skel-line w-62"></span>
                  <span class="skel-line w-86"></span>
                  <span class="skel-line w-48"></span>
                  <div class="stage-bg-cards">
                    <span></span><span></span>
                  </div>
                </div>
                <div class="stage-drawer-backdrop" id="demoDrawerBackdrop" aria-hidden="true"></div>
                <aside class="stage-drawer-panel" id="demoDrawerPanel" aria-label="側邊抽屜示範" aria-hidden="true">
                  <div class="stage-drawer-head">
                    <span class="stage-drawer-title">導覽選單</span>
                    <button type="button" class="stage-close-btn" id="demoCloseDrawerBtn" aria-label="關閉抽屜">×</button>
                  </div>
                  <div class="stage-drawer-body">
                    <div class="stage-drawer-group is-open" id="demoDrawerGroup1">
                      <button type="button" class="stage-drawer-group-btn" aria-expanded="true"><span>組織編制</span><span class="stage-drawer-chev">▾</span></button>
                      <ul class="stage-drawer-sub">
                        <li><a href="#demoDrawerFrame" data-demo-noop="1">行政庶務組</a></li>
                        <li><a href="#demoDrawerFrame" data-demo-noop="1">文書議事組</a></li>
                        <li><a href="#demoDrawerFrame" data-demo-noop="1">公共事務組</a></li>
                      </ul>
                    </div>
                    <div class="stage-drawer-group" id="demoDrawerGroup2">
                      <button type="button" class="stage-drawer-group-btn" aria-expanded="false"><span>資料下載</span><span class="stage-drawer-chev">▾</span></button>
                      <ul class="stage-drawer-sub">
                        <li><a href="#demoDrawerFrame" data-demo-noop="1">文書格式</a></li>
                        <li><a href="#demoDrawerFrame" data-demo-noop="1">印信管理相關表單</a></li>
                      </ul>
                    </div>
                  </div>
                </aside>
              </div>
            `
          })}
        </div>
      </div>
    </section>
  `;

  fs.writeFileSync(path.join(ROOT, 'motion.html'), renderLayout({
    pageTitle: '動態效果',
    activeNav: '',
    activePage: 'motion.html',
    sourceUrl: data.sourceBase,
    bodyContent
  }), 'utf8');
}

/* ============================================================================
   10. CLIENT-SIDE SEARCH INDEX (js/search-index.js)
   ============================================================================ */
function buildSearchIndex() {
  const items = [
    { title: '115學年度第1學期法規小組會議召開日程表', section: '會議資訊', url: 'articles/66156.html', keywords: '法規小組 會議 召開 日程表 115 行政大樓' },
    { title: '115學年度第1學期行政暨學術主管聯席會議、校務會議、校務工作研（檢）討會召開日程表', section: '會議資訊', url: data.standaloneFiles.meetingSchedulePdf.local, badge: 'PDF', external: false, keywords: '行政會議 校務會議 學術主管 日程表 115' },
    { title: '秘書長：廖經芳 博士', section: '秘書長', url: 'secretary-general.html', keywords: '廖經芳 助理副校長 秘書長 A-306.1 3011 張筱筠 3014' },
    { title: '學經歷與學術專長', section: '秘書長', url: 'secretary-general-bio.html', keywords: '學歷 經歷 學術專長 廖經芳 Michigan 工業工程' },
    { title: '研究成果及著作', section: '秘書長', url: 'secretary-general-publications.html', keywords: '期刊論文 研究成果 著作 廖經芳' },
    { title: '組織編制', section: '組織編制', url: 'organization.html', keywords: '行政庶務組 文書議事組 公共事務組 稽核組 性別平等教育委員會' },
    { title: '行政庶務組', section: '組織編制', url: 'org-admin.html', keywords: '郭士綸 張筱筠 楊慧苑 呂海芬 張永村 黃家珍 內部控制 校長室 副校長室' },
    { title: '文書議事組', section: '組織編制', url: 'org-document.html', keywords: '張菁玲 廖梓妍 陳玲君 張瀞文 印信 公文 檔案 校務會議 行政會議' },
    { title: '公共事務組', section: '組織編制', url: 'org-public-affairs.html', keywords: '王藍瑩 李沂穎 新聞 媒體 電子看板 社群 校慶 勸募' },
    { title: '性別平等教育委員會（組織編制）', section: '組織編制', url: 'org-gender-equity.html', keywords: '易秉諒 3905 性別平等教育 勞工代表' },
    { title: '全校法規', section: '全校法規', url: 'regulations.html', keywords: '法規 訪客 本校教職員 CTS0050' },
    { title: '性別平等教育委員會專區', section: '性別平等教育委員會', url: 'gender-equity.html', keywords: '性平會 最新消息 法規 委員 實施計畫 下載' },
    { title: '性別平等教育委員會－法規', section: '性別平等教育委員會', url: 'gender-equity-laws.html', keywords: '本校法規 教育法規 性別平等教育法 性騷擾防治法' },
    { title: '性別平等教育委員會委員', section: '性別平等教育委員會', url: data.standaloneFiles.geCommitteeMembersPdf.local, badge: 'PDF', keywords: '委員名單 性平會' },
    { title: '性別平等教育實施計畫（113、112學年度）', section: '性別平等教育委員會', url: 'gender-equity-plans.html', badge: 'PDF', keywords: '工作計畫 經費預算 113學年度 112學年度' },
    { title: '性平會最新消息（第 1 頁）', section: '性別平等教育委員會', url: 'gender-equity-news.html', keywords: '公告 會議紀錄 學生提案 指引' },
    { title: '性平會最新消息（第 2 頁）', section: '性別平等教育委員會', url: 'gender-equity-news-2.html', keywords: '跟蹤騷擾 性騷擾防治措施 申訴 裁處流程' },
    { title: '性平會下載專區', section: '性別平等教育委員會', url: 'gender-equity-downloads.html', keywords: '申復 檢舉申訴 告知單 撤回 委任書' },
    { title: '資料下載總覽', section: '資料下載', url: 'downloads.html', keywords: '表單 格式 申請書 下載' },
    { title: '文書格式（13 項）', section: '資料下載', url: 'downloads-doc-format.html', keywords: '簽 便簽 簽稿會核單 書函 開會通知單 通知 通告 聘書 聘函 獎狀 感謝狀 證明書' },
    { title: '印信管理相關表單（3 項）', section: '資料下載', url: 'downloads-seal.html', keywords: '用印 印信 戳章 學生教務文件' },
    { title: '檔案管理相關表單（2 項）', section: '資料下載', url: 'downloads-archive.html', keywords: '調案單 檔案分類表' },
    { title: '會議提案相關表單（4 項）', section: '資料下載', url: 'downloads-proposal.html', keywords: '行政會議 校務會議 法規小組 提案表 法規格式 對照表' },
    { title: '電子看板播放申請表', section: '資料下載', url: data.standaloneFiles.ledBoardFormDoc.local, badge: 'DOC', keywords: '電子看板 播放 申請表' },
    { title: '相關連結', section: '相關連結', url: 'links.html', keywords: '公文相關 全國法規資料庫 檔案管理局 台中市政府 紀念品申請系統' },
    { title: '公文相關', section: '相關連結', url: 'links-official-doc.html', keywords: '文書處理手冊 公文程式條例 橫式書寫數字 國語辭典' },
    { title: '動態效果', section: '網站元件', url: 'motion.html', keywords: '動態效果 互動元件 彈簧 動畫 Motion Library Bootstrap 輪播 分頁 進度條 搜尋 取消動畫' }
  ];

  // Add all 35 detail articles & forms
  for (const [slug, art] of Object.entries(data.articles)) {
    if (slug === '66156') continue; // already first
    const exts = [...new Set(art.attachments.map(a => a.ext).filter(Boolean))];
    items.push({
      title: art.title,
      section: art.sectionTitle,
      url: `articles/${slug}.html`,
      badge: exts[0] || '',
      keywords: `${art.attachments.map(a => a.label).join(' ')} ${art.plainText.slice(0, 120)}`
    });
  }

  // Add school gender equity laws
  for (const law of GE_SCHOOL_LAWS) {
    items.push({
      title: law.title,
      section: '性平會・本校法規',
      url: law.file.local,
      badge: 'PDF',
      keywords: '性平法規 設置要點 防治規定'
    });
  }

  fs.writeFileSync(
    path.join(ROOT, 'js/search-index.js'),
    `window.CYUT_SEARCH_INDEX = ${JSON.stringify(items, null, 2)};\n`,
    'utf8'
  );
  return items.length;
}

/* ============================================================================
   Run Full Generation
   ============================================================================ */
buildHomePage();
buildMeetingsPage();
buildSecretaryGeneralPages();
buildOrganizationPages();
buildRegulationsPage();
buildGenderEquityPages();
buildDownloadPages();
buildLinksPages();
buildArticleDetailPages();
buildMotionPage();
const indexCount = buildSearchIndex();

const topHtml = fs.readdirSync(ROOT).filter(f => f.endsWith('.html')).length;
const artHtml = fs.readdirSync(path.join(ROOT, 'articles')).filter(f => f.endsWith('.html')).length;
console.log(`Site generated! Top-level HTML: ${topHtml}, Article detail HTML: ${artHtml}, Total HTML: ${topHtml + artHtml}, Search entries: ${indexCount}`);
