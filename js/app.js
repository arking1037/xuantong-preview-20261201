'use strict';

const STORAGE_KEY = 'fleet-preview-xuantong-v1';
const screen = document.querySelector('#screen');
const dialog = document.querySelector('#dialog');
const toast = document.querySelector('#toast');
const historySession = Date.now();
const scrollPositions = new Map();
let pageSequence = 0;
let toastTimer;
let draft = {};
let filters = { devices: '', contracts: '', alerts: '全部', tickets: '全部', driverTickets: '全部', cycle: 'all' };
let db = loadData();

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Direct file previews can still run with in-memory data.
  }
  return structuredClone(SEED);
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // The live session continues when browser storage is unavailable or full.
  }
}

function e(value = '') {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

const site = (id = db.project) => SITES.find(item => item.id === id) || SITES[0];
const vehicleById = id => db.vehicles.find(item => item.id === id);
const driverById = (id = db.driver) => db.drivers.find(item => item.id === id);
const projectVehicles = (id = db.project) => db.vehicles.filter(item => item.project === id);
const driverVehicles = () => (driverById()?.vehicles || []).map(vehicleById).filter(Boolean);
const activeAlerts = () => db.alerts.filter(item => vehicleById(item.vehicle)?.project === db.project && !item.resolved);
const openTickets = () => db.tickets.filter(item => vehicleById(item.vehicle)?.project === db.project && item.status !== '已关闭');
const pendingChecks = () => projectVehicles().filter(item => !item.check);
const contractFor = id => db.contracts.find(item => item.vehicles.includes(id));
const sum = values => values.reduce((total, value) => total + (value || 0), 0);
const decimal = value => Number(value || 0).toFixed(1);
const phoneFormat = value => value.replace(/^(\d{3})(\d{4})(\d{4})$/, '$1 $2 $3');
const photoSamples = ['warehouse', 'instrument', 'equipment'].map(name => 'assets/demo-photo.svg#' + name);

function stamp() {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).format(new Date()).replace('/', '-');
}

function contractStatus(contract) {
  const days = (Date.parse(contract.expires) - Date.parse(DEMO_DATE)) / 86400000;
  if (days < 0) return '已到期';
  return days <= 30 ? '即将到期' : '履约中';
}

function statusTone(label) {
  if (['待接单', '即将到期', '待点检', '普通'].includes(label)) return 'pending';
  if (['处理中', '在租', '履约中', '已启用', '已绑定', '已点检'].includes(label)) return 'green';
  if (['待处理', '已越界', '紧急', '高'].includes(label)) return 'red';
  return 'neutral';
}

function nextId(prefix, items) {
  const usedIds = new Set(items.map(item => item.id));
  let number = items.length + 1;
  while (usedIds.has(prefix + number)) number += 1;
  return prefix + number;
}

function getRoute() {
  const parts = (location.hash.slice(1) || 'workbench').split('/');
  const driver = parts[0] === 'd';
  if (driver) parts.shift();
  return { driver, name: parts[0] || 'driver-home', id: parts[1] || '' };
}

const adminTabs = [
  ['workbench', '工作台', 'home'], ['devices', '设备', 'box'], ['contracts', '合同', 'file'], ['mine', '我的', 'user']
];
const driverTabs = [
  ['driver-home', '首页', 'home'], ['tickets', '我的工单', 'file'], ['mine', '我的', 'user']
];
const driverRoutes = new Set(['driver-home', 'scan', 'bind', 'repair', 'repair-review', 'tickets', 'ticket', 'mine', 'vehicle']);
const parentRoutes = {
  usage: 'workbench', scan: 'workbench', bind: 'scan', fences: 'workbench', 'fence-new': 'fences',
  alerts: 'workbench', alert: 'alerts', vehicle: 'devices', 'contract-new': 'contracts', contract: 'contracts',
  drivers: 'mine', 'driver-new': 'drivers', 'driver-card': 'drivers', repair: 'driver-home',
  'repair-review': 'repair', tickets: 'workbench', ticket: 'tickets', locate: 'workbench', checks: 'workbench', check: 'checks'
};

function routeTarget(path) {
  if (path.startsWith('a/')) return path.slice(2);
  if (path.startsWith('d/')) return path;
  return getRoute().driver ? 'd/' + path : path;
}

