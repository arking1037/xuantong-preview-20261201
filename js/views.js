'use strict';

function heading(title, subtitle = '', control = '') {
  return `<div class="page-heading ${control ? 'with-control' : ''}"><div><h1>${e(title)}</h1>${subtitle ? `<p>${e(subtitle)}</p>` : ''}</div>${control}</div>`;
}

function section(title, body, right = '') {
  return `<section class="section"><div class="section-heading"><h2>${e(title)}</h2>${right}</div>${body}</section>`;
}

function badge(label, tone = statusTone(label)) {
  return `<span class="badge ${tone}">${e(label)}</span>`;
}

function row({ title, subtitle = '', glyph = '', tone = '', nav = '', action = '', value = '', trailing = '' }) {
  const body = `${glyph ? `<span class="tile-icon ${tone}">${icon(glyph, 19)}</span>` : ''}<span class="row-copy"><strong>${e(title)}</strong>${subtitle ? `<span>${e(subtitle)}</span>` : ''}</span>${trailing ? `<span class="row-end">${trailing}</span>` : ''}`;
  if (!nav && !action) return `<div class="row">${body}</div>`;
  return `<button type="button" class="row" ${nav ? `data-nav="${e(nav)}"` : `data-action="${e(action)}" data-value="${e(value)}"`}>${body}</button>`;
}

function actionButton(label, action, value = '', glyph = '', variant = 'secondary') {
  return `<button type="button" class="button ${variant}" data-action="${action}" data-value="${e(value)}">${glyph ? icon(glyph, 18) : ''}${e(label)}</button>`;
}

function navButton(label, nav, glyph = '', variant = 'secondary') {
  return `<button type="button" class="button ${variant}" data-nav="${e(nav)}">${glyph ? icon(glyph, 18) : ''}${e(label)}</button>`;
}

function field(label, control, hint = '') {
  return `<label class="field"><span>${e(label)}</span>${control}${hint ? `<small>${e(hint)}</small>` : ''}</label>`;
}

function option(value, text, selected = '', disabled = false) {
  return `<option value="${e(value)}"${value === selected ? ' selected' : ''}${disabled ? ' disabled' : ''}>${e(text)}</option>`;
}

function brandOptions(selected) {
  return option('', '选择车辆品牌', selected) + BRANDS.map(brand => option(brand, brand, selected)).join('');
}

function siteOptions(selected) {
  return SITES.map(item => option(item.id, item.name, selected)).join('');
}

