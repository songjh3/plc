<template>
  <div class="menu-manage page-container">
    <a-card>
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <a-space>
          <a-input
            v-model:value="query.name"
            placeholder="请输入菜单名称"
            allow-clear
            style="width: 200px"
            @press-enter="loadData"
          />
          <a-select
            v-model:value="query.status"
            placeholder="菜单状态"
            allow-clear
            style="width: 140px"
          >
            <a-select-option value="1">正常</a-select-option>
            <a-select-option value="0">停用</a-select-option>
          </a-select>
          <a-button type="primary" @click="loadData">
            <template #icon><SearchOutlined /></template>搜索
          </a-button>
          <a-button @click="resetQuery">
            <template #icon><ReloadOutlined /></template>重置
          </a-button>
        </a-space>
      </div>

      <!-- 工具栏 -->
      <div class="toolbar">
        <a-button type="primary" @click="handleAdd()">
          <template #icon><PlusOutlined /></template>新增
        </a-button>
        <a-button @click="toggleExpand">
          <template #icon><UnorderedListOutlined /></template>
          {{ isExpandAll ? "折叠" : "展开" }}
        </a-button>
      </div>

      <a-table
        :columns="columns"
        :data-source="menuTree"
        row-key="id"
        :pagination="false"
        :expanded-row-keys="expandedKeys"
        @update:expanded-row-keys="(keys: any[]) => (expandedKeys = keys)"
      >
        <template #expandIcon="{ expanded, record, onExpand }">
          <TreeExpandArrow :expanded="expanded" :record="record" :on-expand="onExpand" />
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'name'">
            <span>{{ record.name }}</span>
          </template>
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'M' ? 'blue' : record.type === 'C' ? 'green' : 'orange'">
              {{ typeLabel(record.type) }}
            </a-tag>
          </template>
          <template v-if="column.key === 'icon'">
            <span class="icon-text">{{ record.icon || "—" }}</span>
          </template>
          <template v-if="column.key === 'order'">
            <a-input-number
              :value="record.order"
              :min="0"
              size="small"
              style="width: 80px"
              @update:value="(v: number) => setOrder(record.id, v)"
            />
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === '1' ? 'success' : 'default'">
              {{ record.status === "1" ? "正常" : "停用" }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">修改</a-button>
              <a-button type="link" size="small" @click="handleAdd(record)">新增</a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal
      v-model:open="dialogOpen"
      :title="dialogTitle"
      :width="600"
      :confirm-loading="saving"
      @ok="submitForm"
    >
      <a-form
        ref="formRef"
        :model="form"
        :rules="rules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="上级菜单" name="parentId">
          <a-tree-select
            v-model:value="form.parentId"
            :tree-data="menuOptions"
            placeholder="选择上级菜单"
            allow-clear
            tree-default-expand-all
            :field-names="{ children: 'children', label: 'title', value: 'value' }"
          />
        </a-form-item>
        <a-form-item label="菜单类型" name="type">
          <a-radio-group v-model:value="form.type">
            <a-radio value="M">目录</a-radio>
            <a-radio value="C">菜单</a-radio>
            <a-radio value="F">按钮</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="菜单名称" name="name">
          <a-input v-model:value="form.name" placeholder="请输入菜单名称" />
        </a-form-item>
        <a-form-item v-if="form.type !== 'F'" label="路由路径" name="path">
          <a-input v-model:value="form.path" placeholder="请输入路由路径" />
        </a-form-item>
        <a-form-item v-if="form.type !== 'F'" label="组件路径" name="component">
          <a-input v-model:value="form.component" placeholder="请输入组件路径" />
        </a-form-item>
        <a-form-item v-if="form.type !== 'F'" label="图标" name="icon">
          <a-input v-model:value="form.icon" placeholder="请输入图标名" />
        </a-form-item>
        <a-form-item label="排序" name="order">
          <a-input-number v-model:value="form.order" :min="0" style="width: 100%" />
        </a-form-item>
        <a-form-item v-if="form.type === 'F'" label="权限标识" name="permission">
          <a-input v-model:value="form.permission" placeholder="如 system:menu:add" />
        </a-form-item>
        <a-form-item label="状态" name="status">
          <a-radio-group v-model:value="form.status">
            <a-radio value="1">正常</a-radio>
            <a-radio value="0">停用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";
import TreeExpandArrow from "@/components/TreeExpandArrow.vue";
import {
  sysMenus,
  buildTree,
  isDescendant,
  type SysMenu,
} from "@/data/system";

const columns = [
  { title: "菜单名称", dataIndex: "name", key: "name", width: 220 },
  { title: "类型", key: "type", width: 80, align: "center" as const },
  { title: "路由路径", dataIndex: "path", key: "path", width: 180 },
  { title: "组件路径", dataIndex: "component", key: "component", width: 180 },
  { title: "图标", key: "icon", width: 110 },
  { title: "权限标识", dataIndex: "permission", key: "permission", width: 170 },
  { title: "排序", key: "order", width: 110, align: "center" as const },
  { title: "状态", key: "status", width: 80, align: "center" as const },
  { title: "操作", key: "action", width: 200 },
];

const query = reactive({ name: "", status: undefined as string | undefined });

const filteredFlat = computed(() =>
  sysMenus.filter((m) => {
    if (query.name && !m.name.includes(query.name)) return false;
    if (query.status && m.status !== query.status) return false;
    return true;
  })
);

const menuTree = computed(() => buildTree(filteredFlat.value));

function collectIds(list: any[]): number[] {
  return list.flatMap((n: any) => [n.id, ...collectIds(n.children || [])]);
}

// 默认全部折叠
const expandedKeys = ref<number[]>([]);
const isExpandAll = ref(false);
const refreshTick = ref(0);

function loadData() {
  // computed 自动过滤，保留入口以统一交互
  refreshTick.value++;
  expandedKeys.value = isExpandAll.value ? collectIds(buildTree(filteredFlat.value)) : [];
}

function resetQuery() {
  query.name = "";
  query.status = undefined;
  loadData();
}

function toggleExpand() {
  isExpandAll.value = !isExpandAll.value;
  expandedKeys.value = isExpandAll.value
    ? collectIds(buildTree(filteredFlat.value))
    : [];
}

function typeLabel(t: string) {
  return t === "M" ? "目录" : t === "C" ? "菜单" : "按钮";
}

function setOrder(id: number, val: number) {
  const target = sysMenus.find((m) => m.id === id);
  if (target) target.order = val;
}

/* ---------------- 弹窗 ---------------- */
const dialogOpen = ref(false);
const dialogTitle = ref("新增菜单");
const saving = ref(false);
const formRef = ref();
const form = reactive<SysMenu>({
  id: 0,
  parentId: 0,
  name: "",
  path: "",
  component: "",
  icon: "",
  type: "C",
  order: 0,
  permission: "",
  status: "1",
});

const rules = {
  name: [{ required: true, message: "菜单名称不能为空", trigger: "blur" }],
  type: [{ required: true, message: "请选择菜单类型", trigger: "change" }],
  order: [{ required: true, message: "排序不能为空", trigger: "blur" }],
};

/** 上级菜单选项：编辑时排除自身及子孙 */
const menuOptions = computed(() => {
  const flat = form.id
    ? sysMenus.filter((m) => m.id !== form.id && !isDescendant(sysMenus, form.id, m.id))
    : sysMenus;
  const tree = buildTree(flat);
  return [{ title: "根目录", value: 0, children: tree }];
});

function resetForm() {
  Object.assign(form, {
    id: 0,
    parentId: 0,
    name: "",
    path: "",
    component: "",
    icon: "",
    type: "C",
    order: 0,
    permission: "",
    status: "1",
  });
}

function handleAdd(row?: SysMenu) {
  resetForm();
  if (row) form.parentId = row.id;
  dialogTitle.value = "新增菜单";
  dialogOpen.value = true;
}

function handleEdit(row: SysMenu) {
  resetForm();
  Object.assign(form, row);
  dialogTitle.value = "修改菜单";
  dialogOpen.value = true;
}

async function submitForm() {
  try {
    await formRef.value?.validate();
  } catch {
    return;
  }
  saving.value = true;
  try {
    if (form.id) {
      const target = sysMenus.find((m) => m.id === form.id);
      if (target) Object.assign(target, form);
      message.success("修改成功");
    } else {
      const nextId = Math.max(...sysMenus.map((m) => m.id)) + 1;
      sysMenus.push({ ...form, id: nextId });
      message.success("新增成功");
    }
    dialogOpen.value = false;
  } finally {
    saving.value = false;
  }
}

function handleDelete(row: SysMenu) {
  Modal.confirm({
    title: "提示",
    content: `是否确认删除「${row.name}」？`,
    onOk() {
      // 级联删除子孙节点
      const ids = new Set<number>([row.id]);
      let changed = true;
      while (changed) {
        changed = false;
        sysMenus.forEach((m) => {
          if (ids.has(m.parentId) && !ids.has(m.id)) {
            ids.add(m.id);
            changed = true;
          }
        });
      }
      for (let i = sysMenus.length - 1; i >= 0; i--) {
        if (ids.has(sysMenus[i].id)) sysMenus.splice(i, 1);
      }
      message.success("删除成功");
    },
  });
}
</script>

<style scoped lang="scss">
.filter-bar {
  margin-bottom: 12px;
}

.toolbar {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.icon-text {
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
}
</style>