function navigate(path, replace = false) {
  const target = '#' + routeTarget(path);
  if (target === location.hash) return;
  storeScroll();
  closeSheet();
  const depth = history.state?.depth || 0;
  const state = {
    app: historySession, key: ++pageSequence, depth: replace ? depth : depth + 1,
    driver: target.startsWith('#d/') ? db.driver : null, from: replace ? history.state?.from : location.hash
  };
  if (replace) history.replaceState(state, '', target);
  else history.pushState(state, '', target);
  renderPage(true);
}

function goBack() {
  if (dialog.open) {
    closeSheet();
    return;
  }
  if (history.state?.app === historySession && history.state.depth > 0) {
    history.back();
    return;
  }
  const route = getRoute();
  const driverParents = { scan: 'driver-home', vehicle: 'driver-home' };
  navigate((route.driver && driverParents[route.name]) || parentRoutes[route.name] || (route.driver ? 'driver-home' : 'workbench'), true);
}

let pageKey;
function storeScroll() {
  if (pageKey !== undefined) scrollPositions.set(pageKey, screen.scrollTop);
}

function renderPage(focus = false, keepScroll = false) {
  const route = getRoute();
  const tabs = route.driver ? driverTabs : adminTabs;
  const isTab = tabs.some(tab => tab[0] === route.name);
  const previousScroll = screen.scrollTop;
  const renderer = screens[route.name];
  pageKey = history.state?.key;
  const productName = String(BRAND.PRODUCT_NAME || '').trim();
  document.querySelector('#brand-name').textContent = productName;
  document.title = productName ? productName + ' · 车队管理预览' : '车队管理预览';
  const role = document.querySelector('#role-indicator');
  role.innerHTML = `<i></i><span>${route.driver ? '司机端' : '园区管理'}</span>${icon('down', 13)}`;
  role.setAttribute('aria-label', '查看当前身份');
  const back = document.querySelector('#back-bar');
  back.hidden = isTab;
  back.innerHTML = isTab ? '' : `<button class="back-button" data-action="back">${icon('back', 18)}返回</button>`;
  const tabBar = document.querySelector('#tab-bar');
  tabBar.hidden = !isTab;
  tabBar.innerHTML = tabs.map(([name, label, glyph]) => `<button type="button" class="tab ${name === route.name ? 'active' : ''}" data-nav="${name}" ${name === route.name ? 'aria-current="page"' : ''}><span class="nav-symbol">${icon(glyph, 22)}</span><span>${label}</span></button>`).join('');
  screen.innerHTML = renderer && (!route.driver || driverRoutes.has(route.name))
    ? renderer(route)
    : missing('页面不可用', route.driver ? 'driver-home' : 'workbench');
  screen.scrollTop = keepScroll ? previousScroll : (scrollPositions.get(pageKey) || 0);
  if (focus) screen.focus({ preventScroll: true });
}

