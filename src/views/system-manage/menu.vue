<template>
  <div class="menu-manage page-container">
    <a-card>
      <div class="card-header">
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增菜单
        </a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="menuList"
        row-key="id"
        :pagination="false"
        default-expand-all-rows
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'icon'">
            <component :is="record.icon" v-if="record.icon" />
          </template>
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'M' ? 'blue' : record.type === 'C' ? 'green' : 'orange'">
              {{ record.type === 'M' ? '目录' : record.type === 'C' ? '菜单' : '按钮' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'success' : 'default'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" size="small" @click="handleDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal v-model:open="modalVisible" :title="modalTitle" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="菜单类型">
          <a-radio-group v-model:value="form.type">
            <a-radio value="M">目录</a-radio>
            <a-radio value="C">菜单</a-radio>
            <a-radio value="F">按钮</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="菜单名称">
          <a-input v-model:value="form.menuName" placeholder="请输入菜单名称" />
        </a-form-item>
        <a-form-item label="上级菜单">
          <a-tree-select
            v-model:value="form.parentId"
            :tree-data="menuTree"
            placeholder="请选择上级菜单"
            allow-clear
            tree-default-expand-all
          />
        </a-form-item>
        <a-form-item v-if="form.type !== 'F'" label="路由地址">
          <a-input v-model:value="form.path" placeholder="请输入路由地址" />
        </a-form-item>
        <a-form-item v-if="form.type === 'C'" label="组件路径">
          <a-input v-model:value="form.component" placeholder="请输入组件路径" />
        </a-form-item>
        <a-form-item label="状态">
          <a-radio-group v-model:value="form.status">
            <a-radio :value="1">启用</a-radio>
            <a-radio :value="0">禁用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

const columns = [
  { title: "菜单名称", dataIndex: "menuName", key: "menuName", width: 200 },
  { title: "图标", dataIndex: "icon", key: "icon", width: 80 },
  { title: "类型", dataIndex: "type", key: "type", width: 80 },
  { title: "路由地址", dataIndex: "path", key: "path", width: 150 },
  { title: "组件路径", dataIndex: "component", key: "component", width: 200 },
  { title: "状态", key: "status", width: 80 },
  { title: "排序", dataIndex: "orderNum", key: "orderNum", width: 80 },
  { title: "操作", key: "action", width: 150 },
];

const menuList = ref([
  { id: 1, menuName: "首页", icon: "HomeOutlined", type: "C", path: "dashboard", component: "@/views/dashboard/index.vue", status: 1, orderNum: 1, parentId: 0 },
  { id: 2, menuName: "生产管理", icon: "FundOutlined", type: "M", path: "production", component: "", status: 1, orderNum: 2, parentId: 0 },
  { id: 21, menuName: "产线监控", icon: "", type: "C", path: "monitor", component: "@/views/production/monitor.vue", status: 1, orderNum: 1, parentId: 2 },
  { id: 22, menuName: "生产计划", icon: "", type: "C", path: "plan", component: "@/views/production/plan.vue", status: 1, orderNum: 2, parentId: 2 },
  { id: 23, menuName: "生产追溯", icon: "", type: "C", path: "trace", component: "@/views/production/trace.vue", status: 1, orderNum: 3, parentId: 2 },
  { id: 3, menuName: "设备管理", icon: "ClusterOutlined", type: "M", path: "device", component: "", status: 1, orderNum: 3, parentId: 0 },
  { id: 31, menuName: "设备台账", icon: "", type: "C", path: "list", component: "@/views/device/list.vue", status: 1, orderNum: 1, parentId: 3 },
  { id: 32, menuName: "设备监控", icon: "", type: "C", path: "monitor", component: "@/views/monitor/realtime.vue", status: 1, orderNum: 2, parentId: 3 },
  { id: 33, menuName: "设备维保", icon: "", type: "C", path: "maintenance", component: "@/views/device/maintenance.vue", status: 1, orderNum: 3, parentId: 3 },
  { id: 4, menuName: "AGV调度", icon: "CarOutlined", type: "M", path: "agv", component: "", status: 1, orderNum: 4, parentId: 0 },
  { id: 41, menuName: "AGV监控", icon: "", type: "C", path: "monitor", component: "@/views/agv/monitor.vue", status: 1, orderNum: 1, parentId: 4 },
  { id: 42, menuName: "任务调度", icon: "", type: "C", path: "dispatch", component: "@/views/agv/dispatch.vue", status: 1, orderNum: 2, parentId: 4 },
  { id: 43, menuName: "地图管理", icon: "", type: "C", path: "map", component: "@/views/agv/map.vue", status: 1, orderNum: 3, parentId: 4 },
  { id: 5, menuName: "仓储管理", icon: "AppstoreOutlined", type: "M", path: "warehouse", component: "", status: 1, orderNum: 5, parentId: 0 },
  { id: 51, menuName: "库存管理", icon: "", type: "C", path: "inventory", component: "@/views/warehouse/inventory.vue", status: 1, orderNum: 1, parentId: 5 },
  { id: 52, menuName: "入库管理", icon: "", type: "C", path: "inbound", component: "@/views/warehouse/inbound.vue", status: 1, orderNum: 2, parentId: 5 },
  { id: 53, menuName: "出库管理", icon: "", type: "C", path: "outbound", component: "@/views/warehouse/outbound.vue", status: 1, orderNum: 3, parentId: 5 },
  { id: 54, menuName: "货位管理", icon: "", type: "C", path: "rack", component: "@/views/warehouse/rack.vue", status: 1, orderNum: 4, parentId: 5 },
  { id: 6, menuName: "基础数据", icon: "AppstoreOutlined", type: "M", path: "basic", component: "", status: 1, orderNum: 6, parentId: 0 },
  { id: 61, menuName: "产品管理", icon: "", type: "C", path: "product", component: "@/views/basic/product.vue", status: 1, orderNum: 1, parentId: 6 },
  { id: 62, menuName: "工艺管理", icon: "", type: "C", path: "process", component: "@/views/basic/process.vue", status: 1, orderNum: 2, parentId: 6 },
  { id: 63, menuName: "BOM管理", icon: "", type: "C", path: "bom", component: "@/views/basic/bom.vue", status: 1, orderNum: 3, parentId: 6 },
  { id: 7, menuName: "历史数据", icon: "DatabaseOutlined", type: "M", path: "history", component: "", status: 1, orderNum: 7, parentId: 0 },
  { id: 71, menuName: "数据查询", icon: "", type: "C", path: "data", component: "@/views/history/index.vue", status: 1, orderNum: 1, parentId: 7 },
  { id: 72, menuName: "报表统计", icon: "", type: "C", path: "report", component: "@/views/history/report.vue", status: 1, orderNum: 2, parentId: 7 },
]);

const menuTree = computed(() => {
  const buildTree = (parentId: number) => {
    return menuList.value
      .filter((m) => m.parentId === parentId)
      .map((m) => ({
        title: m.menuName,
        value: m.id,
        children: buildTree(m.id),
      }));
  };
  return [{ title: "根目录", value: 0, children: buildTree(0) }];
});

const modalVisible = ref(false);
const modalTitle = ref("新增菜单");
const form = ref({
  id: 0,
  type: "C",
  menuName: "",
  parentId: 0,
  path: "",
  component: "",
  status: 1,
});

function handleAdd() {
  form.value = { id: 0, type: "C", menuName: "", parentId: 0, path: "", component: "", status: 1 };
  modalTitle.value = "新增菜单";
  modalVisible.value = true;
}

function handleEdit(record: any) {
  form.value = { ...record };
  modalTitle.value = "编辑菜单";
  modalVisible.value = true;
}

function handleDelete(record: any) {
  message.success("删除成功");
}

function handleSubmit() {
  message.success("提交成功");
  modalVisible.value = false;
}
</script>

<style scoped lang="scss">
.card-header {
  margin-bottom: 16px;
}
</style>