function details(entries) {
  return `<dl class="details">${entries.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value || '—')}</dd></div>`).join('')}</dl>`;
}

function empty(title, note = '', action = '') {
  return `<div class="empty panel">${icon('layers', 23)}<strong>${e(title)}</strong>${note ? `<p>${e(note)}</p>` : ''}${action}</div>`;
}

function missing(title, target) {
  return heading(title) + empty('该记录当前不可查看', '', navButton('返回', target, 'back'));
}

function chips(labels, selected, action) {
  return `<div class="chips" aria-label="筛选">${labels.map(label => `<button type="button" class="chip ${selected === label ? 'selected' : ''}" aria-pressed="${selected === label}" data-action="${action}" data-value="${e(label)}">${e(label)}</button>`).join('')}</div>`;
}

function projectButton() {
  return `<button type="button" class="project-button" data-action="project-sheet">${icon('layers', 15)}${e(site().name)}${icon('down', 13)}</button>`;
}

function baseMap(project) {
  return `<span class="map-art map-${project.id}"></span>
    <span class="map-label map-road">${e(project.area)}</span><span class="map-label map-zone">${e(project.zone)}</span><span class="map-label map-dock">${e(project.dock)}</span>`;
}

function mapHero(project) {
  return `<button class="map-hero" type="button" data-nav="locate" aria-label="查看${e(project.name)}车辆定位">
    ${baseMap(project)}
    <span class="map-meta">${icon('map', 13)}园区地图</span>
    <span class="map-orientation" aria-hidden="true"><span>N</span><svg width="13" height="14" viewBox="0 0 13 14"><path d="M6.5 1 11 12 6.5 9 2 12Z" fill="currentColor"/></svg></span>
    <span class="map-marker"><span></span></span><span class="map-marker-dot one"></span><span class="map-marker-dot two"></span>
    <span class="map-shade"></span>
    <span class="map-caption"><small>${e(project.city)}</small><strong>${e(project.name)}</strong><span><i></i>${projectVehicles(project.id).length} 台车辆</span></span>
    <span class="map-open">${icon('diagonal', 20)}</span>
  </button>`;
}

function metric(value, label, subtitle, nav, glyph, tone = '') {
  return `<button class="metric ${tone}" type="button" data-nav="${nav}" aria-label="${label} ${value}${subtitle ? ' ' + subtitle : ''}">
    <span class="metric-icon" aria-hidden="true">${icon(glyph, 26)}</span>
    <span class="metric-figure"><span class="metric-value">${value}</span>${nav === 'tickets' ? '<small class="metric-note">未关闭</small>' : ''}</span>
    <span class="metric-label">${label}</span></button>`;
}

function shortcut(label, nav, glyph) {
  return `<button class="shortcut" type="button" data-nav="${nav}"><span class="tile-icon">${icon(glyph, 20)}</span><strong>${label}</strong>${icon('chevron', 16)}</button>`;
}

function alertRow(item) {
  return row({
    title: item.title, subtitle: `${vehicleById(item.vehicle)?.body || '—'} · ${item.time}`,
    glyph: { 锂电: 'battery', 铅酸: 'battery', ADAS: 'warning', 围栏: 'fence' }[item.type],
    tone: item.type === 'ADAS' ? 'pending' : 'red', nav: 'alert/' + item.id,
    trailing: badge(item.resolved ? '已处理' : '待处理') + icon('chevron', 15)
  });
}

function workbench() {
  const alerts = activeAlerts();
  return heading('车队工作台', '园区车辆与作业概览', projectButton())
    + mapHero(site())
    + `<div class="metrics" aria-label="园区待办">
      ${metric(alerts.length, '待处理报警', '', 'alerts', 'bell', 'red')}
      ${metric(pendingChecks().length, '待点检车辆', '', 'checks', 'checkboard')}
      ${metric(db.fences.filter(item => item.project === db.project).length, '电子围栏', '现有围栏', 'fences', 'fence')}
      ${metric(openTickets().length, '工单统计', '未关闭工单', 'tickets', 'file')}
    </div>`
    + section('常用操作', `<div class="shortcuts">${[
      ['车辆定位', 'locate', 'pin'], ['班前点检', 'checks', 'checkboard'],
      ['用车分析', 'usage', 'chart'], ['扫码绑定', 'scan', 'scan']
    ].map(item => shortcut(...item)).join('')}</div>`)
    + section('优先处理', alerts.length ? `<div class="panel list">${alerts.slice(0, 4).map(alertRow).join('')}</div>` : empty('当前园区没有待处理报警'),
      `<button type="button" class="text-button" data-nav="alerts">全部报警${icon('chevron', 14)}</button>`);
}

function cycleDetail(vehicles) {
  const focused = vehicles.find(item => item.id === filters.cycle);
  const data = focused ? [focused] : vehicles;
  return `<div class="cycle-detail"><div><span>${focused ? e(focused.body) : '车队合计'}</span><strong>${sum(data.map(item => item.cycles))} <small>次</small></strong></div>
    <div><span>设备上报工作小时数</span><strong>${decimal(sum(data.map(item => item.hours)))} <small>h</small></strong></div></div>`;
}

function usage() {
  const vehicles = projectVehicles();
  const dates = ['11/25', '11/26', '11/27', '11/28', '11/29', '11/30', '12/01'];
  const daily = dates.map((_, day) => sum(vehicles.map(item => item.work[day])));
  const active = vehicles.filter(item => item.working || item.work[6] > 0).length;
  const max = Math.max(...daily, 1);
  const charged = sum(vehicles.map(item => item.charged));
  const discharged = sum(vehicles.map(item => item.discharged));
  const energyMax = Math.max(charged, discharged, 1);
  if (!vehicles.some(item => item.id === filters.cycle)) filters.cycle = 'all';
  return heading('用车分析', '11/25 – 12/01 · 近 7 日', projectButton())
    + section('用车效率', `<div class="panel padded">
      <div class="split-finance">
        <div><span>今日车辆使用率</span><strong>${decimal(vehicles.length ? active / vehicles.length * 100 : 0)}<small>%</small></strong><span>${active} / ${vehicles.length} 台车辆</span></div>
        <div><span>近 7 日合计作业</span><strong>${decimal(sum(daily))} <small>h</small></strong><span>当日合计 ${decimal(daily[6])} h</span></div>
      </div>
      <p class="fine split-note">当日有作业或运行中的车辆 ÷ 园区车辆数。</p>
      <div class="chart-head"><h3>近 7 日作业时长</h3><span>小时</span></div>
      <div class="chart" role="group" aria-label="近 7 日作业时长图">${daily.map((value, index) => `<div class="chart-column ${index === 6 ? 'today' : ''}"><b>${decimal(value)}</b><span class="bar-track"><span style="height:${value / max * 100}%"></span></span><small>${dates[index]}</small></div>`).join('')}</div>
    </div>`)
    + section('电池与能耗', `<div class="panel padded"><div class="chart-head"><h3>充放电量</h3><span>近 7 日 · kWh</span></div>
      <div class="energy-bars">
        <div><span>充电量</span><i><i style="width:${charged / energyMax * 100}%"></i></i><b>${decimal(charged)}</b></div>
        <div><span>放电量</span><i><i style="width:${discharged / energyMax * 100}%"></i></i><b>${decimal(discharged)}</b></div>
      </div><div class="line"></div>
      ${field('电池循环次数', `<select data-cycle>${option('all', '全部车辆', filters.cycle)}${vehicles.map(item => option(item.id, item.body, filters.cycle)).join('')}</select>`)}
      <div id="cycle-detail">${cycleDetail(vehicles)}</div>
      <p class="fine">工作小时数采用设备上报值，作业时长来自调度作业记录。</p>
    </div>`)
    + section('用车周转', `<div class="panel padded"><p class="fine">近 7 日作业频次，日均工时按 7 天计算。</p>
      <table class="usage-table"><thead><tr><th scope="col">车体号</th><th scope="col">作业天数</th><th scope="col">日均工时</th></tr></thead><tbody>
      ${vehicles.map(item => `<tr><th scope="row">${e(item.body)}<span class="day-marks" aria-hidden="true">${item.work.map(value => `<i class="${value ? 'on' : ''}"></i>`).join('')}</span></th><td>${item.work.filter(Boolean).length} / 7</td><td>${decimal(sum(item.work) / 7)} h</td></tr>`).join('')}</tbody></table>
    </div>`);
}

function scan() {
  const value = scanDetails();
  const route = getRoute();
  const context = route.driver && driverVehicles().length ? site(driverVehicles()[0].project) : site();
  const placeholder = value.kind === 'full' ? SAMPLES[0].code : SAMPLES.find(item => item.type === value.kind)?.id;
  return heading('扫码绑定', context.name)
    + `<button type="button" class="scan-launch" data-action="scan-sheet"><span class="scan-icon">${icon('scan', 28)}</span><span><strong>扫描设备二维码</strong><small>叉车及铅酸液位设备</small></span>${icon('arrow', 19)}</button>
      <details class="code-rule"><summary>设备码规则</summary><p>完整设备码格式为 XT:1:类型:编号。类型包括 FORK、LIQUID、LITHIUM。无二维码的锂电池可直接输入电池 ID。</p></details>`
    + section('手动输入', `<form class="stack panel padded" data-form="scan">
      ${field('手输方式', `<select id="scan-kind" name="kind">${option('full', '完整设备码', value.kind)}${Object.entries(DEVICE_TYPES).map(([id, label]) => option(id, label, value.kind)).join('')}</select>`)}
      ${field(value.kind === 'lithium' ? '电池 ID' : '设备码或编号', `<input id="device-code" name="code" required autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="48" value="${e(value.code)}" placeholder="${e(placeholder)}">`)}
      ${field('车辆品牌', `<select name="brand">${brandOptions(value.brand)}</select>`, '也可在确认绑定时选择。')}
      <button class="button primary full" type="submit">识别设备码${icon('arrow', 17)}</button>
    </form>`)
    + section('样例设备码', `<div class="panel list">${SAMPLES.map(sample => row({
      title: DEVICE_TYPES[sample.type], subtitle: sample.id, glyph: sample.type === 'fork' ? 'fork' : 'battery',
      action: 'try-sample', value: sample.type, trailing: '<span class="sample-label">试用样例</span>' + icon('chevron', 15)
    })).join('')}</div>`);
}

function photoGrid(photos, kind = '') {
  const validPhoto = src => photoSamples.includes(src) || /^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src);
  const tiles = photos.filter(validPhoto).map((src, index) => `<div class="photo-tile">
    <button type="button" data-action="open-photo" aria-label="查看照片 ${index + 1}"><img src="${e(src)}" alt="设备照片 ${index + 1}"></button>
    ${kind ? `<button type="button" class="remove-photo" data-action="remove-photo" data-value="${kind}/${index}" aria-label="移除照片 ${index + 1}">${icon('close', 15)}</button>` : ''}
  </div>`).join('');
  return `<div class="photo-grid">${tiles}</div>`;
}

function photosField(kind, photos) {
  return `<div class="photo-field"><div class="photo-heading"><strong>照片</strong><span>${photos.length} / 3</span></div>${photoGrid(photos, kind)}
    <input id="${kind}-photos" type="file" accept="image/*" multiple hidden data-photos="${kind}">
    <div class="photo-buttons">
      <button type="button" class="button secondary" data-action="choose-photo" data-value="${kind}-photos" ${photos.length >= 3 ? 'disabled' : ''}>${icon('camera', 17)}添加照片</button>
      <button type="button" class="button secondary" data-action="demo-photo" data-value="${kind}" ${photos.length >= 3 ? 'disabled' : ''}>添加演示照片</button>
    </div></div>`;
}

function bind(route) {
  const value = bindDraft();
  if (!value) return missing('确认设备绑定', 'scan');
  const fork = value.type === 'fork';
  const power = value.type === 'liquid' ? '铅酸' : '锂电';
  const vehicles = (route.driver ? driverVehicles() : projectVehicles(value.project))
    .filter(item => item.project === value.project && [power, '待登记'].includes(item.power));
  const paired = item => Boolean(value.type === 'liquid' ? item.liquid : item.battery);
  const available = vehicles.some(item => !paired(item));
  const selectedVehicle = vehicleById(value.vehicle);
  return heading('确认设备绑定', site(value.project).name)
    + section('已识别设备', `<div class="panel list">${row({ title: value.code, subtitle: DEVICE_TYPES[value.type],
      glyph: fork ? 'fork' : 'battery', trailing: badge('已识别', 'green') })}</div>`)
    + section('绑定园区', `<div class="panel list">${row({ title: site(value.project).name, subtitle: '当前园区', glyph: 'map' })}</div>`)
    + `<form class="stack form-block" data-form="bind">
      <div class="panel padded stack">
        ${!fork ? field('绑定车辆', `<select id="bind-vehicle" name="vehicle" required>${option('', '选择对应车辆', value.vehicle)}${vehicles.map(item => option(item.id, item.body + (paired(item) ? ' · 已绑定同类设备' : ' · ' + item.brand), value.vehicle, paired(item))).join('')}</select>`, available ? '选择需要关联此设备的车辆。' : '当前没有可绑定该设备的车辆。') : ''}
        ${field('车辆品牌', `<select name="brand" required ${(!fork && selectedVehicle) || value.existing ? 'disabled' : ''}>${brandOptions(value.brand)}</select>`)}
      </div>
      ${fork ? `<section class="stack"><div class="section-heading"><h2>车辆信息</h2><span class="dim">选填</span></div><div class="panel padded stack">
        ${field('车牌号', `<input name="plate" value="${e(value.plate)}" maxlength="20" placeholder="输入车牌号">`)}
        ${field('年检到期日', `<input name="inspection" type="date" value="${e(value.inspection)}">`)}
        ${photosField('bind', value.photos)}
      </div></section>` : ''}
      <button class="button primary full" type="submit" ${!fork && !available ? 'disabled' : ''}>确认绑定</button>
    </form>`;
}

function searchBox(name) {
  return `<label class="search-box">${icon('search', 19)}<span class="sr-only">搜索品牌、车体号、设备编号</span><input type="search" data-search="${name}" autocomplete="off" spellcheck="false" placeholder="搜索品牌、车体号、设备编号" value="${e(filters[name])}"></label>`;
}

function vehicleCard(item) {
  const contract = contractFor(item.id);
  const projectHasContract = db.contracts.some(value => value.project === item.project);
  return `<button class="vehicle-card panel" data-nav="vehicle/${item.id}">
    <span class="vehicle-card-top"><span class="tile-icon">${icon('fork', 20)}</span><span class="row-copy"><strong>${e(item.body)}</strong><span>${e(item.brand)} · ${e(item.device)}</span></span>${badge(contract && contractStatus(contract) !== '已到期' ? '在租' : '闲置')}${icon('chevron', 14)}</span>
    <span class="vehicle-card-meta"><span><small>项目合同</small><b>${projectHasContract ? '已有合同' : '未创建合同'}</b></span><span><small>车辆入合同</small><b>${contract ? '已入合同' : '未入合同'}</b></span><span><small>退租日期</small><b>${e(contract?.expires || '—')}</b></span></span>
  </button>`;
}

function deviceResults() {
  const vehicles = projectVehicles().filter(item => searchMatch(filters.devices, vehicleFields(item)));
  return vehicles.length ? `<p class="results-count">${vehicles.length} 台车辆</p><div class="stack tight">${vehicles.map(vehicleCard).join('')}</div>` : empty('没有找到车辆', '可调整搜索内容或切换园区。');
}

function devices() {
  return heading('设备台账', '园区车辆与绑定设备', projectButton()) + searchBox('devices')
    + `<div id="search-results" class="results">${deviceResults()}</div>`;
}

function vehicleDetail(route) {
  const item = vehicleById(route.id);
  if (!item || (route.driver && !driverVehicles().includes(item))) return missing('车辆详情', route.driver ? 'driver-home' : 'devices');
  const contract = contractFor(item.id);
  return heading('车辆详情', site(item.project).name)
    + `<div class="panel list">${row({ title: item.body, subtitle: `${item.brand} · ${item.device}`, glyph: 'fork',
      trailing: !route.driver ? badge(contract && contractStatus(contract) !== '已到期' ? '在租' : '闲置') : '' })}</div>`
    + section('车辆档案', `<div class="panel padded">${details([
      ['车辆品牌', item.brand], ['车体号', item.body], ['设备编号', item.device], ['电池类型', item.power],
      ['车牌号', item.plate], ['年检到期日', item.inspection], ['铅酸液位设备', item.liquid], ['锂电池 ID', item.battery],
      ['锁车能力', item.lock ? '支持锁车' : '不支持锁车']
    ])}</div>`)
    + (item.photos?.length ? section('车辆照片', `<div class="panel padded">${photoGrid(item.photos)}</div>`) : '')
    + (route.driver ? `<div class="form-block">${actionButton('故障报修', 'new-repair', item.id, 'wrench', 'primary full')}</div>`
      : section('租赁信息', `<div class="panel padded">${details([['项目合同', db.contracts.some(value => value.project === item.project) ? '已有合同' : '未创建合同'],
        ['车辆入合同', contract ? '已入合同' : '未入合同'], ['退租日期', contract?.expires]])}
        ${contract ? navButton('查看租赁合同', 'contract/' + contract.id, 'file', 'secondary full') : ''}</div>`));
}

function contractResults() {
  const found = db.contracts.filter(item => searchMatch(filters.contracts, [item.name, item.number, ...item.vehicles.flatMap(id => vehicleFields(vehicleById(id)))]));
  if (!found.length) return empty('没有找到租赁合同', '可按车辆品牌、车体号或设备编号搜索。');
  return SITES.map(project => {
    const values = found.filter(item => item.project === project.id);
    if (!values.length) return '';
    return section(project.name, `<div class="panel list">${values.map(item => row({
      title: item.name, subtitle: `${item.number} · ${item.expires} 到期`, glyph: 'file', nav: 'contract/' + item.id,
      trailing: badge(contractStatus(item)) + icon('chevron', 15)
    })).join('')}</div>`, `<span class="count-label">${values.length} 份</span>`);
  }).join('');
}

function contracts() {
  return heading('租赁合同', '按园区查看租赁合同')
    + `<div class="toolbar">${searchBox('contracts')}${actionButton('创建租赁合同', 'new-contract', '', 'plus', 'primary full')}</div>
      <div id="search-results">${contractResults()}</div>`;
}

function vehicleCheckboxes(vehicles, selected, disableMembership) {
  if (!vehicles.length) return empty('当前没有车辆');
  return `<div class="check-list">${vehicles.map(item => {
    const disabled = disableMembership && Boolean(contractFor(item.id));
    return `<label class="check-row ${disabled ? 'unavailable' : ''}"><input type="checkbox" name="vehicles" value="${item.id}" ${selected.includes(item.id) ? 'checked' : ''} ${disabled ? 'disabled' : ''}>
      <span><strong>${e(item.body)}</strong><small>${e(item.brand)} · ${e(item.device)}${disableMembership ? '' : ' · ' + e(site(item.project).name)}</small></span>
      ${disabled ? badge('已入合同') : ''}</label>`;
  }).join('')}</div>`;
}

function contractNew() {
  const value = contractDraft();
  return heading('创建租赁合同', '录入合同信息并关联项目车辆')
    + `<form class="stack" data-form="contract">
      <div class="panel padded stack">
        ${field('项目 / 送达方', `<select id="contract-project" name="project">${siteOptions(value.project)}</select>`)}
        ${field('合同名称', `<input name="name" required maxlength="40" value="${e(value.name)}" placeholder="输入合同名称">`)}
        ${field('合同编号', `<input name="number" required maxlength="28" value="${e(value.number)}" placeholder="例如 HT-26025">`)}
        <div class="two-fields">
          ${field('创建日期', `<input type="date" name="started" required value="${e(value.started)}">`)}
          ${field('到期日期', `<input type="date" name="expires" required value="${e(value.expires)}">`)}
        </div><p class="fine">到期日期同步为关联车辆的退租日期。</p>
      </div>
      <div class="section-heading"><h2>我的车辆列表</h2></div>
      <div class="panel list">${vehicleCheckboxes(projectVehicles(value.project), value.vehicles, true)}</div>
      <button class="button primary full" type="submit">创建合同</button>
    </form>`;
}

function contractDetail(route) {
  const item = db.contracts.find(value => value.id === route.id);
  if (!item) return missing('合同详情', 'contracts');
  return heading('合同详情', site(item.project).name)
    + `<div class="panel list">${row({ title: item.name, subtitle: item.number, glyph: 'file', trailing: badge(contractStatus(item)) })}</div>`
    + section('合同信息', `<div class="panel padded">${details([['合同编号', item.number], ['项目 / 送达方', site(item.project).name], ['创建日期', item.started], ['到期 / 退租日期', item.expires]])}</div>`)
    + section('合同车辆', `<div class="panel list">${item.vehicles.map(id => {
      const v = vehicleById(id);
      return v ? row({ title: v.body, subtitle: `${v.brand} · ${v.device}`, nav: 'vehicle/' + id, glyph: 'fork', trailing: icon('chevron', 15) }) : '';
    }).join('')}</div>`, `<span class="count-label">${item.vehicles.length} 台</span>`);
}

function drawingMarkup(points, complete = true, cursor = null) {
  const line = points.map(pair => pair.join(',')).join(' ');
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    ${points.length > 1 ? `<${complete ? 'polygon' : 'polyline'} class="${complete ? 'fence-polygon' : 'fence-line'}" points="${line}"/>` : ''}
    ${points.map(([x, y]) => `<ellipse class="fence-point" cx="${x}" cy="${y}" rx="1.05" ry="1.55"/>`).join('')}
    ${cursor && !complete ? `<path class="fence-cursor" d="M${cursor[0] - 2.7} ${cursor[1]}h5.4m-2.7 -3.5v7"/>` : ''}</svg>`;
}

