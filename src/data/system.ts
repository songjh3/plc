import { reactive } from "vue";

/** 菜单：M 目录 / C 菜单 / F 按钮 */
export interface SysMenu {
  id: number;
  parentId: number;
  name: string;
  path: string;
  component: string;
  icon: string;
  permission: string;
  type: "M" | "C" | "F";
  order: number;
  status: "1" | "0";
}

export interface SysRole {
  id: number;
  name: string;
  code: string;
  remark: string;
  menuIds: number[];
  status: "1" | "0";
}

export interface SysDept {
  id: number;
  parentId: number;
  name: string;
  code: string;
  orderNum: number;
  leader: string;
  phone: string;
  email: string;
  status: "1" | "0";
}

export interface DataPermissions {
  factory: number[];
  workshop: number[];
  line: number[];
  station: number[];
}

export interface SysUser {
  id: number;
  username: string;
  password: string;
  realName: string;
  deptId: number;
  roleIds: number[];
  phone: string;
  email: string;
  status: "1" | "0";
  dataPermissions: DataPermissions;
}

export interface SysDict {
  id: number;
  code: string;
  name: string;
  status: "1" | "0";
  remark: string;
}

export interface SysDictItem {
  id: number;
  dictId: number;
  label: string;
  value: string;
  sort: number;
  status: "1" | "0";
}

export interface SysParam {
  id: number;
  key: string;
  name: string;
  value: string;
  remark: string;
}

export interface RefItem {
  id: number;
  code: string;
  name: string;
  status: "1" | "0";
  [key: string]: any;
}

/* ---------------- 菜单（与本系统路由一致） ---------------- */
const M = (
  id: number,
  parentId: number,
  name: string,
  path: string,
  component: string,
  icon: string,
  order: number,
  type: "M" | "C" | "F" = "C",
  permission = ""
): SysMenu => ({
  id,
  parentId,
  name,
  path,
  component,
  icon,
  permission,
  type,
  order,
  status: "1",
});

