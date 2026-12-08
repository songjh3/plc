<template>
  <div class="user-manage page-container">
    <div class="tree-sidebar-wrap">
      <!-- 左侧：组织机构 -->
      <div class="dept-tree-panel">
        <div class="dept-tree-head">
          <strong>组织机构</strong>
          <a-input
            v-model:value="deptSearch"
            size="small"
            allow-clear
            placeholder="搜索部门"
            style="width: 130px"
          />
        </div>
        <a-tree
          :tree-data="filteredDeptTree"
          :field-names="{ children: 'children', title: 'name', key: 'id' }"
          default-expand-all
          highlight-selected
          @select="(_, e) => handleDeptClick(e.node)"
        />
      </div>

      <!-- 右侧：人员列表 -->
      <div class="tree-sidebar-content">
        <a-card>
          <div class="filter-bar">
            <a-space>
              <a-input
                v-model:value="query.username"
                placeholder="账号"
                allow-clear
                style="width: 140px"
              />
              <a-input
                v-model:value="query.realName"
                placeholder="姓名"
                allow-clear
                style="width: 140px"
              />
              <a-select v-model:value="query.status" placeholder="状态" allow-clear style="width: 110px">
                <a-select-option value="1">正常</a-select-option>
                <a-select-option value="0">停用</a-select-option>
              </a-select>
              <a-button type="primary" @click="loadKey++">
                <template #icon><SearchOutlined /></template>搜索
              </a-button>
              <a-button @click="resetQuery">
                <template #icon><ReloadOutlined /></template>重置
              </a-button>
            </a-space>
            <a-button type="primary" @click="handleAdd">
              <template #icon><PlusOutlined /></template>新增
            </a-button>
          </div>

          <a-table :columns="columns" :data-source="filteredList" row-key="id" :pagination="{ pageSize: 8 }">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'username'">
                <span class="mono">{{ record.username }}</span>
              </template>
              <template v-if="column.key === 'deptId'">
                {{ deptName(record.deptId) }}
              </template>
              <template v-if="column.key === 'roleIds'">
                <a-tag v-for="rid in record.roleIds || []" :key="rid" color="blue">
                  {{ roleName(rid) }}
                </a-tag>
                <span v-if="!record.roleIds?.length" class="text-muted">—</span>
              </template>
              <template v-if="column.key === 'password'">
                <span class="text-muted">••••••</span>
              </template>
              <template v-if="column.key === 'dataPermissions'">
                <a-tag :color="permTotal(record.dataPermissions) ? 'green' : 'default'">
                  {{ permTotal(record.dataPermissions) }} 项已授权
                </a-tag>
              </template>
              <template v-if="column.key === 'status'">
                <a-badge
                  :status="record.status === '1' ? 'success' : 'default'"
                  :text="record.status === '1' ? '正常' : '停用'"
                />
              </template>
              <template v-if="column.key === 'action'">
                <a-space>
                  <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                  <a-button type="link" size="small" @click="openRoles(record)">分配角色</a-button>
                  <a-button type="link" size="small" @click="resetPwd(record)">重置密码</a-button>
                  <a-button type="link" size="small" @click="openPerm(record)">数据权限</a-button>
                  <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </div>
    </div>

    <!-- 新增 / 编辑人员 -->
    <a-modal
      v-model:open="modalVisible"
      :title="modalTitle"
      :width="600"
      @ok="handleSubmit"
    >
      <a-form ref="userFormRef" :model="form" :rules="userRules" :label-col="{ span: 5 }">
        <a-form-item label="账号" name="username">
          <a-input v-model:value="form.username" placeholder="请输入账号" />
        </a-form-item>
        <a-form-item label="姓名" name="realName">
          <a-input v-model:value="form.realName" placeholder="请输入姓名" />
        </a-form-item>
        <a-form-item label="所属部门" name="deptId">
          <a-tree-select
            v-model:value="form.deptId"
            :tree-data="deptOptions"
            placeholder="请选择部门"
            allow-clear
            tree-default-expand-all
            :field-names="{ children: 'children', label: 'title', value: 'value' }"
          />
        </a-form-item>
        <a-form-item label="密码" name="password">
          <a-input v-model:value="form.password" placeholder="请输入密码" />
        </a-form-item>
        <a-form-item label="手机号" name="phone">
          <a-input v-model:value="form.phone" placeholder="请输入手机号" />
        </a-form-item>
        <a-form-item label="邮箱" name="email">
          <a-input v-model:value="form.email" placeholder="请输入邮箱" />
        </a-form-item>
        <a-form-item label="状态" name="status">
          <a-radio-group v-model:value="form.status">
            <a-radio value="1">正常</a-radio>
            <a-radio value="0">停用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 分配角色 -->
    <a-modal v-model:open="roleDialog" title="分配角色" :width="440" @ok="saveRoles">
      <div class="dialog-user">
        <span class="dialog-avatar">{{ (current?.realName || "A").charAt(0) }}</span>
        <div>
          <strong>{{ current?.realName }}</strong>
          <small>@{{ current?.username }}</small>
        </div>
      </div>
      <a-checkbox-group v-model:value="checkedRoles" class="role-list">
        <a-checkbox v-for="r in roles" :key="r.id" :value="r.id" class="role-check">
          <span>{{ r.name }}</span>
          <small>{{ r.remark }}</small>
        </a-checkbox>
      </a-checkbox-group>
    </a-modal>

    <!-- 数据权限 -->
    <a-modal
      v-model:open="permDialog"
      :title="`数据权限 · ${current?.realName || ''}`"
      :width="880"
      :confirm-loading="permSaving"
      @ok="savePerm"
    >
      <div class="dialog-user">
        <span class="dialog-avatar">{{ (current?.realName || "A").charAt(0) }}</span>
        <div>
          <strong>{{ current?.realName }}</strong>
          <small>@{{ current?.username }} · 按数据维度分别授权，保存后立即写入该用户</small>
        </div>
      </div>
      <a-alert
        type="info"
        show-icon
        class="perm-notice"
        message="数据权限控制该用户可见的工厂 / 车间 / 产线 / 工站范围。左侧为未授权清单、右侧为已授权清单，可勾选部分项定向授权，也可一键全量授权 / 移除。"
      />

      <a-tabs v-model:activeKey="activeTab" class="perm-tabs">
        <a-tab-pane v-for="t in permTabs" :key="t.key">
          <template #tab>
            <span class="tab-label">
              {{ t.label }}
              <em>{{ (permDraft[t.key] || []).length }}/{{ (permData[t.key] || []).length }}</em>
            </span>
          </template>
        </a-tab-pane>
      </a-tabs>

      <a-transfer
        :data-source="transferSource"
        :target-keys="permDraft[activeTab] || []"
        :render="renderItem"
        show-search
        :titles="['未授权清单', '已授权清单']"
        class="perm-transfer"
        @change="onTransferChange"
      />

      <div class="perm-foot">
        当前「{{ activeLabel }}」已授权 <b>{{ (permDraft[activeTab] || []).length }}</b> /
        共 {{ (permData[activeTab] || []).length }} 项
        <span class="text-muted">· 四个维度独立配置，切换 Tab 继续</span>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, h, reactive, ref } from "vue";
