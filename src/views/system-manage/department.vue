<template>
  <div class="department-manage page-container">
    <a-card>
      <!-- 筛选栏 -->
      <div class="filter-bar">
        <a-space>
          <a-input
            v-model:value="query.name"
            placeholder="请输入部门名称"
            allow-clear
            style="width: 200px"
            @press-enter="loadData"
          />
          <a-select
            v-model:value="query.status"
            placeholder="部门状态"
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
        <a-button @click="saveSort">
          <template #icon><CheckOutlined /></template>保存排序
        </a-button>
        <a-button @click="toggleExpand">
          <template #icon><UnorderedListOutlined /></template>
          {{ isExpandAll ? "折叠" : "展开" }}
        </a-button>
      </div>

      <a-table
        :columns="columns"
        :data-source="deptTree"
        row-key="id"
        :pagination="false"
        :expanded-row-keys="expandedKeys"
        @update:expanded-row-keys="(keys: any[]) => (expandedKeys = keys)"
      >
        <template #expandIcon="{ expanded, record, onExpand }">
          <TreeExpandArrow :expanded="expanded" :record="record" :on-expand="onExpand" />
        </template>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'orderNum'">
            <a-input-number
              :value="record.orderNum"
              :min="0"
              size="small"
              style="width: 90px"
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
              <a-button
                type="link"
                size="small"
                danger
                :disabled="record.parentId === 0"
                @click="handleDelete(record)"
              >
                删除
              </a-button>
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
        <a-form-item v-if="form.parentId !== 0" label="上级部门" name="parentId">
          <a-tree-select
            v-model:value="form.parentId"
            :tree-data="deptOptions"
            placeholder="选择上级部门"
            allow-clear
            tree-default-expand-all
            :field-names="{ children: 'children', label: 'title', value: 'value' }"
          />
        </a-form-item>
        <a-form-item label="部门名称" name="name">
          <a-input v-model:value="form.name" placeholder="请输入部门名称" />
        </a-form-item>
        <a-form-item label="部门编码" name="code">
          <a-input v-model:value="form.code" placeholder="请输入部门编码" />
        </a-form-item>
        <a-form-item label="显示排序" name="orderNum">
          <a-input-number v-model:value="form.orderNum" :min="0" style="width: 100%" />
        </a-form-item>
        <a-form-item label="负责人" name="leader">
          <a-input v-model:value="form.leader" placeholder="请输入负责人" :maxlength="20" />
        </a-form-item>
        <a-form-item label="联系电话" name="phone">
          <a-input v-model:value="form.phone" placeholder="请输入联系电话" :maxlength="20" />
        </a-form-item>
        <a-form-item label="邮箱" name="email">
          <a-input v-model:value="form.email" placeholder="请输入邮箱" :maxlength="50" />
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
  CheckOutlined,
  UnorderedListOutlined,
} from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";
import TreeExpandArrow from "@/components/TreeExpandArrow.vue";
import {
  sysDepts,
  sysUsers,
  buildTree,
  isDescendant,
  type SysDept,
} from "@/data/system";

const columns = [
  { title: "部门名称", dataIndex: "name", key: "name", width: 220 },
  { title: "部门编码", dataIndex: "code", key: "code", width: 110 },
  { title: "排序", key: "orderNum", width: 120, align: "center" as const },
  { title: "负责人", dataIndex: "leader", key: "leader", width: 110 },
  { title: "联系电话", dataIndex: "phone", key: "phone", width: 140 },
  { title: "邮箱", dataIndex: "email", key: "email", width: 190 },
  { title: "状态", key: "status", width: 80, align: "center" as const },
  { title: "操作", key: "action", width: 200 },
];

const query = reactive({ name: "", status: undefined as string | undefined });

const filteredFlat = computed(() =>
  sysDepts.filter((d) => {
    if (query.name && !d.name.includes(query.name)) return false;
    if (query.status && d.status !== query.status) return false;
    return true;
  })
);

const deptTree = computed(() => buildTree(filteredFlat.value));
const allTree = computed(() => buildTree(sysDepts));

function collectIds(list: any[]): number[] {
  return list.flatMap((n: any) => [n.id, ...collectIds(n.children || [])]);
}

const expandedKeys = ref<number[]>(collectIds(allTree.value));
const isExpandAll = ref(true);

function loadData() {
  expandedKeys.value = isExpandAll.value
    ? collectIds(buildTree(filteredFlat.value))
    : [];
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

/** 排序编辑：直接写回数据源 */
function setOrder(id: number, val: number) {
  const target = sysDepts.find((d) => d.id === id);
  if (target) target.orderNum = val;
}

/** 保存排序（批量落库提示） */
function saveSort() {
  message.success("排序保存成功");
}

/* ---------------- 弹窗 ---------------- */
const dialogOpen = ref(false);
const dialogTitle = ref("新增部门");
const saving = ref(false);
const formRef = ref();
const form = reactive<SysDept>({
  id: 0,
  parentId: 0,
  name: "",
  code: "",
  orderNum: 0,
  leader: "",
  phone: "",
  email: "",
  status: "1",
});

const rules = {
  name: [{ required: true, message: "部门名称不能为空", trigger: "blur" }],
  code: [{ required: true, message: "部门编码不能为空", trigger: "blur" }],
  orderNum: [{ required: true, message: "显示排序不能为空", trigger: "blur" }],
  email: [{ type: "email" as const, message: "请输入正确的邮箱地址", trigger: ["blur", "change"] }],
};

const deptOptions = computed(() => {
  const flat = form.id
    ? sysDepts.filter((d) => d.id !== form.id && !isDescendant(sysDepts, form.id, d.id))
    : sysDepts;
  return [{ title: "根目录", value: 0, children: buildTree(flat) }];
});

function resetForm() {
  Object.assign(form, {
    id: 0,
    parentId: 0,
    name: "",
    code: "",
    orderNum: 0,
    leader: "",
    phone: "",
    email: "",
    status: "1",
  });
}

function handleAdd(row?: SysDept) {
  resetForm();
  if (row) form.parentId = row.id;
  dialogTitle.value = row ? "新增子部门" : "新增部门";
  dialogOpen.value = true;
}

function handleEdit(row: SysDept) {
  resetForm();
  Object.assign(form, row);
  dialogTitle.value = "修改部门";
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
      const target = sysDepts.find((d) => d.id === form.id);
      if (target) Object.assign(target, form);
      message.success("修改成功");
    } else {
      const nextId = Math.max(...sysDepts.map((d) => d.id)) + 1;
      sysDepts.push({ ...form, id: nextId });
      message.success("新增成功");
    }
    dialogOpen.value = false;
  } finally {
    saving.value = false;
  }
}

function handleDelete(row: SysDept) {
  Modal.confirm({
    title: "提示",
    content: `是否确认删除「${row.name}」？`,
    onOk() {
      // 有子部门或关联人员时不允许删除
      const hasChildren = sysDepts.some((d) => d.parentId === row.id);
      if (hasChildren) {
        message.warning("存在子部门，无法删除");
        return;
      }
      const hasUsers = sysUsers.some((u) => u.deptId === row.id);
      if (hasUsers) {
        message.warning("该部门下存在人员，无法删除");
        return;
      }
      const idx = sysDepts.findIndex((d) => d.id === row.id);
      if (idx >= 0) sysDepts.splice(idx, 1);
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
</style>
