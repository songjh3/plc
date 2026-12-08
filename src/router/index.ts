import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";
import NProgress from "nprogress";
import "nprogress/nprogress.css";

const Layout = () => import("@/layouts/index.vue");

const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/login/index.vue"),
    meta: { title: "登录", hidden: true },
  },
  {
    path: "/bigscreen",
    name: "BigScreen",
    component: () => import("@/views/bigscreen/index.vue"),
    meta: { title: "数据大屏", hidden: true },
  },
  // 首页
  {
    path: "/",
    component: Layout,
    redirect: "/dashboard",
    meta: { title: "首页", icon: "HomeOutlined" },
    children: [
      {
        path: "dashboard",
        name: "Dashboard",
        component: () => import("@/views/dashboard/index.vue"),
        meta: { title: "首页", affix: true },
      },
    ],
  },
  // 生产管理
  {
    path: "/production",
    component: Layout,
    redirect: "/production/monitor",
    meta: { title: "生产管理", icon: "FundOutlined" },
    children: [
      {
        path: "monitor",
        name: "ProdMonitor",
        component: () => import("@/views/production/monitor.vue"),
        meta: { title: "产线监控" },
      },
      {
        path: "plan",
        name: "ProdPlan",
        component: () => import("@/views/production/plan.vue"),
        meta: { title: "生产计划" },
      },
      {
        path: "trace",
        name: "ProdTrace",
        component: () => import("@/views/production/trace.vue"),
        meta: { title: "生产追溯" },
      },
    ],
  },
  // 设备管理
  {
    path: "/device",
    component: Layout,
    redirect: "/device/list",
    meta: { title: "设备管理", icon: "ClusterOutlined" },
    children: [
      {
        path: "list",
        name: "DeviceList",
        component: () => import("@/views/device/list.vue"),
        meta: { title: "设备台账" },
      },
      {
        path: "monitor",
        name: "DeviceMonitor",
        component: () => import("@/views/monitor/realtime.vue"),
        meta: { title: "设备监控" },
      },
      {
        path: "maintenance",
        name: "DeviceMaintenance",
        component: () => import("@/views/device/maintenance.vue"),
        meta: { title: "设备维保" },
      },
    ],
  },
  // AGV调度
  {
    path: "/agv",
    component: Layout,
    redirect: "/agv/monitor",
    meta: { title: "AGV调度", icon: "CarOutlined" },
    children: [
      {
        path: "monitor",
        name: "AgvMonitor",
        component: () => import("@/views/agv/monitor.vue"),
        meta: { title: "AGV监控" },
      },
      {
        path: "dispatch",
        name: "AgvDispatch",
        component: () => import("@/views/agv/dispatch.vue"),
        meta: { title: "任务调度" },
      },
      {
        path: "map",
        name: "AgvMap",
        component: () => import("@/views/agv/map.vue"),
        meta: { title: "工厂物流仿真" },
      },
    ],
  },
  // 仓储管理
  {
    path: "/warehouse",
    component: Layout,
    redirect: "/warehouse/inventory",
    meta: { title: "仓储管理", icon: "AppstoreOutlined" },
    children: [
      {
        path: "inventory",
        name: "WhInventory",
        component: () => import("@/views/warehouse/inventory.vue"),
        meta: { title: "库存管理" },
      },
      {
        path: "inbound",
        name: "WhInbound",
        component: () => import("@/views/warehouse/inbound.vue"),
        meta: { title: "入库管理" },
      },
      {
        path: "outbound",
        name: "WhOutbound",
        component: () => import("@/views/warehouse/outbound.vue"),
        meta: { title: "出库管理" },
      },
      {
        path: "rack",
        name: "WhRack",
        component: () => import("@/views/warehouse/rack.vue"),
        meta: { title: "货位管理" },
      },
    ],
  },
  // 基础数据
  {
    path: "/basic",
    component: Layout,
    redirect: "/basic/product",
    meta: { title: "基础数据", icon: "TableOutlined" },
    children: [
      {
        path: "product",
        name: "ProductManage",
        component: () => import("@/views/basic/product.vue"),
        meta: { title: "产品管理" },
      },
      {
        path: "process",
        name: "ProcessManage",
        component: () => import("@/views/basic/process.vue"),
        meta: { title: "工艺管理" },
      },
      {
        path: "bom",
        name: "BomManage",
        component: () => import("@/views/basic/bom.vue"),
        meta: { title: "BOM管理" },
      },
    ],
  },
  // 历史数据
  {
    path: "/history",
    component: Layout,
    redirect: "/history/data",
    meta: { title: "历史数据", icon: "DatabaseOutlined" },
    children: [
      {
        path: "data",
        name: "HistoryData",
        component: () => import("@/views/history/index.vue"),
        meta: { title: "数据查询" },
      },
      {
        path: "report",
        name: "HistoryReport",
        component: () => import("@/views/history/report.vue"),
        meta: { title: "报表统计" },
      },
    ],
  },
  // 报警管理
  {
    path: "/alarm",
    component: Layout,
    redirect: "/alarm/realtime",
    meta: { title: "报警管理", icon: "WarningOutlined" },
    children: [
      {
        path: "realtime",
        name: "RealtimeAlarm",
        component: () => import("@/views/alarm/realtime.vue"),
        meta: { title: "实时报警" },
      },
      {
        path: "history",
        name: "AlarmHistory",
        component: () => import("@/views/alarm/history.vue"),
        meta: { title: "历史报警" },
      },
    ],
  },
  // 系统配置
  {
    path: "/system",
    component: Layout,
    redirect: "/system/control",
    meta: { title: "系统配置", icon: "SettingOutlined" },
    children: [
      {
        path: "control",
        name: "SystemControl",
        component: () => import("@/views/system/index.vue"),
        meta: { title: "系统控制" },
      },
    ],
  },
  // 系统管理
  {
    path: "/system-manage",
    component: Layout,
    redirect: "/system-manage/menu",
    meta: { title: "系统管理", icon: "TeamOutlined" },
    children: [
      {
        path: "menu",
        name: "MenuManage",
        component: () => import("@/views/system-manage/menu.vue"),
        meta: { title: "菜单管理" },
      },
      {
        path: "role",
        name: "RoleManage",
        component: () => import("@/views/system-manage/role.vue"),
        meta: { title: "角色管理" },
      },
      {
        path: "department",
        name: "DepartmentManage",
        component: () => import("@/views/system-manage/department.vue"),
        meta: { title: "部门管理" },
      },
      {
        path: "user",
        name: "UserManage",
        component: () => import("@/views/system-manage/user.vue"),
        meta: { title: "人员管理" },
      },
      {
        path: "dict",
        name: "DictManage",
        component: () => import("@/views/system-manage/dict.vue"),
        meta: { title: "字典管理" },
      },
      {
        path: "param",
        name: "ParamManage",
        component: () => import("@/views/system-manage/param.vue"),
        meta: { title: "控制参数" },
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  NProgress.start();
  document.title = (to.meta.title as string) || "PLC控制系统";

  const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
  const isLoginRoute = to.path === "/login";

  if (isLoginRoute) {
    next();
  } else if (!isLoggedIn) {
    next("/login");
  } else {
    next();
  }
});

router.afterEach(() => {
  NProgress.done();
});

export default router;