function rerender() {
  renderPage(false, true);
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function openSheet(title, body) {
  dialog.innerHTML = `<header class="sheet-header"><h2 id="sheet-title">${e(title)}</h2><button type="button" class="icon-button" data-action="close-sheet" aria-label="关闭">${icon('close')}</button></header>${body}`;
  if (!dialog.open) dialog.showModal();
}

function closeSheet() {
  if (dialog.open) dialog.close();
}

function projectSheet() {
  openSheet('切换园区', `<div class="stack tight">${SITES.map(item => row({
    title: item.name, subtitle: `${item.city} · ${projectVehicles(item.id).length} 台车辆`, glyph: 'map', action: 'pick-site',
    value: item.id, trailing: item.id === db.project ? `<span class="text-accent">${icon('check', 19)}</span>` : ''
  })).join('')}</div>`);
}

function searchMatch(query, fields) {
  const value = fields.join(' ').toLocaleLowerCase();
  return query.trim().toLocaleLowerCase().split(/\s+/).every(word => value.includes(word));
}

function vehicleFields(vehicle) {
  return [vehicle?.brand, vehicle?.body, vehicle?.device, vehicle?.battery, vehicle?.liquid];
}

function scanDetails() {
  if (!draft.scan) draft.scan = { kind: 'full', code: '', brand: '' };
  return draft.scan;
}

function bindDraft() {
  return draft.bind;
}

function repairDraft() {
  if (!draft.repair) draft.repair = { vehicle: driverVehicles()[0]?.id || '', summary: '', description: '', priority: '普通', photos: [] };
  return draft.repair;
}

function contractDraft() {
  if (!draft.contract) draft.contract = { project: db.project, name: '', number: '', started: DEMO_DATE, expires: '', vehicles: [] };
  return draft.contract;
}

function fenceDraft() {
  if (!draft.fence) draft.fence = { project: db.project, name: '', vehicle: projectVehicles()[0]?.id || '', action: '报警', points: [], cursor: [50, 50], complete: false };
  return draft.fence;
}

function driverDraft() {
  if (!draft.driver) draft.driver = { name: '', phone: '', vehicles: [] };
  return draft.driver;
}

function setField(form, field, value) {
  const formDraft = {
    scan: scanDetails, bind: bindDraft, repair: repairDraft, contract: contractDraft, fence: fenceDraft, driver: driverDraft
  }[form]?.();
  if (formDraft) formDraft[field] = value;
}

function resolveCode(code, kind) {
  const value = code.trim().toUpperCase();
  if (kind !== 'full') {
    return /^[A-Z0-9][A-Z0-9-]{2,35}$/.test(value) ? { type: kind, code: value } : null;
  }
  const parsed = value.match(/^XT:1:(FORK|LIQUID|LITHIUM):([A-Z0-9][A-Z0-9-]{2,35})$/);
  if (!parsed) return null;
  return { type: parsed[1].toLowerCase(), code: parsed[2] };
}

function startBinding(recognized, brand = '') {
  const driver = getRoute().driver;
  const defaultVehicle = driver && driverVehicles()[0];
  const project = defaultVehicle ? defaultVehicle.project : db.project;
  const eligible = (driver ? driverVehicles() : projectVehicles(project)).filter(item => item.project === project);
  const attachment = recognized.type === 'liquid' ? 'liquid' : 'battery';
  const power = recognized.type === 'liquid' ? '铅酸' : '锂电';
  const target = recognized.type !== 'fork'
    ? eligible.find(item => item.power === power && !item[attachment]) || eligible.find(item => item.power === '待登记')
    : null;
  const existing = driver && recognized.type === 'fork'
    ? projectVehicles(project).find(item => item.body === recognized.code || item.device === recognized.code)
    : null;
  draft.bind = { ...recognized, brand: existing?.brand || target?.brand || brand,
    project, vehicle: target?.id || '', existing: existing?.id || '',
    plate: existing?.plate || '', inspection: existing?.inspection || '', photos: [...(existing?.photos || [])] };
  navigate('bind');
}

function completeBinding() {
  const value = draft.bind;
  const existing = db.vehicles.find(item => value.type === 'fork'
    ? item.body === value.code || item.device === value.code
    : (value.type === 'liquid' ? item.liquid : item.battery) === value.code);
  const driver = getRoute().driver ? driverById() : null;
  let vehicle;
  if (value.type === 'fork') {
    if (existing) {
      const driverCanLink = driver && existing.project === value.project;
      if (!driverCanLink || driver.vehicles.includes(existing.id)) {
        showToast('该车辆已绑定，可到车辆详情查看');
        return;
      }
      vehicle = existing;
      vehicle.plate = value.plate.trim();
      vehicle.inspection = value.inspection;
      vehicle.photos = [...value.photos];
    } else {
      vehicle = {
        id: nextId('v', db.vehicles), project: value.project, body: value.code,
        device: nextId('XT-D4', db.vehicles.map(item => ({ id: item.device }))),
        brand: value.brand, power: '待登记', lock: false, check: false, xy: [46, 45],
        work: [0, 0, 0, 0, 0, 0, 0], hours: 0, charged: 0, discharged: 0, cycles: 0,
        plate: value.plate.trim(), inspection: value.inspection, photos: [...value.photos]
      };
      db.vehicles.push(vehicle);
    }
    if (driver && !driver.vehicles.includes(vehicle.id)) driver.vehicles.push(vehicle.id);
  } else {
    if (existing) {
      showToast('该设备已绑定，可在车辆详情查看');
      return;
    }
    vehicle = vehicleById(value.vehicle);
    const field = value.type === 'liquid' ? 'liquid' : 'battery';
    if (!vehicle || vehicle.project !== value.project || (driver && !driver.vehicles.includes(vehicle.id))) {
      showToast('请选择当前园区可绑定的车辆');
      return;
    }
    const power = value.type === 'liquid' ? '铅酸' : '锂电';
    if (![power, '待登记'].includes(vehicle.power)) {
      showToast('所选车辆的电池类型与设备不匹配');
      return;
    }
    if (vehicle[field]) {
      showToast('所选车辆已绑定同类设备，请选择另一台车辆');
      return;
    }
    vehicle[field] = value.code;
    vehicle.power = power;
  }
  delete draft.bind;
  delete draft.scan;
  saveData();
  navigate('vehicle/' + vehicle.id, true);
  showToast('设备绑定成功');
}

function completeContract() {
  const value = contractDraft();
  const number = value.number.trim().toUpperCase();
  if (!value.name.trim() || !number) return showToast('请输入合同名称和合同编号');
  if (db.contracts.some(item => item.number.toUpperCase() === number)) return showToast('合同编号已存在');
  if (value.expires < value.started) return showToast('到期日期须在创建日期当日或之后');
  if (!value.vehicles.length) return showToast('请至少勾选一台车辆');
  if (value.vehicles.some(id => vehicleById(id)?.project !== value.project || contractFor(id))) {
    return showToast('有车辆已入合同或不属于该项目，请重新选择');
  }
  const contract = { ...value, id: nextId('c', db.contracts), name: value.name.trim(), number };
  db.contracts.push(contract);
  delete draft.contract;
  saveData();
  navigate('contract/' + contract.id, true);
  showToast('租赁合同已创建，设备台账已更新');
}

function completeDriver() {
  const value = driverDraft();
  const phone = value.phone.replace(/\s/g, '');
  if (!value.name.trim() || !/^1\d{10}$/.test(phone)) return showToast('请输入姓名和 11 位手机号');
  if (db.drivers.some(item => item.phone === phone)) return showToast('该手机号已有司机账号');
  const record = { ...value, id: nextId('d', db.drivers), phone, name: value.name.trim(), enabled: true };
  db.drivers.push(record);
  delete draft.driver;
  saveData();
  navigate('driver-card/' + record.id, true);
  showToast('司机账号已启用');
}

function completeRepair() {
  const value = repairDraft();
  const driver = driverById();
  if (!driver?.vehicles.includes(value.vehicle) || !value.summary.trim() || !value.description.trim()) {
    showToast('请补全车辆和故障信息');
    return;
  }
  const time = stamp();
  const number = Math.max(260100, ...db.tickets.map(item => Number(item.id.slice(3)))) + 1;
  const ticket = {
    id: 'WO-' + number,
    vehicle: value.vehicle, summary: value.summary.trim(), source: '用户报修',
    driver: driver.id, reporter: driver.name, priority: value.priority, status: '待接单',
    time, description: value.description.trim(), photos: [...value.photos],
    timeline: [{ title: '提交报修', time, note: '司机已提交报修，等待接单。' }]
  };
  db.tickets.unshift(ticket);
  delete draft.repair;
  saveData();
  navigate('ticket/' + ticket.id, true);
  showToast('报修已提交，等待接单');
}

function changeTicket(id, operation, note) {
  const ticket = db.tickets.find(item => item.id === id);
  if (!ticket || getRoute().driver) return;
  const required = operation === 'accept' ? '待接单' : '处理中';
  if (ticket.status !== required) return;
  const title = { accept: '管理员接单', progress: '更新进度', close: '关闭工单' }[operation];
  if (operation === 'accept') ticket.status = '处理中';
  if (operation === 'close') ticket.status = '已关闭';
  ticket.timeline.push({ title, time: stamp(), note });
  saveData();
  closeSheet();
  rerender();
  showToast({ accept: '已接单，工单进入处理中', progress: '维修进度已更新', close: '工单已关闭' }[operation]);
}

function ticketSheet(id, operation) {
  if (operation === 'accept') {
    openSheet('接单确认', `<p class="dim sheet-copy">接单后，工单状态将更新为处理中，司机可查看进度。</p><button class="button primary full" data-action="accept-ticket" data-value="${e(id)}">确认接单</button>`);
    return;
  }
  const closing = operation === 'close';
  openSheet(closing ? '关闭工单' : '更新进度', `<form data-form="ticket-note" data-ticket="${e(id)}" data-operation="${operation}" class="stack">
    ${field(closing ? '处理结果' : '维修进度', `<textarea name="note" required rows="3" maxlength="300" placeholder="${closing ? '例如：更换继电器并复测正常' : '例如：已完成故障排查，等待配件'}"></textarea>`)}
    <button class="button primary full" type="submit">${closing ? '确认关闭' : '保存进度'}</button>
  </form>`);
}

function completeFence() {
  const value = fenceDraft();
  const vehicle = vehicleById(value.vehicle);
  if (!value.name.trim() || !vehicle || vehicle.project !== value.project) return showToast('请填写围栏名称并选择车辆');
  if (!value.complete) return showToast('请在地图上完成围栏绘制');
  if (value.action === '锁车' && !vehicle.lock) return showToast('该设备不支持锁车');
  db.fences.unshift({ id: nextId('f', db.fences), name: value.name.trim(), project: value.project,
    vehicle: value.vehicle, action: value.action, points: value.points });
  db.project = value.project;
  delete draft.fence;
  saveData();
  if (history.state?.from === '#fences') goBack();
  else navigate('fences', true);
  showToast('围栏已保存');
}

function updateDrawing() {
  const value = fenceDraft();
  const map = document.querySelector('#draw-map');
  if (!map) return;
  map.querySelector('.drawing').innerHTML = drawingMarkup(value.points, value.complete, value.cursor);
  map.setAttribute('aria-label', `围栏绘制地图，已添加 ${value.points.length} 个顶点`);
  const status = document.querySelector('#draw-status');
  status.textContent = value.complete ? `已完成 · ${value.points.length} 个顶点` : `已添加 ${value.points.length} 个顶点`;
  document.querySelector('#undo-point').disabled = !value.points.length;
  const finish = document.querySelector('#finish-fence');
  finish.disabled = value.points.length < 3;
  finish.textContent = value.complete ? '继续编辑' : '完成绘制';
}

function addPoint(x, y) {
  const value = fenceDraft();
  if (value.complete) return;
  if (value.points.length >= 16) return showToast('围栏最多支持 16 个顶点');
  if (value.points.some(([px, py]) => Math.hypot(px - x, py - y) < 2)) return showToast('请在已有顶点之外加点');
  value.cursor = [x, y];
  value.points.push([x, y]);
  updateDrawing();
}

function validPolygon(points) {
  const cross = ([ax, ay], [bx, by], [cx, cy]) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const edges = points.map((point, index) => [point, points[(index + 1) % points.length]]);
  const area = edges.reduce((total, [[x1, y1], [x2, y2]]) => total + x1 * y2 - y1 * x2, 0);
  if (Math.abs(area) < 25) return false;
  return !edges.some(([a, b], i) => edges.some(([c, d], j) =>
    j > i + 1 && !(i === 0 && j === edges.length - 1)
    && cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0
  ));
}

function photoDraft(kind) {
  return kind === 'bind' ? bindDraft() : repairDraft();
}

function addDemoPhoto(kind) {
  const value = photoDraft(kind);
  if (!value) return;
  const source = photoSamples.find(item => !value.photos.includes(item));
  if (value.photos.length >= 3 || !source) return showToast('最多可添加 3 张照片');
  value.photos.push(source);
  rerender();
  showToast('已添加演示照片');
}

function fileAsThumbnail(file) {
  return new Promise((resolve, reject) => {
    const source = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(source);
      const ratio = Math.min(1, 720 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * ratio));
      canvas.height = Math.max(1, Math.round(img.height * ratio));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--surface-raised').trim();
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', .74));
    };
    img.onerror = () => {
      URL.revokeObjectURL(source);
      reject(new Error('Invalid image'));
    };
    img.src = source;
  });
}

