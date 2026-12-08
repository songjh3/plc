<template>
  <div class="dict-manage page-container">
    <div class="dict-layout">
      <!-- 左侧：字典类型 -->
      <div class="panel dict-left">
        <div class="panel-head">
          <strong>字典类型</strong>
          <a-button type="primary" size="small" @click="openType()">
            <template #icon><PlusOutlined /></template>新增
          </a-button>
        </div>
        <div class="filter-bar">
          <a-input
            v-model:value="typeQuery.name"
            placeholder="字典类型名称"
            allow-clear
            size="small"
            @press-enter="loadTypes"
          />
        </div>
        <a-table
          :columns="typeColumns"
          :data-source="filteredTypes"
          row-key="id"
          size="small"
          :pagination="false"
          :custom-row="typeRowProps"
          :row-class-name="typeRowClass"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'status'">
              <a-tag :color="record.status === '1' ? 'success' : 'default'">
                {{ record.status === "1" ? "正常" : "停用" }}
              </a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click.stop="openType(record)">编辑</a-button>
                <a-button type="link" size="small" danger @click.stop="delType(record)">删除</a-button>
              </a-space>
            </template>
          </template>
        </a-table>
      </div>

      <!-- 右侧：字典项 -->
      <div class="panel dict-right">
        <div class="panel-head">
          <div>
            <strong>{{ current ? `${current.name} · 字典项` : "字典项" }}</strong>
            <small v-if="current">{{ current.code }} · 排序值越小越靠前</small>
          </div>
          <a-button type="primary" size="small" :disabled="!current" @click="openItem()">
            <template #icon><PlusOutlined /></template>新增字典项
          </a-button>
        </div>
        <a-table
          :columns="itemColumns"
          :data-source="items"
          row-key="id"
          size="small"
          :pagination="false"
        >
          <template #bodyCell="{ column, record, index }">
            <template v-if="column.key === 'index'">{{ index + 1 }}</template>
            <template v-if="column.key === 'status'">
              <a-tag :color="record.status === '1' ? 'success' : 'default'">
                {{ record.status === "1" ? "正常" : "停用" }}
              </a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a-space>
                <a-button type="link" size="small" @click="openItem(record)">编辑</a-button>
                <a-button type="link" size="small" danger @click="delItem(record)">删除</a-button>
              </a-space>
            </template>
          </template>
        </a-table>
      </div>
    </div>

    <!-- 字典类型弹窗 -->
    <a-modal
      v-model:open="typeDialog"
      :title="typeEditing ? '编辑字典类型' : '新增字典类型'"
      :width="560"
      @ok="saveType"
    >
      <a-form :model="typeForm" :label-col="{ span: 5 }">
        <a-form-item label="类型名称" required>
          <a-input v-model:value="typeForm.name" placeholder="请输入字典类型名称" />
        </a-form-item>
        <a-form-item v-if="typeEditing" label="类型编码">
          <a-input :value="typeForm.code" disabled />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="typeForm.remark" :rows="2" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 字典项弹窗 -->
    <a-modal
      v-model:open="itemDialog"
      :title="itemEditing ? '编辑字典项' : '新增字典项'"
      :width="560"
      @ok="saveItem"
    >
      <a-form :model="itemForm" :label-col="{ span: 5 }">
        <a-form-item label="字典类型" required>
          <a-select v-model:value="itemForm.dictId" placeholder="请选择字典类型">
            <a-select-option v-for="d in dicts" :key="d.id" :value="d.id">{{ d.name }}</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="标签" required>
          <a-input v-model:value="itemForm.label" placeholder="请输入标签" />
        </a-form-item>
        <a-form-item label="值" required>
          <a-input v-model:value="itemForm.value" placeholder="请输入值" />
        </a-form-item>
        <a-form-item label="排序">
          <a-input-number v-model:value="itemForm.sort" :min="0" style="width: 100%" />
        </a-form-item>
        <a-form-item label="状态">
          <a-radio-group v-model:value="itemForm.status">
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
import { PlusOutlined } from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";
import {
  sysDicts,
  sysDictItems,
  type SysDict,
  type SysDictItem,
} from "@/data/system";

const dicts = sysDicts;

const typeColumns = [
  { title: "字典类型名称", dataIndex: "name", key: "name" },
  { title: "字典类型编码", dataIndex: "code", key: "code" },
  { title: "状态", key: "status", width: 80, align: "center" as const },
  { title: "操作", key: "action", width: 130 },
];

const itemColumns = [
  { title: "#", key: "index", width: 50, align: "center" as const },
  { title: "标签", dataIndex: "label", key: "label" },
  { title: "值", dataIndex: "value", key: "value" },
  { title: "排序", dataIndex: "sort", key: "sort", width: 80, align: "center" as const },
  { title: "状态", key: "status", width: 80, align: "center" as const },
  { title: "操作", key: "action", width: 130 },
];
const items = computed(() =>
  current.value
    ? sysDictItems
        .filter((i) => i.dictId === current.value!.id)
        .sort((a, b) => a.sort - b.sort)
    : []
);