function mapDrawing(project, contents, interactive = false) {
  const tag = interactive ? 'button' : 'div';
  return `<${tag} class="map-stage ${interactive ? 'drawing-map' : ''}" ${interactive ? 'type="button" id="draw-map" data-action="map-point" aria-describedby="draw-help" aria-label="围栏绘制地图"' : 'aria-hidden="true"'}>
    ${baseMap(project)}<span class="drawing">${contents}</span></${tag}>`;
}

function fences() {
  const records = db.fences.filter(item => item.project === db.project);
  return heading('电子围栏', '管理园区作业边界', projectButton())
    + actionButton('新建围栏', 'new-fence', '', 'plus', 'primary full')
    + section('现有围栏', records.length ? `<div class="stack">${records.map(item => {
      const v = vehicleById(item.vehicle);
      return `<article class="panel fence-card">
        ${mapDrawing(site(item.project), drawingMarkup(item.points))}
        <div class="padded stack tight"><div class="card-title"><h3>${e(item.name)}</h3>${badge(item.breached ? '已越界' : '已启用')}</div>
        <p class="dim">${e(site(item.project).name)} · ${e(v?.body || '—')}</p>
        ${details([['越界动作', item.action], ['设备能力', v?.lock ? '支持锁车' : '不支持锁车']])}
        ${item.breached ? actionButton('查看围栏报警', 'show-fence-alerts', '', 'bell', 'secondary full')
          : actionButton('模拟车辆越界', 'simulate-breach', item.id, 'target', 'secondary full')}</div>
      </article>`;
    }).join('')}</div>` : empty('当前园区没有围栏', '新建围栏后可配置越界动作。'), `<span class="count-label">${records.length} 处</span>`);
}