async function addFiles(input) {
  const kind = input.dataset.photos;
  const value = photoDraft(kind);
  if (!value) return;
  const files = [...input.files];
  input.value = '';
  if (!files.length) return;
  const limit = 3 - value.photos.length;
  const results = await Promise.allSettled(files.slice(0, limit).map(fileAsThumbnail));
  const images = results.filter(result => result.status === 'fulfilled').map(result => result.value);
  const count = Math.min(images.length, 3 - value.photos.length);
  value.photos.push(...images.slice(0, count));
  if (getRoute().name === kind) rerender();
  showToast(count ? `已添加 ${count} 张照片` : '无法读取照片，请选择受支持的图像');
}

const actions = {
  back: goBack,
  'close-sheet': closeSheet,
  'project-sheet': projectSheet,
  'pick-site': button => {
    db.project = site(button.dataset.value).id;
    saveData();
    closeSheet();
    rerender();
    showToast('已切换至' + site().name);
  },
  'new-contract': () => { delete draft.contract; navigate('contract-new'); },
  'new-fence': () => { delete draft.fence; navigate('fence-new'); },
  'new-driver': () => { delete draft.driver; navigate('driver-new'); },
  'new-repair': button => {
    delete draft.repair;
    if (button.dataset.value && driverVehicles().some(item => item.id === button.dataset.value)) repairDraft().vehicle = button.dataset.value;
    navigate('repair');
  },
  'alert-filter': button => { filters.alerts = button.dataset.value; rerender(); },
  'show-fence-alerts': () => {
    filters.alerts = '围栏';
    navigate('alerts');
  },
  'ticket-filter': button => {
    const key = getRoute().driver ? 'driverTickets' : 'tickets';
    filters[key] = button.dataset.value;
    rerender();
  },
  'scan-sheet': () => openSheet('扫描设备二维码', `<div class="scan-reticle">${icon('scan', 50)}</div><p class="dim sheet-copy">选择一种二维码，模拟扫码识别。</p><div class="stack tight">
    ${SAMPLES.filter(item => item.type !== 'lithium').map(item => row({ title: DEVICE_TYPES[item.type], subtitle: item.id,
      glyph: item.type === 'fork' ? 'fork' : 'battery', action: 'simulate-scan', value: item.type, trailing: icon('chevron', 17) })).join('')}
  </div>`),
  'simulate-scan': button => {
    const sample = SAMPLES.find(item => item.type === button.dataset.value);
    startBinding({ type: sample.type, code: sample.id }, scanDetails().brand);
  },
  'try-sample': button => {
    const sample = SAMPLES.find(item => item.type === button.dataset.value);
    Object.assign(scanDetails(), { kind: sample.type, code: sample.id });
    rerender();
    document.querySelector('#device-code').focus({ preventScroll: true });
    showToast('样例已填入，可识别设备码');
  },
  'demo-photo': button => addDemoPhoto(button.dataset.value),
  'choose-photo': button => document.getElementById(button.dataset.value).click(),
  'remove-photo': button => {
    const [kind, index] = button.dataset.value.split('/');
    photoDraft(kind).photos.splice(Number(index), 1);
    rerender();
    showToast('已移除照片');
  },
  'open-photo': button => {
    const source = button.querySelector('img').getAttribute('src');
    openSheet('照片预览', `<img class="large-photo" src="${e(source)}" alt="设备照片">`);
  },
  'open-driver': button => {
    const driver = driverById(button.dataset.value);
    if (!driver?.enabled) return;
    db.driver = driver.id;
    delete draft.scan;
    delete draft.bind;
    delete draft.repair;
    saveData();
    navigate('d/driver-home');
    showToast('已切换至司机端 · ' + driver.name);
  },
  'exit-driver': () => {
    navigate('a/mine');
    showToast('已切换为园区管理员');
  },
  'accept-sheet': button => ticketSheet(button.dataset.value, 'accept'),
  'accept-ticket': button => changeTicket(button.dataset.value, 'accept', '已接单，开始处理。'),
  'progress-sheet': button => ticketSheet(button.dataset.value, 'progress'),
  'close-ticket-sheet': button => ticketSheet(button.dataset.value, 'close'),
  'submit-repair': completeRepair,
  'alert-resolve-sheet': button => openSheet('确认处理报警', `<p class="dim sheet-copy">确认现场已完成核查后，将此报警标记为已处理。</p><button class="button primary full" data-action="resolve-alert" data-value="${e(button.dataset.value)}">标记为已处理</button>`),
  'resolve-alert': button => {
    const alert = db.alerts.find(item => item.id === button.dataset.value);
    if (!alert || alert.resolved) return;
    alert.resolved = true;
    saveData();
    closeSheet();
    rerender();
    showToast('报警已处理');
  },
  'map-point': (button, event) => {
    const { left, top, width, height } = button.getBoundingClientRect();
    const clamp = value => Math.min(97, Math.max(3, Math.round(value)));
    if (event.detail === 0) addPoint(...fenceDraft().cursor);
    else addPoint(clamp((event.clientX - left) / width * 100), clamp((event.clientY - top) / height * 100));
  },
  'undo-point': () => {
    const value = fenceDraft();
    value.points.pop();
    value.complete = false;
    updateDrawing();
  },
  'finish-fence': () => {
    const value = fenceDraft();
    if (!value.complete && !validPolygon(value.points)) return showToast('请绘制有面积且边线不交叉的围栏');
    value.complete = !value.complete;
    updateDrawing();
    if (value.complete) showToast('围栏已闭合，可保存配置');
  },
  'simulate-breach': button => {
    const fence = db.fences.find(item => item.id === button.dataset.value);
    if (!fence || fence.breached) return;
    fence.breached = true;
    db.alerts.unshift({ id: nextId('a', db.alerts), vehicle: fence.vehicle, type: '围栏', title: '车辆已越界',
      time: stamp(), level: '中', note: `车辆离开「${fence.name}」。已模拟执行越界动作：${fence.action}。`, resolved: false });
    saveData();
    rerender();
    showToast('已生成越界报警');
  }
};