export const sysMenus = reactive<SysMenu[]>([
  M(1, 0, "首页", "/dashboard", "dashboard/index", "HomeOutlined", 1),
  M(10, 0, "生产管理", "/production", "Layout", "FundOutlined", 2, "M"),
  M(11, 10, "产线监控", "/production/monitor", "production/monitor", "", 1),
  M(12, 10, "生产计划", "/production/plan", "production/plan", "", 2),
  M(13, 10, "生产追溯", "/production/trace", "production/trace", "", 3),
  M(20, 0, "设备管理", "/device", "Layout", "ClusterOutlined", 3, "M"),
  M(21, 20, "设备台账", "/device/list", "device/list", "", 1),
  M(22, 20, "设备监控", "/device/monitor", "monitor/realtime", "", 2),
  M(23, 20, "设备维保", "/device/maintenance", "device/maintenance", "", 3),
  M(30, 0, "AGV调度", "/agv", "Layout", "CarOutlined", 4, "M"),
  M(31, 30, "AGV监控", "/agv/monitor", "agv/monitor", "", 1),
  M(32, 30, "任务调度", "/agv/dispatch", "agv/dispatch", "", 2),
  M(33, 30, "工厂物流仿真", "/agv/map", "agv/map", "", 3),
  M(40, 0, "仓储管理", "/warehouse", "Layout", "AppstoreOutlined", 5, "M"),
  M(41, 40, "库存管理", "/warehouse/inventory", "warehouse/inventory", "", 1),
  M(42, 40, "入库管理", "/warehouse/inbound", "warehouse/inbound", "", 2),
  M(43, 40, "出库管理", "/warehouse/outbound", "warehouse/outbound", "", 3),
  M(44, 40, "货位管理", "/warehouse/rack", "warehouse/rack", "", 4),
  M(50, 0, "基础数据", "/basic", "Layout", "TableOutlined", 6, "M"),
  M(51, 50, "产品管理", "/basic/product", "basic/product", "", 1),
  M(52, 50, "工艺管理", "/basic/process", "basic/process", "", 2),
  M(53, 50, "BOM管理", "/basic/bom", "basic/bom", "", 3),
  M(60, 0, "历史数据", "/history", "Layout", "DatabaseOutlined", 7, "M"),
  M(61, 60, "数据查询", "/history/data", "history/index", "", 1),
  M(62, 60, "报表统计", "/history/report", "history/report", "", 2),
  M(70, 0, "报警管理", "/alarm", "Layout", "WarningOutlined", 8, "M"),
  M(71, 70, "实时报警", "/alarm/realtime", "alarm/realtime", "", 1),
  M(72, 70, "历史报警", "/alarm/history", "alarm/history", "", 2),
  M(80, 0, "系统配置", "/system", "Layout", "SettingOutlined", 9, "M"),
  M(81, 80, "系统控制", "/system/control", "system/index", "", 1),
  M(90, 0, "系统管理", "/system-manage", "Layout", "TeamOutlined", 10, "M"),
  M(91, 90, "菜单管理", "/system-manage/menu", "system-manage/menu", "", 1),
  M(92, 90, "角色管理", "/system-manage/role", "system-manage/role", "", 2),
  M(93, 90, "部门管理", "/system-manage/department", "system-manage/department", "", 3),
  M(94, 90, "人员管理", "/system-manage/user", "system-manage/user", "", 4),
  M(95, 90, "字典管理", "/system-manage/dict", "system-manage/dict", "", 5),
  M(96, 90, "控制参数", "/system-manage/param", "system-manage/param", "", 6),
  // 按钮级权限点
  M(101, 12, "新增计划", "", "", "Pointer", 99, "F", "production:plan:add"),
  M(102, 21, "新增设备", "", "", "Pointer", 99, "F", "device:list:add"),
  M(103, 41, "库存调整", "", "", "Pointer", 99, "F", "warehouse:inventory:adjust"),
  M(104, 91, "新增菜单", "", "", "Pointer", 99, "F", "system:menu:add"),
  M(105, 91, "编辑菜单", "", "", "Pointer", 99, "F", "system:menu:edit"),
  M(106, 91, "删除菜单", "", "", "Pointer", 99, "F", "system:menu:remove"),
  M(107, 92, "保存角色权限", "", "", "Pointer", 99, "F", "system:role:perm"),
  M(108, 93, "新增部门", "", "", "Pointer", 99, "F", "system:dept:add"),
  M(109, 93, "编辑部门", "", "", "Pointer", 99, "F", "system:dept:edit"),
  M(110, 93, "删除部门", "", "", "Pointer", 99, "F", "system:dept:remove"),
  M(111, 94, "新增人员", "", "", "Pointer", 99, "F", "system:user:add"),
  M(112, 94, "编辑人员", "", "", "Pointer", 99, "F", "system:user:edit"),
  M(113, 94, "删除人员", "", "", "Pointer", 99, "F", "system:user:remove"),
  M(114, 94, "重置密码", "", "", "Pointer", 99, "F", "system:user:reset"),
  M(115, 94, "人员数据权限", "", "", "Pointer", 99, "F", "system:user:dataperm"),
]);

/* ---------------- 角色 ---------------- */
export const sysRoles = reactive<SysRole[]>([
  {
    id: 1,
    name: "超级管理员",
    code: "ADMIN",
    remark: "系统全部权限",
    menuIds: sysMenus.map((m) => m.id),
    status: "1",
  },
  {
    id: 2,
    name: "生产主管",
    code: "PRODUCTION",
    remark: "生产管理、基础数据、历史数据",
    menuIds: [1, 10, 11, 12, 13, 101, 50, 51, 52, 53, 60, 61, 62, 20, 21, 22, 23],
    status: "1",
  },
  {
    id: 3,
    name: "操作员",
    code: "OPERATOR",
    remark: "产线监控与生产作业",
    menuIds: [1, 10, 11, 12, 13, 60, 61],
    status: "1",
  },
  {
    id: 4,
    name: "仓库管理员",
    code: "WAREHOUSE",
    remark: "仓储管理全部权限",
    menuIds: [1, 40, 41, 42, 43, 44, 103, 60, 61, 62],
    status: "1",
  },
  {
    id: 5,
    name: "AGV调度员",
    code: "AGV",
    remark: "AGV 调度与监控",
    menuIds: [1, 30, 31, 32, 33],
    status: "1",
  },
  {
    id: 6,
    name: "设备维护员",
    code: "MAINTENANCE",
    remark: "设备台账、监控与维保",
    menuIds: [1, 20, 21, 22, 23, 102, 70, 71, 72],
    status: "1",
  },
  {
    id: 7,
    name: "质量检验员",
    code: "QC",
    remark: "历史数据与报警管理",
    menuIds: [1, 60, 61, 62, 70, 71, 72, 50, 51],
    status: "1",
  },
  {
    id: 8,
    name: "系统管理员",
    code: "SYS_ADMIN",
    remark: "系统配置与系统管理",
    menuIds: [1, 80, 81, 90, 91, 92, 93, 94, 95, 96, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115],
    status: "1",
  },
  {
    id: 9,
    name: "访客",
    code: "GUEST",
    remark: "只读权限",
    menuIds: [1, 10, 11, 60, 61],
    status: "1",
  },
  {
    id: 10,
    name: "数据分析师",
    code: "ANALYST",
    remark: "数据查询与报表",
    menuIds: [1, 60, 61, 62, 70, 71, 72],
    status: "1",
  },
]);