function fenceNew() {
  const value = fenceDraft();
  const supporting = Boolean(vehicleById(value.vehicle)?.lock);
  const vehicles = projectVehicles(value.project);
  return heading('新建围栏', '绘制边界并设置越界动作')
    + `<form class="stack" data-form="fence">
      <div class="panel padded stack">
        ${field('项目 / 园区', `<select id="fence-project" name="project">${siteOptions(value.project)}</select>`)}
        ${field('围栏名称', `<input name="name" required maxlength="30" value="${e(value.name)}" placeholder="例如：装卸站北区">`)}
      </div>
      <div class="section-heading"><h2>绘制围栏</h2><span id="draw-status" class="count-label" aria-live="polite">${value.complete ? '已完成 · ' + value.points.length + ' 个顶点' : '已添加 ' + value.points.length + ' 个顶点'}</span></div>
      <div class="panel fence-card">
        ${mapDrawing(site(value.project), drawingMarkup(value.points, value.complete, value.cursor), true)}
        <div class="padded stack tight">
          <p id="draw-help" class="fine">点击地图添加顶点，至少 3 个点。键盘可用方向键定位，按回车添加。</p>
          <div class="button-pair">
            <button id="undo-point" class="button secondary" type="button" data-action="undo-point" ${value.points.length ? '' : 'disabled'}>${icon('undo', 17)}撤销一点</button>
            <button id="finish-fence" class="button secondary" type="button" data-action="finish-fence" ${value.points.length >= 3 ? '' : 'disabled'}>${value.complete ? '继续编辑' : '完成绘制'}</button>
          </div>
        </div>
      </div>
      <div class="panel padded stack">
        ${field('关联车辆', `<select id="fence-vehicle" name="vehicle" required>${option('', '选择车辆', value.vehicle)}${vehicles.map(item => option(item.id, item.body + ' · ' + item.brand, value.vehicle)).join('')}</select>`)}
        ${field('越界动作', `<select name="action">${option('报警', '报警', value.action)}${option('锁车', '锁车', value.action, !supporting)}</select>`,
          value.vehicle ? (supporting ? '该设备支持锁车，可选择报警或锁车。' : '该设备不支持锁车') : '选择车辆后查看设备支持情况。')}
      </div>
      <button type="submit" class="button primary full">保存围栏</button>
    </form>`;
}