const submissions = {
  scan: () => {
    const value = scanDetails();
    const recognized = resolveCode(value.code, value.kind);
    if (!recognized) {
      showToast(value.kind === 'full' ? '请输入形如 XT:1:FORK:设备编号 的完整设备码' : '请输入有效编号，可用字母、数字及短横线');
      return;
    }
    startBinding(recognized, value.brand);
  },
  bind: completeBinding,
  contract: completeContract,
  fence: completeFence,
  driver: completeDriver,
  repair: () => {
    const value = repairDraft();
    if (!value.summary.trim() || !value.description.trim()) return showToast('请填写问题摘要和故障描述');
    navigate('repair-review');
  },
  'ticket-note': form => {
    const note = new FormData(form).get('note').trim();
    if (!note) return showToast('请填写有效的处理记录');
    changeTicket(form.dataset.ticket, form.dataset.operation, note);
  },
  check: form => {
    const vehicle = vehicleById(form.dataset.vehicle);
    if (!vehicle || vehicle.check) return;
    const values = new FormData(form);
    if (values.getAll('checkItem').length !== 3) return showToast('请完成全部点检项');
    vehicle.check = true;
    vehicle.checkTime = stamp();
    vehicle.checkNote = values.get('checkNote').trim();
    saveData();
    rerender();
    showToast('班前点检已完成');
  }
};

