<template>
  <div class="user-manage page-container">
    <a-card>
      <div class="card-header">
        <a-space>
          <a-input
            v-model:value="searchText"
            placeholder="搜索用户名/姓名/手机号"
            allow-clear
            style="width: 260px"
          >
            <template #prefix><SearchOutlined /></template>
          </a-input>
          <a-select v-model:value="filterDept" placeholder="选择部门" allow-clear style="width: 150px">
            <a-select-option v-for="dept in deptList" :key="dept.id" :value="dept.id">
              {{ dept.deptName }}
            </a-select-option>
          </a-select>
        </a-space>
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增用户
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="filteredList" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'avatar'">
            <a-avatar style="background-color: #1890ff">{{ record.nickName.charAt(0) }}</a-avatar>
          </template>
          <template v-if="column.key === 'role'">
            <a-tag v-for="r in record.roles" :key="r.roleKey" :color="r.roleKey === 'admin' ? 'red' : 'blue'">
              {{ r.roleName }}
            </a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-badge :status="record.status === 1 ? 'success' : 'default'" :text="record.status === 1 ? '启用' : '禁用'" />
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" size="small" @click="handleReset(record)">重置密码</a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>

    <a-modal v-model:open="modalVisible" :title="modalTitle" @ok="handleSubmit" width="600px">
      <a-form :model="form" :label-col="{ span: 4 }">
        <a-form-item label="用户名">
          <a-input v-model:value="form.userName" placeholder="请输入用户名" />
        </a-form-item>
        <a-form-item label="姓名">
          <a-input v-model:value="form.nickName" placeholder="请输入姓名" />
        </a-form-item>
        <a-form-item label="手机号">
          <a-input v-model:value="form.phone" placeholder="请输入手机号" />
        </a-form-item>
        <a-form-item label="邮箱">
          <a-input v-model:value="form.email" placeholder="请输入邮箱" />
        </a-form-item>
        <a-form-item label="部门">
          <a-select v-model:value="form.deptId" placeholder="请选择部门">
            <a-select-option v-for="dept in deptList" :key="dept.id" :value="dept.id">
              {{ dept.deptName }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="角色">
          <a-select v-model:value="form.roleIds" mode="multiple" placeholder="请选择角色">
            <a-select-option v-for="role in roleList" :key="role.id" :value="role.id">
              {{ role.roleName }}
            </a-select-option>
          </a-select>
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
import { SearchOutlined, PlusOutlined } from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";

const columns = [
  { title: "", dataIndex: "avatar", key: "avatar", width: 60 },
  { title: "用户名", dataIndex: "userName", key: "userName", width: 120 },
  { title: "姓名", dataIndex: "nickName", key: "nickName", width: 100 },
  { title: "手机号", dataIndex: "phone", key: "phone", width: 130 },
  { title: "邮箱", dataIndex: "email", key: "email", width: 180 },
  { title: "部门", dataIndex: "deptName", key: "deptName", width: 120 },
  { title: "角色", key: "role", width: 150 },
  { title: "状态", key: "status", width: 100 },
  { title: "操作", key: "action", width: 200 },
];

const deptList = ref([
  { id: 101, deptName: "生产部" },
  { id: 102, deptName: "技术部" },
  { id: 103, deptName: "运维部" },
  { id: 104, deptName: "仓储部" },
  { id: 105, deptName: "质量部" },
]);

const roleList = ref([
  { id: 1, roleName: "超级管理员" },
  { id: 2, roleName: "生产主管" },
  { id: 3, roleName: "操作员" },
  { id: 4, roleName: "仓库管理员" },
  { id: 5, roleName: "设备维护员" },
]);

const userList = ref([
  { id: 1, userName: "admin", nickName: "系统管理员", phone: "13800000000", email: "admin@example.com", deptName: "技术部", deptId: 102, status: 1, roles: [{ roleKey: "admin", roleName: "超级管理员" }] },
  { id: 2, userName: "zhangsc", nickName: "张生产", phone: "13800000001", email: "zhangsc@example.com", deptName: "生产部", deptId: 101, status: 1, roles: [{ roleKey: "prod_manager", roleName: "生产主管" }] },
  { id: 3, userName: "liop", nickName: "李操作", phone: "13800000002", email: "liop@example.com", deptName: "生产部", deptId: 101, status: 1, roles: [{ roleKey: "operator", roleName: "操作员" }] },
  { id: 4, userName: "wangwh", nickName: "王维护", phone: "13800000003", email: "wangwh@example.com", deptName: "运维部", deptId: 103, status: 1, roles: [{ roleKey: "maintenance", roleName: "设备维护员" }] },
  { id: 5, userName: "zhaowh", nickName: "赵仓库", phone: "13800000004", email: "zhaowh@example.com", deptName: "仓储部", deptId: 104, status: 1, roles: [{ roleKey: "warehouse", roleName: "仓库管理员" }] },
  { id: 6, userName: "zhouq", nickName: "周质检", phone: "13800000005", email: "zhouq@example.com", deptName: "质量部", deptId: 105, status: 1, roles: [{ roleKey: "qc", roleName: "质量检验员" }] },
  { id: 7, userName: "wuop2", nickName: "吴操作", phone: "13800000006", email: "wuop@example.com", deptName: "生产部", deptId: 101, status: 1, roles: [{ roleKey: "operator", roleName: "操作员" }] },
  { id: 8, userName: "zhengdev", nickName: "郑开发", phone: "13800000007", email: "zheng@example.com", deptName: "技术部", deptId: 102, status: 1, roles: [{ roleKey: "sys_admin", roleName: "系统管理员" }] },
  { id: 9, userName: "fengsy", nickName: "冯运维", phone: "13800000008", email: "feng@example.com", deptName: "运维部", deptId: 103, status: 1, roles: [{ roleKey: "maintenance", roleName: "设备维护员" }] },
  { id: 10, userName: "jiangagv", nickName: "蒋调度", phone: "13800000009", email: "jiang@example.com", deptName: "生产部", deptId: 101, status: 1, roles: [{ roleKey: "agv_dispatch", roleName: "AGV调度员" }] },
  { id: 11, userName: "hanit", nickName: "韩IT", phone: "13800000010", email: "han@example.com", deptName: "技术部", deptId: 102, status: 1, roles: [{ roleKey: "sys_admin", roleName: "系统管理员" }] },
  { id: 12, userName: "guest01", nickName: "访客用户", phone: "13800000011", email: "guest@example.com", deptName: "生产部", deptId: 101, status: 1, roles: [{ roleKey: "guest", roleName: "访客" }] },
]);

const searchText = ref("");
const filterDept = ref<number | undefined>(undefined);

const filteredList = computed(() => {
  return userList.value.filter((u) => {
    const matchSearch = !searchText.value ||
      u.userName.includes(searchText.value) ||
      u.nickName.includes(searchText.value) ||
      u.phone.includes(searchText.value);
    const matchDept = !filterDept.value || u.deptId === filterDept.value;
    return matchSearch && matchDept;
  });
});

const modalVisible = ref(false);
const modalTitle = ref("新增用户");
const form = ref({ id: 0, userName: "", nickName: "", phone: "", email: "", deptId: undefined as number | undefined, roleIds: [] as number[], status: 1 });

function handleAdd() {
  form.value = { id: 0, userName: "", nickName: "", phone: "", email: "", deptId: undefined, roleIds: [], status: 1 };
  modalTitle.value = "新增用户";
  modalVisible.value = true;
}

function handleEdit(record: any) {
  form.value = { ...record, roleIds: record.roles.map((r: any) => r.id) };
  modalTitle.value = "编辑用户";
  modalVisible.value = true;
}

function handleReset(record: any) {
  Modal.confirm({
    title: "确认重置",
    content: `确定要重置用户 ${record.nickName} 的密码吗？`,
    onOk: () => message.success("密码已重置为默认密码"),
  });
}

function handleDelete(record: any) {
  Modal.confirm({
    title: "确认删除",
    content: `确定要删除用户 ${record.nickName} 吗？`,
    onOk: () => message.success("删除成功"),
  });
}

function handleSubmit() {
  message.success("提交成功");
  modalVisible.value = false;
}
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