const current = ref<SysDict | null>(null);
const typeQuery = reactive({ name: "" });

const filteredTypes = computed(() => {
  if (!typeQuery.name.trim()) return dicts;
  return dicts.filter((d) => d.name.includes(typeQuery.name.trim()));
});

function loadTypes() {
  if (!current.value && dicts.length) current.value = dicts[0];
}

function typeRowProps(record: SysDict) {
  return {
    onClick: () => {
      current.value = record;
    },
    style: { cursor: "pointer" },
  };
}

function typeRowClass(record: SysDict) {
  return current.value?.id === record.id ? "row-active" : "";
}

/* ---------------- 字典类型 CRUD ---------------- */
const typeDialog = ref(false);
const typeEditing = ref(false);
const typeForm = reactive({
  id: 0,
  name: "",
  code: "",
  remark: "",
  status: "1" as "1" | "0",
});

function openType(row?: SysDict) {
  typeEditing.value = !!row;
  Object.assign(typeForm, row
    ? { id: row.id, name: row.name, code: row.code, remark: row.remark, status: row.status }
    : { id: 0, name: "", code: "", remark: "", status: "1" });
  typeDialog.value = true;
}

function saveType() {
  if (!typeForm.name) {
    message.warning("请输入字典类型名称");
    return;
  }
  if (typeEditing.value) {
    const target = dicts.find((d) => d.id === typeForm.id);
    if (target) Object.assign(target, { name: typeForm.name, remark: typeForm.remark, status: typeForm.status });
    message.success("保存成功");
  } else {
    const nextId = Math.max(0, ...dicts.map((d) => d.id)) + 1;
    const code = `dict_${nextId}`;
    dicts.push({ id: nextId, code, name: typeForm.name, remark: typeForm.remark, status: "1" });
    message.success("保存成功");
  }
  typeDialog.value = false;
}

function delType(row: SysDict) {
  Modal.confirm({
    title: "删除确认",
    content: `确认删除字典类型「${row.name}」及其所有字典项吗？`,
    onOk() {
      for (let i = sysDictItems.length - 1; i >= 0; i--) {
        if (sysDictItems[i].dictId === row.id) sysDictItems.splice(i, 1);
      }
      const idx = dicts.findIndex((d) => d.id === row.id);
      if (idx >= 0) dicts.splice(idx, 1);
      if (current.value?.id === row.id) current.value = dicts[0] || null;
      message.success("已删除");
    },
  });
}

/* ---------------- 字典项 CRUD ---------------- */
const itemDialog = ref(false);
const itemEditing = ref(false);
const itemForm = reactive({
  id: 0,
  dictId: 0,
  label: "",
  value: "",
  sort: 1,
  status: "1" as "1" | "0",
});

function openItem(row?: SysDictItem) {
  itemEditing.value = !!row;
  Object.assign(itemForm, row
    ? { ...row }
    : {
        id: 0,
        dictId: current.value?.id || 0,
        label: "",
        value: "",
        sort: items.value.length + 1,
        status: "1",
      });
  itemDialog.value = true;
}

function saveItem() {
  if (!itemForm.label || !itemForm.value) {
    message.warning("请填写标签和值");
    return;
  }
  if (itemEditing.value) {
    const target = sysDictItems.find((i) => i.id === itemForm.id);
    if (target) Object.assign(target, itemForm);
    message.success("保存成功");
  } else {
    const nextId = Math.max(0, ...sysDictItems.map((i) => i.id)) + 1;
    sysDictItems.push({ ...itemForm, id: nextId });
    message.success("保存成功");
  }
  itemDialog.value = false;
}

function delItem(row: SysDictItem) {
  Modal.confirm({
    title: "删除确认",
    content: `确认删除「${row.label}」吗？`,
    onOk() {
      const idx = sysDictItems.findIndex((i) => i.id === row.id);
      if (idx >= 0) sysDictItems.splice(idx, 1);
      message.success("已删除");
    },
  });
}

// 默认选中第一个字典类型
if (dicts.length) current.value = dicts[0];
</script>

<style scoped lang="scss">
.dict-layout {
  display: grid;
  grid-template-columns: 560px 1fr;
  gap: 12px;
  align-items: start;
}

.panel {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  overflow: hidden;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 15px;
  border-bottom: 1px solid #f0f0f0;

  strong {
    font-size: 14px;
  }

  small {
    display: block;
    font-size: 11px;
    color: rgba(0, 0, 0, 0.45);
    margin-top: 2px;
  }
}

.filter-bar {
  padding: 10px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.dict-left {
  :deep(.row-active) {
    background: #e6f4ff;

    td {
      background: #e6f4ff !important;
    }
  }
}

@media (max-width: 800px) {
  .dict-layout {
    grid-template-columns: 1fr;
  }
}
</style>