document.addEventListener('click', event => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeSheet();
  }
  const button = event.target.closest('[data-action], [data-nav]');
  if (!button || button.disabled) return;
  if (button.dataset.action) actions[button.dataset.action]?.(button, event);
  else navigate(button.dataset.nav);
});

document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.dataset.form) return;
  event.preventDefault();
  submissions[form.dataset.form]?.(form);
});

document.addEventListener('input', event => {
  const input = event.target;
  const search = input.dataset.search;
  if (search) {
    filters[search] = input.value;
    document.querySelector('#search-results').innerHTML = search === 'devices' ? deviceResults() : contractResults();
    return;
  }
  const form = input.form?.dataset.form;
  if (form && input.name && ['text', 'textarea', 'tel', 'date'].includes(input.type)) setField(form, input.name, input.value);
});

document.addEventListener('change', event => {
  const input = event.target;
  const form = input.form?.dataset.form;
  if (input.dataset.photos) {
    addFiles(input);
    return;
  }
  if (input.dataset.cycle !== undefined) {
    filters.cycle = input.value;
    document.querySelector('#cycle-detail').innerHTML = cycleDetail(projectVehicles());
    return;
  }
  if (!form || !input.name) return;
  if (input.name === 'vehicles' && input.type === 'checkbox') {
    setField(form, input.name, [...input.form.querySelectorAll('input[name="vehicles"]:checked')].map(box => box.value));
    return;
  }
  if (input.type !== 'checkbox') setField(form, input.name, input.value);
  if (form === 'scan' && input.name === 'kind') {
    scanDetails().code = '';
    rerender();
    document.querySelector('#scan-kind')?.focus({ preventScroll: true });
  } else if (form === 'bind' && input.name === 'vehicle') {
    const target = vehicleById(input.value);
    if (target) {
      bindDraft().brand = target.brand;
      rerender();
      document.querySelector('#bind-vehicle')?.focus({ preventScroll: true });
    }
  } else if (form === 'contract' && input.name === 'project') {
    contractDraft().vehicles = [];
    rerender();
    document.querySelector('#contract-project')?.focus({ preventScroll: true });
  } else if (form === 'fence' && ['project', 'vehicle'].includes(input.name)) {
    const value = fenceDraft();
    if (input.name === 'project') {
      value.vehicle = projectVehicles(value.project)[0]?.id || '';
      value.points = [];
      value.complete = false;
      value.cursor = [50, 50];
    }
    if (!vehicleById(value.vehicle)?.lock) value.action = '报警';
    rerender();
    document.querySelector('#fence-' + input.name)?.focus({ preventScroll: true });
  }
});

