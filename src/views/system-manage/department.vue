<template>
  <div class="department-manage page-container">
    <a-card>
      <div class="card-header">
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增部门
        </a-button>
      </div>
      <a-table
        :columns="columns"
        :data-source="deptList"
        row-key="id"
        :pagination="false"
        default-expand-all-rows
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'success' : 'default'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleAddChild(record)">新增</a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal v-model:open="modalVisible" :title="modalTitle" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="部门名称">
          <a-input v-model:value="form.deptName" placeholder="请输入部门名称" />
        </a-form-item>
        <a-form-item label="上级部门">
          <a-tree-select
            v-model:value="form.parentId"
            :tree-data="deptTree"
            placeholder="请选择上级部门"
            allow-clear
            tree-default-expand-all
          />
        </a-form-item>
        <a-form-item label="负责人">
          <a-input v-model:value="form.leader" placeholder="请输入负责人" />
        </a-form-item>
        <a-form-item label="联系电话">
          <a-input v-model:value="form.phone" placeholder="请输入联系电话" />
        </a-form-item>
        <a-form-item label="排序">
          <a-input-number v-model:value="form.orderNum" :min="0" style="width: 100%" />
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
  { title: "部门名称", dataIndex: "deptName", key: "deptName", width: 200 },
  { title: "负责人", dataIndex: "leader", key: "leader", width: 120 },
  { title: "联系电话", dataIndex: "phone", key: "phone", width: 140 },
  { title: "排序", dataIndex: "orderNum", key: "orderNum", width: 80 },
  { title: "状态", key: "status", width: 100 },
  { title: "操作", key: "action", width: 180 },
];

const deptList = ref([
  { id: 100, deptName: "总公司", leader: "张总", phone: "13800000000", orderNum: 0, status: 1, parentId: 0 },
  { id: 101, deptName: "生产部", leader: "李经理", phone: "13800000001", orderNum: 1, status: 1, parentId: 100 },
  { id: 102, deptName: "技术部", leader: "王经理", phone: "13800000002", orderNum: 2, status: 1, parentId: 100 },
  { id: 103, deptName: "运维部", leader: "赵经理", phone: "13800000003", orderNum: 3, status: 1, parentId: 100 },
  { id: 104, deptName: "仓储部", leader: "孙经理", phone: "13800000004", orderNum: 4, status: 1, parentId: 100 },
  { id: 105, deptName: "质量部", leader: "周经理", phone: "13800000005", orderNum: 5, status: 1, parentId: 100 },
  { id: 1011, deptName: "一车间", leader: "刘主任", phone: "13800000011", orderNum: 1, status: 1, parentId: 101 },
  { id: 1012, deptName: "二车间", leader: "陈主任", phone: "13800000012", orderNum: 2, status: 1, parentId: 101 },
  { id: 1013, deptName: "三车间", leader: "吴主任", phone: "13800000013", orderNum: 3, status: 1, parentId: 101 },
  { id: 1021, deptName: "研发组", leader: "郑工", phone: "13800000021", orderNum: 1, status: 1, parentId: 102 },
  { id: 1022, deptName: "实施组", leader: "冯工", phone: "13800000022", orderNum: 2, status: 1, parentId: 102 },
  { id: 1031, deptName: "设备维护组", leader: "蒋工", phone: "13800000031", orderNum: 1, status: 1, parentId: 103 },
  { id: 1032, deptName: "系统运维组", leader: "韩工", phone: "13800000032", orderNum: 2, status: 1, parentId: 103 },
]);

const deptTree = computed(() => {
  const buildTree = (parentId: number) => {
    return deptList.value
      .filter((d) => d.parentId === parentId)
      .map((d) => ({
        title: d.deptName,
        value: d.id,
        children: buildTree(d.id),
      }));
  };
  return [{ title: "根目录", value: 0, children: buildTree(0) }];
});

const modalVisible = ref(false);
const modalTitle = ref("新增部门");
const form = ref({ id: 0, deptName: "", parentId: 0, leader: "", phone: "", orderNum: 0, status: 1 });

function handleAdd() {
  form.value = { id: 0, deptName: "", parentId: 0, leader: "", phone: "", orderNum: 0, status: 1 };
  modalTitle.value = "新增部门";
  modalVisible.value = true;
}

function handleAddChild(record: any) {
  form.value = { id: 0, deptName: "", parentId: record.id, leader: "", phone: "", orderNum: 0, status: 1 };
  modalTitle.value = "新增子部门";
  modalVisible.value = true;
}

function handleEdit(record: any) {
  form.value = { ...record };
  modalTitle.value = "编辑部门";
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