import {
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
} from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";
import {
  sysDepts,
  sysUsers,
  sysRoles,
  buildTree,
  refName,
  refFactories,
  refWorkshops,
  refLines,
  refStations,
  type SysUser,
  type DataPermissions,
} from "@/data/system";

/* ---------------- 部门树 ---------------- */
const deptSearch = ref("");
const selectedDeptId = ref<number | null>(null);

const deptTreeData = computed(() => buildTree(sysDepts));

const filteredDeptTree = computed(() => {
  if (!deptSearch.value.trim()) return deptTreeData.value;
  const kw = deptSearch.value.trim().toLowerCase();
  const filter = (list: any[]): any[] =>
    list
      .map((d) => ({ ...d, children: filter(d.children || []) }))
      .filter((d) => d.name.toLowerCase().includes(kw) || d.children.length);
  return filter(JSON.parse(JSON.stringify(deptTreeData.value)));
});

function handleDeptClick(node: any) {
  selectedDeptId.value = node.id === 100 ? null : node.id;
}

const deptName = (id: number) => refName(sysDepts as any, id);
const roleName = (id: number) => sysRoles.find((r) => r.id === id)?.name || `#${id}`;

const deptOptions = computed(() => {
  const mapNode = (d: any): any => ({
    title: d.name,
    value: d.id,
    children: (d.children || []).map(mapNode),
  });
  return buildTree(sysDepts).map(mapNode);
});

/* ---------------- 人员列表 ---------------- */
const columns = [
  { title: "账号", key: "username", width: 110 },
  { title: "姓名", dataIndex: "realName", key: "realName", width: 100 },
  { title: "所属部门", key: "deptId", width: 130 },
  { title: "角色", key: "roleIds", width: 170 },
  { title: "手机号", dataIndex: "phone", key: "phone", width: 130 },
  { title: "密码", key: "password", width: 90 },
  { title: "数据权限", key: "dataPermissions", width: 120 },
  { title: "状态", key: "status", width: 80 },
  { title: "操作", key: "action", width: 300 },
];

const query = reactive({ username: "", realName: "", status: undefined as string | undefined });
const loadKey = ref(0);

const filteredList = computed(() => {
  void loadKey.value;
  return sysUsers.filter((u) => {
    if (query.username && !u.username.includes(query.username)) return false;
    if (query.realName && !u.realName.includes(query.realName)) return false;
    if (query.status && u.status !== query.status) return false;
    if (selectedDeptId.value && u.deptId !== selectedDeptId.value) return false;
    return true;
  });
});