/* ---------------- 部门 ---------------- */
export const sysDepts = reactive<SysDept[]>([
  { id: 100, parentId: 0, name: "总公司", code: "ROOT", orderNum: 0, leader: "张总", phone: "13800000000", email: "root@example.com", status: "1" },
  { id: 101, parentId: 100, name: "生产部", code: "PROD", orderNum: 1, leader: "李经理", phone: "13800000001", email: "prod@example.com", status: "1" },
  { id: 102, parentId: 100, name: "技术部", code: "TECH", orderNum: 2, leader: "王经理", phone: "13800000002", email: "tech@example.com", status: "1" },
  { id: 103, parentId: 100, name: "运维部", code: "OPS", orderNum: 3, leader: "赵经理", phone: "13800000003", email: "ops@example.com", status: "1" },
  { id: 104, parentId: 100, name: "仓储部", code: "WH", orderNum: 4, leader: "孙经理", phone: "13800000004", email: "wh@example.com", status: "1" },
  { id: 105, parentId: 100, name: "质量部", code: "QA", orderNum: 5, leader: "周经理", phone: "13800000005", email: "qa@example.com", status: "1" },
  { id: 1011, parentId: 101, name: "一车间", code: "W01", orderNum: 1, leader: "刘主任", phone: "13800000011", email: "w01@example.com", status: "1" },
  { id: 1012, parentId: 101, name: "二车间", code: "W02", orderNum: 2, leader: "陈主任", phone: "13800000012", email: "w02@example.com", status: "1" },
  { id: 1013, parentId: 101, name: "三车间", code: "W03", orderNum: 3, leader: "吴主任", phone: "13800000013", email: "w03@example.com", status: "1" },
  { id: 1021, parentId: 102, name: "研发组", code: "RD", orderNum: 1, leader: "郑工", phone: "13800000021", email: "rd@example.com", status: "1" },
  { id: 1022, parentId: 102, name: "实施组", code: "IMP", orderNum: 2, leader: "冯工", phone: "13800000022", email: "imp@example.com", status: "1" },
  { id: 1031, parentId: 103, name: "设备维护组", code: "MNT", orderNum: 1, leader: "蒋工", phone: "13800000031", email: "mnt@example.com", status: "1" },
  { id: 1032, parentId: 103, name: "系统运维组", code: "SYS", orderNum: 2, leader: "韩工", phone: "13800000032", email: "sys@example.com", status: "1" },
]);

