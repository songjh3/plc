<template>
  <div class="product-manage page-container">
    <a-card>
      <div class="card-header">
        <a-space>
          <a-input v-model:value="searchText" placeholder="搜索产品编码/名称" allow-clear style="width: 240px" />
          <a-select v-model:value="filterType" placeholder="产品类型" allow-clear style="width: 140px">
            <a-select-option value="空调">空调</a-select-option>
            <a-select-option value="洗衣机">洗衣机</a-select-option>
            <a-select-option value="冰箱">冰箱</a-select-option>
            <a-select-option value="电视">电视</a-select-option>
          </a-select>
          <a-select v-model:value="filterStatus" placeholder="状态" allow-clear style="width: 100px">
            <a-select-option :value="1">启用</a-select-option>
            <a-select-option :value="0">停用</a-select-option>
          </a-select>
        </a-space>
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增产品
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="filtered" row-key="id" bordered>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'success' : 'default'">
              {{ record.status === 1 ? '启用' : '停用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";

const searchText = ref("");
const filterType = ref<string | undefined>(undefined);
const filterStatus = ref<number | undefined>(undefined);

const columns = [
  { title: "产品编码", dataIndex: "code", key: "code", width: 140 },
  { title: "产品名称", dataIndex: "name", key: "name", width: 220 },
  { title: "产品型号", dataIndex: "model", key: "model", width: 160 },
  { title: "产品类型", dataIndex: "type", key: "type", width: 80 },
  { title: "规格参数", dataIndex: "spec", key: "spec", width: 180 },
  { title: "单位", dataIndex: "unit", key: "unit", width: 60 },
  { title: "标准工时(秒)", dataIndex: "stdTime", key: "stdTime", width: 110 },
  { title: "状态", key: "status", width: 80 },
  { title: "操作", key: "action", width: 120 },
];

const list = ref([
  { id: 1, code: "AC-KFR35", name: "美的空调 KFR-35GW", model: "KFR-35GW/N8MJA3", type: "空调", spec: "1.5匹 变频", unit: "台", stdTime: 45, status: 1 },
  { id: 2, code: "AC-KFR72", name: "美的空调 KFR-72LW", model: "KFR-72LW/N8MJA3", type: "空调", spec: "3匹 柜机", unit: "台", stdTime: 52, status: 1 },
  { id: 3, code: "AC-FZ001", name: "美的空调 风尊", model: "KFR-35GW/N8MXC1", type: "空调", spec: "1.5匹 新风", unit: "台", stdTime: 48, status: 1 },
  { id: 4, code: "WS-XQG100", name: "海尔洗衣机 XQG100", model: "XQG100-HB14126L", type: "洗衣机", spec: "10kg 滚筒", unit: "台", stdTime: 52, status: 1 },
  { id: 5, code: "WS-XQG80", name: "海尔洗衣机 XQG80", model: "XQG80-M106", type: "洗衣机", spec: "8kg 滚筒", unit: "台", stdTime: 48, status: 1 },
  { id: 6, code: "WS-NA100", name: "松下洗衣机 NA-100", model: "NA-100VA3S", type: "洗衣机", spec: "10kg 波轮", unit: "台", stdTime: 42, status: 1 },
  { id: 7, code: "FR-BCD230", name: "格力冰箱 BCD-230", model: "BCD-230WTGPZM", type: "冰箱", spec: "230L 风冷", unit: "台", stdTime: 55, status: 1 },
  { id: 8, code: "FR-BCD180", name: "格力冰箱 BCD-180", model: "BCD-180D11", type: "冰箱", spec: "180L 直冷", unit: "台", stdTime: 48, status: 1 },
  { id: 9, code: "FR-BCD470", name: "海尔冰箱 BCD-470", model: "BCD-470WDPG", type: "冰箱", spec: "470L 对开", unit: "台", stdTime: 65, status: 1 },
  { id: 10, code: "TV-55A6", name: "海信电视 55A6", model: "55A6H", type: "电视", spec: "55寸 4K", unit: "台", stdTime: 30, status: 1 },
  { id: 11, code: "TV-65T7H", name: "TCL电视 65T7H", model: "65T7H Pro", type: "电视", spec: "65寸 MiniLED", unit: "台", stdTime: 35, status: 1 },
  { id: 12, code: "TV-75E8K", name: "海信电视 75E8K", model: "75E8K", type: "电视", spec: "75寸 ULED", unit: "台", stdTime: 38, status: 1 },
]);

const filtered = computed(() => {
  return list.value.filter((item) => {
    const matchSearch = !searchText.value || item.code.includes(searchText.value) || item.name.includes(searchText.value);
    const matchType = !filterType.value || item.type === filterType.value;
    const matchStatus = filterStatus.value === undefined || filterStatus.value === null || item.status === filterStatus.value;
    return matchSearch && matchType && matchStatus;
  });
});

function handleAdd() { message.info("新增产品"); }
function handleEdit(record: any) { message.info(`编辑产品 ${record.name}`); }
function handleDelete(record: any) {
  Modal.confirm({
    title: "确认删除",
    content: `确定要删除产品 ${record.name} 吗？`,
    onOk: () => message.success("删除成功"),
  });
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
