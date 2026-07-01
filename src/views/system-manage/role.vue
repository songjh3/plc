<template>
  <div class="role-manage page-container">
    <a-card>
      <div class="card-header">
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增角色
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="roleList" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'success' : 'default'">
              {{ record.status === 1 ? '启用' : '禁用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" size="small" @click="handlePermission(record)">权限</a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal v-model:open="modalVisible" :title="modalTitle" @ok="handleSubmit">
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="角色名称">
          <a-input v-model:value="form.roleName" placeholder="请输入角色名称" />
        </a-form-item>
        <a-form-item label="角色标识">
          <a-input v-model:value="form.roleKey" placeholder="请输入角色标识" />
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
        <a-form-item label="备注">
          <a-textarea v-model:value="form.remark" :rows="3" placeholder="请输入备注" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal v-model:open="permVisible" title="分配权限" @ok="handlePermSubmit" width="600px">
      <a-tree
        v-model:checkedKeys="checkedKeys"
        :tree-data="permTree"
        checkable
        default-expand-all
      />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

const columns = [
  { title: "角色名称", dataIndex: "roleName", key: "roleName" },
  { title: "角色标识", dataIndex: "roleKey", key: "roleKey" },
  { title: "排序", dataIndex: "orderNum", key: "orderNum", width: 80 },
  { title: "状态", key: "status", width: 100 },
  { title: "备注", dataIndex: "remark", key: "remark" },
  { title: "操作", key: "action", width: 180 },
];

const roleList = ref([
  { id: 1, roleName: "超级管理员", roleKey: "admin", orderNum: 1, status: 1, remark: "拥有所有权限" },
  { id: 2, roleName: "生产主管", roleKey: "prod_manager", orderNum: 2, status: 1, remark: "生产管理全部权限" },
  { id: 3, roleName: "操作员", roleKey: "operator", orderNum: 3, status: 1, remark: "设备操作权限" },
  { id: 4, roleName: "仓库管理员", roleKey: "warehouse", orderNum: 4, status: 1, remark: "仓储管理权限" },
  { id: 5, roleName: "AGV调度员", roleKey: "agv_dispatch", orderNum: 5, status: 1, remark: "AGV调度权限" },
  { id: 6, roleName: "设备维护员", roleKey: "maintenance", orderNum: 6, status: 1, remark: "设备维保权限" },
  { id: 7, roleName: "质量检验员", roleKey: "qc", orderNum: 7, status: 1, remark: "质量检验权限" },
  { id: 8, roleName: "系统管理员", roleKey: "sys_admin", orderNum: 8, status: 1, remark: "系统配置管理" },
  { id: 9, roleName: "访客", roleKey: "guest", orderNum: 9, status: 1, remark: "只读权限" },
  { id: 10, roleName: "数据分析师", roleKey: "analyst", orderNum: 10, status: 1, remark: "数据查询与报表" },
]);

const modalVisible = ref(false);
const modalTitle = ref("新增角色");
const form = ref({ id: 0, roleName: "", roleKey: "", orderNum: 0, status: 1, remark: "" });

const permVisible = ref(false);
const checkedKeys = ref<number[]>([]);
const permTree = ref([
  { title: "仪表盘", key: 1 },
  { title: "设备管理", key: 2, children: [{ title: "设备列表", key: 21 }, { title: "设备监控", key: 22 }] },
  { title: "报警管理", key: 3, children: [{ title: "实时报警", key: 31 }, { title: "历史报警", key: 32 }] },
  { title: "系统管理", key: 4, children: [{ title: "菜单管理", key: 41 }, { title: "角色管理", key: 42 }, { title: "人员管理", key: 43 }] },
]);

function handleAdd() {
  form.value = { id: 0, roleName: "", roleKey: "", orderNum: 0, status: 1, remark: "" };
  modalTitle.value = "新增角色";
  modalVisible.value = true;
}

function handleEdit(record: any) {
  form.value = { ...record };
  modalTitle.value = "编辑角色";
  modalVisible.value = true;
}

function handlePermission(record: any) {
  checkedKeys.value = [1, 2, 21, 22, 3];
  permVisible.value = true;
}

function handleDelete(record: any) {
  message.success("删除成功");
}

function handleSubmit() {
  message.success("提交成功");
  modalVisible.value = false;
}

function handlePermSubmit() {
  message.success("权限保存成功");
  permVisible.value = false;
}
</script>

<style scoped lang="scss">
.card-header {
  margin-bottom: 16px;
}
</style>
