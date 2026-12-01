'use strict';

const DEMO_DATE = '2026-12-01';

const SITES = [
  { id: 'hc', name: '海沧物流园', city: '厦门 · 海沧', area: '港区大道', zone: '仓储作业区', dock: '装卸站', map: 'A01' },
  { id: 'jm', name: '海信江门', city: '江门 · 蓬江', area: '园区主路', zone: '成品仓库', dock: '转运站', map: 'B02' },
  { id: 'qd', name: '海信青岛', city: '青岛 · 黄岛', area: '产业大道', zone: '配套仓储区', dock: '集散站', map: 'C03' }
];

const BRANDS = ['杭叉', '丰田', '合力', '比亚迪', '现代', '三菱'];

const DEVICE_TYPES = {
  fork: '叉车',
  liquid: '铅酸液位设备',
  lithium: '锂电池 ID'
};

const SAMPLES = [
  { type: 'fork', id: 'CT9800X37232', code: 'XT:1:FORK:CT9800X37232' },
  { type: 'liquid', id: 'LVL-021', code: 'XT:1:LIQUID:LVL-021' },
  { type: 'lithium', id: 'BAT-021', code: 'XT:1:LITHIUM:BAT-021' }
];

const SEED = {
  project: 'hc',
  driver: 'd1',
  vehicles: [
    { id: 'v1', project: 'hc', body: 'CT1133L01658', device: 'XT-D1001', brand: '杭叉', power: '锂电', battery: 'BAT-018', lock: true, check: false, working: true, xy: [33, 53], work: [4.6,4.8,5.1,5.4,4.1,5.1,3.8], hours: 35.6, charged: 164.2, discharged: 142.1, cycles: 6 },
    { id: 'v2', project: 'hc', body: 'CT2084M02731', device: 'XT-D1002', brand: '丰田', power: '铅酸', liquid: 'LVL-008', lock: false, check: false, working: true, xy: [69, 34], work: [4.2,4.3,3.7,4.2,3.3,4.1,1.7], hours: 27.9, charged: 109.7, discharged: 91.5, cycles: 5 },
    { id: 'v3', project: 'hc', body: 'CT0917K33402', device: 'XT-D1003', brand: '合力', power: '铅酸', liquid: 'LVL-013', lock: false, check: true, xy: [59, 62], work: [0,0,0,0,0,0,0], hours: 0, charged: 8.6, discharged: 0, cycles: 0 },
    { id: 'v4', project: 'hc', body: 'CT3560P08217', device: 'XT-D1004', brand: '比亚迪', power: '锂电', battery: 'BAT-019', lock: true, check: true, xy: [52, 29], work: [3,3,2.3,2,0,0,0], hours: 11.9, charged: 63, discharged: 48.6, cycles: 3 },
    { id: 'v5', project: 'hc', body: 'CT5267F10823', device: 'XT-D1005', brand: '现代', power: '铅酸', lock: false, check: true, xy: [17, 40], work: [0,0,0,0,1.7,0,0], hours: 2, charged: 12.4, discharged: 8.1, cycles: 1 },
    { id: 'v6', project: 'hc', body: 'CT6628D39518', device: 'XT-D1006', brand: '三菱', power: '锂电', lock: true, check: true, xy: [79, 64], work: [0,0,0,0,0,0,0], hours: 0, charged: 0, discharged: 0, cycles: 0 },
    { id: 'v7', project: 'jm', body: 'CT4172B60356', device: 'XT-D2001', brand: '合力', power: '锂电', lock: true, check: false, working: true, xy: [63, 47], work: [3.1,3.3,2.7,5.1,3.4,2.8,2.7], hours: 25, charged: 98.3, discharged: 83.1, cycles: 4 },
    { id: 'v8', project: 'jm', body: 'CT5728N19602', device: 'XT-D2002', brand: '杭叉', power: '铅酸', liquid: 'LVL-017', lock: false, check: true, xy: [28, 55], work: [0,0,1.7,0,0,2.3,0], hours: 4.5, charged: 21, discharged: 17.9, cycles: 1 },
    { id: 'v9', project: 'qd', body: 'CT3174Q20611', device: 'XT-D3001', brand: '比亚迪', power: '锂电', lock: true, check: true, working: true, xy: [58, 50], work: [2.9,1.7,5.3,2.6,0,0,3.1], hours: 17.3, charged: 66.7, discharged: 52.2, cycles: 3 },
    { id: 'v10', project: 'qd', body: 'CT0912G71856', device: 'XT-D3002', brand: '丰田', power: '铅酸', lock: false, check: true, xy: [25, 42], work: [0,0,0,0,0,0,0], hours: 0, charged: 0, discharged: 0, cycles: 0 }
  ],
  drivers: [
    { id: 'd1', name: '陈师傅', phone: '19800004801', vehicles: ['v1'], enabled: true }
  ],
  contracts: [
    { id: 'c1', project: 'hc', name: '海沧仓储设备租赁', number: 'HT-26016', started: '2026-08-01', expires: '2026-12-18', vehicles: ['v1','v2'] },
    { id: 'c2', project: 'hc', name: '集装箱转运设备租赁', number: 'HT-26018', started: '2026-10-25', expires: '2027-03-23', vehicles: ['v4'] },
    { id: 'c3', project: 'jm', name: '江门成品库叉车租赁', number: 'HT-26020', started: '2026-10-02', expires: '2027-04-15', vehicles: ['v7'] },
    { id: 'c4', project: 'qd', name: '青岛园区仓储租赁', number: 'HT-26021', started: '2026-09-15', expires: '2026-12-26', vehicles: ['v9'] }
  ],
  alerts: [
    { id: 'a1', vehicle: 'v1', type: '锂电', title: '锂电池过温', time: '12-01 09:42', level: '高', note: '电池温度 62 °C，超过 55 °C 告警阈值。', resolved: false },
    { id: 'a2', vehicle: 'v2', type: '铅酸', title: '铅酸电池缺水', time: '12-01 08:52', level: '中', note: '液位设备报告液位偏低，请停机后检查电解液液位。', resolved: false },
    { id: 'a3', vehicle: 'v4', type: 'ADAS', title: '行人接近预警', time: '12-01 08:46', level: '高', note: '装卸站通道检测到行人进入车辆近场区域。', resolved: false },
    { id: 'a4', vehicle: 'v4', type: '围栏', title: '车辆已越界', time: '12-01 08:39', level: '中', note: '车辆离开海沧装卸区电子围栏，已记录越界事件。', resolved: false },
    { id: 'a5', vehicle: 'v1', type: '锂电', title: '锂电池过充', time: '11-30 17:32', level: '高', note: '单体电压超过充电保护阈值。', resolved: true },
    { id: 'a6', vehicle: 'v4', type: '锂电', title: '锂电池过放', time: '11-30 16:20', level: '高', note: '电池组电压低于放电保护阈值。', resolved: true },
    { id: 'a7', vehicle: 'v6', type: '锂电', title: '电池 SOC 过低', time: '11-30 15:10', level: '中', note: '当前 SOC 为 15%，请安排补电。', resolved: false },
    { id: 'a8', vehicle: 'v3', type: '铅酸', title: '铅酸电池电压异常', time: '11-30 14:11', level: '中', note: '系统检测到电池电压较额定值明显下降。', resolved: false },
    { id: 'a9', vehicle: 'v5', type: 'ADAS', title: '碰撞预警', time: '11-30 11:45', level: '高', note: '车辆附近存在碰撞风险，事件已记录。', resolved: true },
    { id: 'a10', vehicle: 'v2', type: 'ADAS', title: '超速预警', time: '11-30 10:03', level: '中', note: '当前区段实测 13 km/h，超过 10 km/h 园区限值。', resolved: false },
    { id: 'a11', vehicle: 'v7', type: '锂电', title: '电池 SOC 过低', time: '12-01 09:11', level: '中', note: '当前 SOC 为 14%，请安排补电。', resolved: false }
  ],
  fences: [
    { id: 'f1', project: 'hc', name: '海沧装卸区', vehicle: 'v4', action: '锁车', points: [[25,33],[43,25],[56,45],[45,63],[25,58]], breached: true },
    { id: 'f2', project: 'hc', name: '主仓库作业区', vehicle: 'v2', action: '报警', points: [[53,22],[79,20],[80,49],[56,51]] },
    { id: 'f3', project: 'jm', name: '成品仓转运区', vehicle: 'v7', action: '报警', points: [[30,27],[70,30],[65,67],[30,58]] }
  ],
  tickets: [
    { id: 'WO-260101', vehicle: 'v1', summary: '行驶时出现间歇异响', source: '用户报修', driver: 'd1', reporter: '陈师傅', priority: '普通', status: '待接单', time: '12-01 09:26', description: '低速转弯时右前轮附近出现间歇异响，停车后暂未发现松动。', photos: [], timeline: [{ title: '提交报修', time: '12-01 09:26', note: '陈师傅提交报修，等待接单。' }] },
    { id: 'WO-260102', vehicle: 'v2', summary: '铅酸电池液位过低', source: '设备自动报修', reporter: '设备 XT-D1002', priority: '紧急', status: '处理中', time: '12-01 08:52', description: '液位检测设备持续上报低液位，需要到场检查电解液。', photos: [], timeline: [{ title: '设备自动报修', time: '12-01 08:52', note: '铅酸液位预警触发。' },{ title: '管理员接单', time: '12-01 09:01', note: '已安排园区设备维护人员。' }] },
    { id: 'WO-260103', vehicle: 'v1', summary: '仪表间歇断电', source: '用户报修', driver: 'd1', reporter: '陈师傅', priority: '普通', status: '已关闭', time: '11-29 13:20', description: '仪表工作时偶尔黑屏，车辆已停在仓库检修区。', photos: [], timeline: [{ title: '提交报修', time: '11-29 13:20', note: '陈师傅提交报修。' },{ title: '管理员接单', time: '11-29 13:42', note: '已到场排查线路。' },{ title: '关闭工单', time: '11-29 16:10', note: '重新固定仪表电源接头，试车正常。' }] },
    { id: 'WO-260104', vehicle: 'v6', summary: '充电接口保护盖松动', source: '用户报修', reporter: '园区管理员', priority: '普通', status: '待接单', time: '11-30 14:40', description: '充电接口保护盖无法锁紧，请检查固定件。', photos: [], timeline: [{ title: '提交报修', time: '11-30 14:40', note: '管理员登记设备故障。' }] },
    { id: 'WO-260105', vehicle: 'v7', summary: '举升动作响应偏慢', source: '用户报修', reporter: '江门现场调度', priority: '普通', status: '待接单', time: '12-01 09:11', description: '举升先有约两秒延时，请检查液压油及控制线路。', photos: [], timeline: [{ title: '提交报修', time: '12-01 09:11', note: '现场调度登记设备故障。' }] }
  ]
};