/* ---------------- 人员 ---------------- */
const dp = (f: number[], w: number[], l: number[], s: number[]): DataPermissions => ({
  factory: f,
  workshop: w,
  line: l,
  station: s,
});
const seq = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export const sysUsers = reactive<SysUser[]>([
  { id: 1, username: "admin", password: "123456", realName: "系统管理员", deptId: 102, roleIds: [1], phone: "13800000000", email: "admin@example.com", status: "1", dataPermissions: dp([1, 2], seq(3), seq(6), seq(18)) },
  { id: 2, username: "zhangsc", password: "123456", realName: "张生产", deptId: 101, roleIds: [2], phone: "13800000001", email: "zhangsc@example.com", status: "1", dataPermissions: dp([1], [1, 2], [1, 2, 3], seq(9)) },
  { id: 3, username: "liop", password: "123456", realName: "李操作", deptId: 101, roleIds: [3], phone: "13800000002", email: "liop@example.com", status: "1", dataPermissions: dp([1], [1], [1, 2], seq(6)) },
  { id: 4, username: "wangwh", password: "123456", realName: "王维护", deptId: 103, roleIds: [6], phone: "13800000003", email: "wangwh@example.com", status: "1", dataPermissions: dp([1], [1], [1], [1, 2, 3]) },
  { id: 5, username: "zhaowh", password: "123456", realName: "赵仓库", deptId: 104, roleIds: [4], phone: "13800000004", email: "zhaowh@example.com", status: "1", dataPermissions: dp([1], [2], [3], [7, 8, 9]) },
  { id: 6, username: "zhouq", password: "123456", realName: "周质检", deptId: 105, roleIds: [7], phone: "13800000005", email: "zhouq@example.com", status: "1", dataPermissions: dp([1], [1], [1, 2], seq(6)) },
  { id: 7, username: "wuop2", password: "123456", realName: "吴操作", deptId: 1011, roleIds: [3], phone: "13800000006", email: "wuop@example.com", status: "1", dataPermissions: dp([1], [1], [3], [7, 8, 9]) },
  { id: 8, username: "zhengdev", password: "123456", realName: "郑开发", deptId: 1021, roleIds: [8], phone: "13800000007", email: "zheng@example.com", status: "1", dataPermissions: dp([1, 2], seq(3), seq(6), seq(18)) },
  { id: 9, username: "fengsy", password: "123456", realName: "冯运维", deptId: 1032, roleIds: [6], phone: "13800000008", email: "feng@example.com", status: "1", dataPermissions: dp([1], [1], [1, 2], seq(6)) },
  { id: 10, username: "jiangagv", password: "123456", realName: "蒋调度", deptId: 101, roleIds: [5], phone: "13800000009", email: "jiang@example.com", status: "1", dataPermissions: dp([1], [1, 2], [1, 2, 3], seq(9)) },
  { id: 11, username: "hanit", password: "123456", realName: "韩IT", deptId: 1032, roleIds: [8], phone: "13800000010", email: "han@example.com", status: "1", dataPermissions: dp([1, 2], seq(3), seq(6), seq(18)) },
  { id: 12, username: "guest01", password: "123456", realName: "访客用户", deptId: 101, roleIds: [9], phone: "13800000011", email: "guest@example.com", status: "0", dataPermissions: dp([], [], [], []) },
]);

/* ---------------- 字典 ---------------- */
const dictDefs: Array<[string, string, Array<[string, string]>]> = [
  ["material_type", "物料类型", [["成品", "成品"], ["关键件", "关键件"], ["普通件", "普通件"], ["原材料", "原材料"]]],
  ["order_status", "工单状态", [["待生产", "待生产"], ["生产中", "生产中"], ["已完成", "已完成"], ["已关闭", "已关闭"]]],
  ["scan_type", "扫码类型", [["上线", "上线"], ["过站", "过站"], ["下线", "下线"]]],
  ["check_result", "点检结果", [["正常", "正常"], ["异常", "异常"]]],
  ["process_type", "工序", [
    ["上料", "上料"], ["钣金", "钣金"], ["焊接", "焊接"], ["注塑", "注塑"],
    ["装配", "装配"], ["检测", "检测"], ["包装", "包装"], ["入库", "入库"],
  ]],
];

export const sysDicts = reactive<SysDict[]>([]);
export const sysDictItems = reactive<SysDictItem[]>([]);
let diId = 1;
dictDefs.forEach((dct, i) => {
  sysDicts.push({ id: i + 1, code: dct[0], name: dct[1], status: "1", remark: "" });
  dct[2].forEach((item, k) => {
    sysDictItems.push({ id: diId++, dictId: i + 1, label: item[0], value: item[1], sort: k + 1, status: "1" });
  });
});