function resetQuery() {
  query.username = "";
  query.realName = "";
  query.status = undefined;
  selectedDeptId.value = null;
  loadKey.value++;
}

function permTotal(value: DataPermissions | undefined): number {
  if (!value) return 0;
  return Object.values(value).reduce<number>(
    (s, arr) => s + (Array.isArray(arr) ? arr.length : 0),
    0
  );
}

/* ---------------- 新增 / 编辑 ---------------- */
const modalVisible = ref(false);
const modalTitle = ref("新增人员");
const userFormRef = ref();
const form = reactive({
  id: 0,
  username: "",
  realName: "",
  deptId: undefined as number | undefined,
  password: "123456",
  phone: "",
  email: "",
  status: "1" as "1" | "0",
});

const userRules = {
  username: [{ required: true, message: "账号不能为空", trigger: "blur" }],
  realName: [{ required: true, message: "姓名不能为空", trigger: "blur" }],
};

function handleAdd() {
  Object.assign(form, {
    id: 0,
    username: "",
    realName: "",
    deptId: undefined,
    password: "123456",
    phone: "",
    email: "",
    status: "1",
  });
  modalTitle.value = "新增人员";
  modalVisible.value = true;
}

function handleEdit(record: SysUser) {
  Object.assign(form, {
    id: record.id,
    username: record.username,
    realName: record.realName,
    deptId: record.deptId,
    password: record.password,
    phone: record.phone,
    email: record.email,
    status: record.status,
  });
  modalTitle.value = "编辑人员";
  modalVisible.value = true;
}

async function handleSubmit() {
  try {
    await userFormRef.value?.validate();
  } catch {
    return;
  }
  if (form.id) {
    const target = sysUsers.find((u) => u.id === form.id);
    if (target) Object.assign(target, form);
    message.success("修改成功");
  } else {
    const nextId = Math.max(...sysUsers.map((u) => u.id)) + 1;
    sysUsers.push({
      ...form,
      id: nextId,
      deptId: form.deptId ?? 100,
      roleIds: [],
      dataPermissions: { factory: [], workshop: [], line: [], station: [] },
    } as SysUser);
    message.success("新增成功");
  }
  modalVisible.value = false;
}

function handleDelete(record: SysUser) {
  Modal.confirm({
    title: "确认删除",
    content: `确定要删除用户 ${record.realName} 吗？`,
    onOk() {
      const idx = sysUsers.findIndex((u) => u.id === record.id);
      if (idx >= 0) sysUsers.splice(idx, 1);
      message.success("删除成功");
    },
  });
}

/* ---------------- 分配角色 ---------------- */
const roles = sysRoles;
const roleDialog = ref(false);
const current = ref<SysUser | null>(null);
const checkedRoles = ref<number[]>([]);

function openRoles(row: SysUser) {
  current.value = row;
  checkedRoles.value = [...(row.roleIds || [])];
  roleDialog.value = true;
}

function saveRoles() {
  if (!current.value) return;
  current.value.roleIds = [...checkedRoles.value];
  message.success("角色已分配");
  roleDialog.value = false;
}

function resetPwd(row: SysUser) {
  Modal.confirm({
    title: "重置密码",
    content: `将「${row.realName}」的密码重置为 123456，确认吗？`,
    onOk() {
      row.password = "123456";
      message.success("密码已重置为 123456");
    },
  });
}

/* ---------------- 数据权限 ---------------- */
const permTabs = [
  { key: "factory", label: "工厂", list: refFactories, parentOf: () => [] as any[] },
  { key: "workshop", label: "车间", list: refWorkshops, parentOf: () => refFactories as any[], parentField: "factoryId" },
  { key: "line", label: "产线", list: refLines, parentOf: () => refWorkshops as any[], parentField: "workshopId" },
  { key: "station", label: "工站", list: refStations, parentOf: () => refLines as any[], parentField: "lineId" },
] as const;

const permData = reactive<Record<string, any[]>>({
  factory: refFactories as any[],
  workshop: refWorkshops as any[],
  line: refLines as any[],
  station: refStations as any[],
});
const permDraft = reactive<Record<string, number[]>>({
  factory: [],
  workshop: [],
  line: [],
  station: [],
});
const permDialog = ref(false);
const permSaving = ref(false);
const activeTab = ref<string>("factory");

const activeLabel = computed(
  () => permTabs.find((t) => t.key === activeTab.value)?.label || ""
);

function parentText(key: string, x: any): string {
  const tab = permTabs.find((t) => t.key === key) as any;
  if (tab?.parentField) {
    return refName(tab.parentOf(), x[tab.parentField]);
  }
  return String(x.address || "—");
}