function alerts() {
  const all = db.alerts.filter(item => vehicleById(item.vehicle)?.project === db.project);
  const records = all.filter(item => filters.alerts === '全部' || item.type === filters.alerts);
  return heading('报警管理', `${activeAlerts().length} 条待处理报警`, projectButton())
    + chips(['全部', '锂电', '铅酸', 'ADAS', '围栏'], filters.alerts, 'alert-filter')
    + (records.length ? `<div class="panel list">${records.map(alertRow).join('')}</div>` : empty('当前筛选没有报警'));
}

function alertDetail(route) {
  const item = db.alerts.find(value => value.id === route.id);
  if (!item) return missing('报警详情', 'alerts');
  const v = vehicleById(item.vehicle);
  return heading('报警详情', site(v?.project).name)
    + `<div class="panel list">${row({ title: item.title, subtitle: item.type + ' · ' + item.time, glyph: 'warning', tone: 'red',
      trailing: badge(item.resolved ? '已处理' : '待处理') })}</div>`
    + section('事件信息', `<div class="panel padded">${details([['车体号', v?.body], ['设备编号', v?.device], ['报警类型', item.type], ['风险等级', item.level], ['发生时间', item.time]])}
      <p class="body-copy">${e(item.note)}</p></div>`)
    + `<div class="form-block stack">${!item.resolved ? actionButton('处理报警', 'alert-resolve-sheet', item.id, 'check', 'primary full') : ''}
      ${v ? navButton('查看车辆', 'vehicle/' + v.id, 'fork', 'secondary full') : ''}</div>`;
}