/* ---------------- 控制参数 ---------------- */
export const sysParams = reactive<SysParam[]>([
  { id: 1, key: "BARCODE_PREFIX", name: "条码前缀", value: "PLC", remark: "工单条码生成前缀" },
  { id: 2, key: "OVERFLOW_CHECK", name: "容器超量校验", value: "1", remark: "1 开启 / 0 关闭；扫码装箱时校验容量" },
  { id: 3, key: "DEFAULT_PRINT_COPIES", name: "默认打印份数", value: "2", remark: "打印预览默认份数" },
  { id: 4, key: "DEFAULT_SAMPLING_RULE", name: "默认抽样规则", value: "1", remark: "检验单默认抽样规则 ID" },
  { id: 5, key: "SYSTEM_NAME", name: "系统名称", value: "PLC控制系统", remark: "顶部显示名称" },
]);

/* ---------------- 数据权限参照：工厂 / 车间 / 产线 / 工站 ---------------- */
export const refFactories = reactive<RefItem[]>([
  { id: 1, code: "F01", name: "一厂", status: "1", address: "佛山市顺德区" },
  { id: 2, code: "F02", name: "二厂", status: "1", address: "佛山市高明区" },
]);

export const refWorkshops = reactive<RefItem[]>([
  { id: 1, factoryId: 1, code: "W01", name: "总装一车间", status: "1" },
  { id: 2, factoryId: 1, code: "W02", name: "总装二车间", status: "1" },
  { id: 3, factoryId: 2, code: "W03", name: "前工序车间", status: "1" },
]);

export const refLines = reactive<RefItem[]>([
  { id: 1, workshopId: 1, code: "L01", name: "总装一线", status: "1" },
  { id: 2, workshopId: 1, code: "L02", name: "总装二线", status: "1" },
  { id: 3, workshopId: 2, code: "L03", name: "总装三线", status: "1" },
  { id: 4, workshopId: 3, code: "L04", name: "钣金前工序线", status: "1" },
  { id: 5, workshopId: 3, code: "L05", name: "铜管前工序线", status: "1" },
  { id: 6, workshopId: 3, code: "L06", name: "注塑前工序线", status: "0" },
]);

export const refStations = reactive<RefItem[]>([]);
{
  const stationTypes = ["上料", "装配", "检测"];
  let sid = 1;
  for (const line of refLines) {
    for (let i = 0; i < 3; i++) {
      refStations.push({
        id: sid++,
        lineId: line.id,
        code: `S${String(sid - 1).padStart(2, "0")}`,
        name: `${line.name}·${stationTypes[i]}站`,
        status: line.status,
      });
    }
  }
}

/* ---------------- 工具函数 ---------------- */
/** 将扁平列表构建为树形结构 */
export function buildTree<T extends { id: number; parentId?: number }>(
  list: T[],
  parentId = 0
): Array<T & { children: Array<T & { children: any[] }> }> {
  return (list
    .filter((item) => Number((item as any).parentId ?? parentId) === parentId)
    .sort((a, b) => {
      const ao = Number((a as any).order ?? (a as any).orderNum ?? 0);
      const bo = Number((b as any).order ?? (b as any).orderNum ?? 0);
      return ao - bo;
    })
    .map((item) => ({
      ...item,
      children: buildTree(list, item.id),
    })) as unknown) as Array<T & { children: Array<T & { children: any[] }> }>;
}

/** 判断 childId 是否为 ancestorId 的子孙（用于编辑时排除自身子树） */
export function isDescendant(
  list: Array<{ id: number; parentId?: number }>,
  ancestorId: number,
  childId: number
): boolean {
  const find = (id: number, guard = new Set<number>()): boolean => {
    if (guard.has(id)) return false;
    guard.add(id);
    const node = list.find((m) => Number(m.id) === id);
    if (!node) return false;
    const pid = Number((node as any).parentId ?? 0);
    if (pid === ancestorId) return true;
    return find(pid, guard);
  };
  return find(childId);
}

/** 参照名称 */
export function refName(list: RefItem[], id: number | undefined): string {
  if (id === undefined || id === null) return "—";
  return list.find((x) => Number(x.id) === Number(id))?.name || "—";
}