/** transfer 数据源（当前维度全部项） */
const transferSource = computed(() =>
  (permData[activeTab.value] || []).map((x: any) => ({
    key: Number(x.id),
    title: `${x.code} ${x.name}`,
    description: parentText(activeTab.value, x),
  }))
);

/** 自定义列表项渲染：编码 + 名称 + 归属 */
function renderItem(item: any) {
  return h("span", { class: "perm-line" }, [
    h("span", { class: "perm-code" }, String(item.title).split(" ")[0]),
    h("span", { class: "perm-name" }, String(item.title).split(" ").slice(1).join(" ")),
    h("span", { class: "perm-parent" }, item.description),
  ]);
}

function onTransferChange(targetKeys: any) {
  permDraft[activeTab.value] = (targetKeys as any[]).map(Number);
}

function openPerm(row: SysUser) {
  current.value = row;
  const saved = (row.dataPermissions || {}) as Record<string, number[]>;
  permTabs.forEach((t) => {
    permDraft[t.key] = Array.isArray(saved[t.key]) ? saved[t.key].map(Number) : [];
  });
  activeTab.value = "factory";
  permDialog.value = true;
}

function savePerm() {
  if (!current.value) return;
  permSaving.value = true;
  try {
    const payload: Record<string, number[]> = {};
    permTabs.forEach((t) => {
      payload[t.key] = [...(permDraft[t.key] || [])];
    });
    current.value.dataPermissions = payload as DataPermissions;
    message.success("数据权限已保存");
    permDialog.value = false;
  } finally {
    permSaving.value = false;
  }
}
</script>

<style scoped lang="scss">
.tree-sidebar-wrap {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 14px;
  align-items: start;
}

.dept-tree-panel {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  overflow: hidden;
  position: sticky;
  top: 0;
}

.dept-tree-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  border-bottom: 1px solid #f0f0f0;

  strong {
    font-size: 13px;
    font-weight: 600;
  }
}

.dept-tree-panel :deep(.ant-tree) {
  padding: 8px;
  max-height: calc(100vh - 220px);
  overflow: auto;
}

.tree-sidebar-content {
  min-width: 0;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.text-muted {
  color: rgba(0, 0, 0, 0.25);
}

.mono {
  font-family: Consolas, Monaco, monospace;
}

.dialog-user {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: #fafafa;
  border-radius: 4px;
  margin-bottom: 14px;

  strong {
    display: block;
    font-size: 13px;
  }

  small {
    display: block;
    font-size: 11px;
    color: rgba(0, 0, 0, 0.45);
  }
}

.dialog-avatar {
  width: 34px;
  height: 34px;
  border-radius: 4px;
  display: grid;
  place-items: center;
  background: var(--primary-color);
  color: #fff;
  font-weight: 600;
  font-size: 14px;
}

.role-list {
  display: grid;
  gap: 8px;
}

.role-check {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e8e8e8;
  border-radius: 4px;

  small {
    display: block;
    color: rgba(0, 0, 0, 0.45);
    font-size: 11px;
    margin-top: 2px;
  }
}

.perm-notice {
  margin-bottom: 12px;
}

.perm-tabs {
  :deep(.ant-tabs-content-holder) {
    display: none;
  }

  :deep(.ant-tabs-nav) {
    margin-bottom: 12px;
  }
}

.tab-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  em {
    font-style: normal;
    font-family: Consolas, Monaco, monospace;
    font-size: 10px;
    color: var(--primary-color);
    background: #e6f4ff;
    border: 1px solid #91caff;
    padding: 0 6px;
    border-radius: 9px;
  }
}

.perm-transfer {
  :deep(.ant-transfer-list) {
    width: 290px;
    height: 320px;
  }

  :deep(.ant-transfer-list-content-item) {
    padding: 4px 8px;
    height: auto;
    line-height: 1.6;
  }
}

.perm-foot {
  margin-top: 12px;
  padding: 9px 12px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 4px;
  font-size: 12px;

  b {
    font-family: Consolas, Monaco, monospace;
    color: var(--primary-color);
  }
}

@media (max-width: 900px) {
  .tree-sidebar-wrap {
    grid-template-columns: 1fr;
  }

  .dept-tree-panel {
    position: static;
  }
}
</style>

<style lang="scss">
/* 数据权限 transfer 行（render 函数产出的节点不带 scoped 属性，需全局选择器） */
.perm-line {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;

  .perm-code {
    font-family: Consolas, Monaco, monospace;
    font-size: 10.5px;
    color: rgba(0, 0, 0, 0.55);
    flex: none;
  }

  .perm-name {
    font-size: 12px;
    color: rgba(0, 0, 0, 0.85);
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: left;
  }

  .perm-parent {
    font-size: 10.5px;
    color: rgba(0, 0, 0, 0.35);
    flex: none;
    max-width: 90px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