function tickets(route) {
  const filter = route.driver ? filters.driverTickets : filters.tickets;
  const all = db.tickets.filter(item => route.driver ? item.driver === db.driver : vehicleById(item.vehicle)?.project === db.project);
  const records = all.filter(item => filter === '全部' || item.status === filter);
  return heading(route.driver ? '我的工单' : '工单管理', `${all.filter(item => item.status !== '已关闭').length} 张未关闭工单`, route.driver ? '' : projectButton())
    + chips(['全部', '待接单', '处理中', '已关闭'], filter, 'ticket-filter')
    + (records.length ? `<div class="stack tight">${records.map(item => `<button type="button" class="ticket-card panel" data-nav="ticket/${e(item.id)}">
      <span class="ticket-top"><span class="ticket-id">${e(item.id)}</span>${badge(item.status)}</span>
      <strong>${e(item.summary)}</strong><span class="ticket-meta">${e(vehicleById(item.vehicle)?.body)} · ${e(item.source)}</span>
      <span class="ticket-bottom"><span>${icon('clock', 14)}${e(item.time)}</span>${icon('chevron', 15)}</span>
    </button>`).join('')}</div>` : empty('当前筛选没有工单'));
}

function ticketDetail(route) {
  const item = db.tickets.find(value => value.id === route.id);
  if (!item || (route.driver && item.driver !== db.driver)) return missing('工单详情', 'tickets');
  const v = vehicleById(item.vehicle);
  const controls = route.driver || item.status === '已关闭' ? ''
    : item.status === '待接单' ? actionButton('接单', 'accept-sheet', item.id, 'check', 'primary full')
      : `<div class="button-pair">${actionButton('更新进度', 'progress-sheet', item.id)}${actionButton('关闭工单', 'close-ticket-sheet', item.id, '', 'primary')}</div>`;
  return heading('工单详情', `${item.id} · ${site(v?.project).name}`)
    + `<div class="panel list">${row({ title: item.summary, subtitle: item.source + ' · ' + item.time, glyph: 'wrench', trailing: badge(item.status) })}</div>`
    + section('报修信息', `<div class="panel padded">${details([['车体号', v?.body], ['车辆品牌', v?.brand], ['报修人', item.reporter], ['来源', item.source], ['优先级', item.priority]])}
      <div class="line"></div><h3>故障描述</h3><p class="body-copy">${e(item.description)}</p>
      ${item.photos?.length ? photoGrid(item.photos) : '<p class="fine">暂无照片</p>'}</div>`)
    + section('维修动态', `<ol class="timeline panel padded">${item.timeline.map(event => `<li><div><strong>${e(event.title)}</strong><time>${e(event.time)}</time></div><p>${e(event.note)}</p></li>`).join('')}</ol>`)
    + (controls ? `<div class="form-block">${controls}</div>` : '')
    + (route.driver ? `<div class="form-block">${navButton('查看我的工单', 'tickets', 'file', 'secondary full')}</div>` : '');
}