document.addEventListener('keydown', event => {
  if (event.target.id !== 'draw-map' || fenceDraft().complete) return;
  const moves = { ArrowUp: [0, -4], ArrowDown: [0, 4], ArrowLeft: [-4, 0], ArrowRight: [4, 0] };
  const move = moves[event.key];
  if (!move) return;
  event.preventDefault();
  const value = fenceDraft();
  value.cursor = value.cursor.map((coord, axis) => Math.min(97, Math.max(3, coord + move[axis])));
  updateDrawing();
});

function handleHistory() {
  if (history.state?.app !== historySession) {
    history.replaceState({ app: historySession, key: ++pageSequence, depth: 0 }, '');
  }
  if (history.state?.key === pageKey) return;
  storeScroll();
  closeSheet();
  if (getRoute().driver && driverById(history.state?.driver) && history.state?.driver) {
    db.driver = history.state.driver;
    saveData();
  }
  renderPage(true);
}

window.addEventListener('popstate', handleHistory);
window.addEventListener('hashchange', handleHistory);

document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--shell').trim();
document.querySelector('#brand-emblem').innerHTML = '<svg viewBox="0 0 30 30" width="29" height="29" fill="none" aria-hidden="true"><path d="m15 2 11.2 6.5v13L15 28 3.8 21.5v-13L15 2Z" stroke="currentColor" stroke-width="1.5"/><path d="M9 11.1 15 7.6l6 3.5-6 3.5-6-3.5Zm0 0v7l6 3.5 6-3.5v-7m-6 3.5v7" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round"/></svg>';
document.querySelector('#signals').innerHTML = '<svg width="56" height="13" viewBox="0 0 56 13" fill="none"><path d="M1 10v2h2v-2zm4-3v5h2V7zm4-3v8h2V4zm4-3v11h2V1z" fill="currentColor"/><path d="M21 5a8 8 0 0 1 11 0m-9 2.2a5 5 0 0 1 7 0m-5 2a2 2 0 0 1 3 0" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><rect x="37" y="2.5" width="16" height="8" rx="2" stroke="currentColor" stroke-opacity=".7"/><rect x="39" y="4.5" width="12" height="4" rx="1" fill="currentColor"/><path d="M55 5v3" stroke="currentColor" stroke-linecap="round"/></svg>';
document.querySelector('#clock').textContent = new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());

history.replaceState({ app: historySession, key: ++pageSequence, depth: 0, driver: getRoute().driver ? db.driver : null }, '', location.hash || '#workbench');
renderPage();