function mine(route) {
  if (route.driver) {
    const driver = driverById();
    return heading('我的', '司机账号')
      + `<div class="panel list">${row({ title: driver?.name || '司机', subtitle: driver ? phoneFormat(driver.phone) : '', glyph: 'user', trailing: badge('司机端', 'green') })}</div>`
      + section('身份切换', `<div class="panel list">${row({ title: '园区管理员', subtitle: '返回车队工作台与管理功能', glyph: 'swap',
        action: 'exit-driver', trailing: icon('chevron', 16) })}</div>`);
  }
  return heading('我的', '管理账号与司机身份')
    + `<div class="panel list">${row({ title: '园区管理员', subtitle: site().name, glyph: 'user', trailing: badge('当前身份', 'green') })}</div>`
    + section('账号管理', `<div class="panel list">${row({ title: '司机账号', subtitle: `${db.drivers.filter(item => item.enabled).length} 个已启用账号`, glyph: 'users',
      nav: 'drivers', trailing: icon('chevron', 16) })}</div>`)
    + section('身份切换', `<div class="panel list">${db.drivers.filter(item => item.enabled).map(item => row({ title: item.name,
      subtitle: '打开司机端 · ' + phoneFormat(item.phone), glyph: 'swap', action: 'open-driver', value: item.id, trailing: icon('chevron', 16) })).join('')}</div>`);
}

function drivers() {
  return heading('司机账号', '管理司机与车辆授权')
    + section('司机列表', `<div class="panel list">${db.drivers.map(item => row({ title: phoneFormat(item.phone), subtitle: `${item.name} · ${item.vehicles.length} 台车辆`,
      glyph: 'user', nav: 'driver-card/' + item.id, trailing: badge(item.enabled ? '已启用' : '已停用') + icon('chevron', 16) })).join('')}</div>`,
      `<span class="count-label">${db.drivers.length} 位</span>`)
    + `<div class="form-block">${actionButton('新增司机', 'new-driver', '', 'plus', 'primary full')}</div>`;
}

function driverNew() {
  const value = driverDraft();
  const ordered = [...db.vehicles].sort((a, b) => Number(b.project === db.project) - Number(a.project === db.project));
  return heading('新增司机', '创建账号并选择授权车辆')
    + `<form class="stack" data-form="driver">
      <div class="panel padded stack">
        ${field('司机姓名', `<input name="name" required value="${e(value.name)}" maxlength="20" placeholder="例如 王师傅">`)}
        ${field('手机号', `<input name="phone" type="tel" inputmode="tel" required value="${e(value.phone)}" maxlength="15" placeholder="输入 11 位手机号">`)}
      </div>
      <div class="section-heading"><h2>授权车辆</h2><span class="dim">选填</span></div>
      <div class="panel list">${vehicleCheckboxes(ordered, value.vehicles, false)}</div>
      <button class="button primary full" type="submit">保存司机账号</button>
    </form>`;
}

function driverCard(route) {
  const item = driverById(route.id);
  if (!item) return missing('司机资料', 'drivers');
  return heading('司机资料')
    + `<div class="panel list">${row({ title: item.name, subtitle: phoneFormat(item.phone), glyph: 'user', trailing: badge(item.enabled ? '已启用' : '已停用') })}</div>`
    + section('授权车辆', item.vehicles.length ? `<div class="panel list">${item.vehicles.map(id => {
      const v = vehicleById(id);
      return v ? row({ title: v.body, subtitle: `${v.brand} · ${site(v.project).name}`, glyph: 'fork', nav: 'vehicle/' + v.id, trailing: icon('chevron', 15) }) : '';
    }).join('')}</div>` : empty('暂无授权车辆', '司机可以在司机端通过扫码绑定车辆。'))
    + `<div class="form-block">${actionButton('打开司机端', 'open-driver', item.id, 'diagonal', 'primary full')}</div>`;
}

function driverHome() {
  const driver = driverById();
  const vehicles = driverVehicles();
  return heading('司机工作台', `${driver?.name || '司机'} · ${vehicles.length} 台授权车辆`)
    + `<div class="driver-actions">
      ${shortcut('扫码绑定', 'scan', 'scan')}
      <button type="button" class="shortcut" data-action="new-repair"><span class="tile-icon">${icon('wrench', 20)}</span><strong>故障报修</strong>${icon('chevron', 16)}</button>
    </div>`
    + section('我的车辆', vehicles.length ? `<div class="panel list">${vehicles.map(item => row({
      title: item.body, subtitle: `${item.brand} · ${site(item.project).name}`, glyph: 'fork', nav: 'vehicle/' + item.id, trailing: icon('chevron', 15)
    })).join('')}</div>` : empty('暂无授权车辆', '可扫码绑定车辆。', navButton('扫码绑定', 'scan', 'scan')))
    + section('维修服务', `<div class="panel list">${row({ title: '我的工单', subtitle: `${db.tickets.filter(item => item.driver === db.driver && item.status !== '已关闭').length} 张未关闭工单`,
      glyph: 'file', nav: 'tickets', trailing: icon('chevron', 16) })}</div>`);
}

function repair() {
  const value = repairDraft();
  const vehicles = driverVehicles();
  if (!vehicles.length) return heading('故障报修') + empty('暂无可报修车辆', '绑定车辆后即可报修。', navButton('扫码绑定', 'scan', 'scan'));
  return heading('故障报修', '填写车辆和故障情况')
    + `<form class="stack" data-form="repair">
      <div class="panel padded stack">
        ${field('报修车辆', `<select name="vehicle" required>${vehicles.map(item => option(item.id, item.body + ' · ' + item.brand, value.vehicle)).join('')}</select>`)}
        ${field('问题摘要', `<input name="summary" required maxlength="40" value="${e(value.summary)}" placeholder="例如：车辆举升有异响">`)}
        ${field('故障描述', `<textarea name="description" required rows="4" maxlength="400" placeholder="描述故障发生的时间和现象">${e(value.description)}</textarea>`)}
        ${field('优先级', `<select name="priority">${['普通', '紧急'].map(item => option(item, item, value.priority)).join('')}</select>`)}
        ${photosField('repair', value.photos)}
      </div>
      <button class="button primary full" type="submit">预览报修草稿${icon('arrow', 17)}</button>
    </form>`;
}

function repairReview() {
  const value = draft.repair;
  if (!value || !value.summary.trim() || !value.description.trim()) return missing('确认提交报修', 'repair');
  const v = vehicleById(value.vehicle);
  return heading('确认提交报修', '请核对草稿后提交')
    + `<div class="panel padded stack"><div class="card-title"><h3>${e(value.summary)}</h3>${badge('草稿')}</div>
      ${details([['报修车辆', v?.body], ['园区', site(v?.project).name], ['优先级', value.priority], ['报修人', driverById()?.name]])}
      <div class="line"></div><h3>故障描述</h3><p class="body-copy">${e(value.description)}</p>${value.photos.length ? photoGrid(value.photos) : ''}</div>
      <div class="form-block button-pair">${actionButton('返回修改', 'back')}${actionButton('确认提交', 'submit-repair', '', 'check', 'primary')}</div>`;
}

function locate() {
  const vehicles = projectVehicles();
  const markers = vehicles.map(item => `<span class="vehicle-pin ${item.working ? 'online' : ''}" style="left:${item.xy[0]}%;top:${item.xy[1]}%" title="${e(item.body)}"></span>`).join('');
  return heading('车辆定位', '园区示意位置', projectButton())
    + `<div class="panel fence-card">${mapDrawing(site(), markers)}</div>`
    + section('园区车辆', `<div class="panel list">${vehicles.map(item => row({ title: item.body, subtitle: `${item.brand} · ${item.device}`, glyph: 'pin',
      nav: 'vehicle/' + item.id, trailing: badge(item.working ? '运行中' : '停车', item.working ? 'green' : 'neutral') + icon('chevron', 15) })).join('')}</div>`);
}

function checks() {
  const vehicles = [...projectVehicles()].sort((a, b) => Number(a.check) - Number(b.check));
  return heading('班前点检', `${pendingChecks().length} 台待点检车辆`, projectButton())
    + `<div class="panel list">${vehicles.map(item => row({ title: item.body, subtitle: `${item.brand} · ${item.device}`, glyph: 'checkboard',
      nav: 'check/' + item.id, trailing: badge(item.check ? '已点检' : '待点检') + icon('chevron', 15) })).join('')}</div>`;
}

function checkDetail(route) {
  const item = vehicleById(route.id);
  if (!item) return missing('车辆点检', 'checks');
  return heading('车辆点检', site(item.project).name)
    + `<div class="panel list">${row({ title: item.body, subtitle: `${item.brand} · ${item.device}`, glyph: 'fork', trailing: badge(item.check ? '已点检' : '待点检') })}</div>`
    + (item.check ? section('点检记录', `<div class="panel padded">${details([['检查时间', item.checkTime || '12-01 08:15'], ['点检状态', '已完成'], ['备注', item.checkNote]])}</div>`)
      : section('核对点检项', `<form class="stack" data-form="check" data-vehicle="${item.id}"><div class="panel check-list">
        ${['制动与转向正常', '车灯与喇叭可用', '电池及液位状态正常'].map(label => `<label class="check-row"><input type="checkbox" name="checkItem" required><span><strong>${label}</strong></span></label>`).join('')}
        <div class="padded">${field('备注', '<textarea name="checkNote" rows="2" maxlength="120" placeholder="选填"></textarea>')}</div>
      </div><button class="button primary full" type="submit">确认完成点检</button></form>`));
}

const screens = {
  workbench, usage, scan, bind, devices, vehicle: vehicleDetail, contracts, 'contract-new': contractNew, contract: contractDetail,
  fences, 'fence-new': fenceNew, alerts, alert: alertDetail, tickets, ticket: ticketDetail, mine, drivers,
  'driver-new': driverNew, 'driver-card': driverCard, 'driver-home': driverHome, repair, 'repair-review': repairReview,
  locate, checks, check: checkDetail
};
