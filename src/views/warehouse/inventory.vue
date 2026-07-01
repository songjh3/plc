<template>
  <div class="wh-inventory page-container">
    <a-card title="库存管理">
      <div class="card-header">
        <a-space>
          <a-input v-model:value="searchText" placeholder="搜索产品名称/编码" allow-clear style="width: 240px" />
          <a-select v-model:value="filterType" placeholder="产品类型" allow-clear style="width: 140px">
            <a-select-option value="air">空调</a-select-option>
            <a-select-option value="washer">洗衣机</a-select-option>
            <a-select-option value="fridge">冰箱</a-select-option>
            <a-select-option value="tv">电视</a-select-option>
          </a-select>
        </a-space>
        <a-button @click="handleExport">导出报表</a-button>
      </div>
      <a-table :columns="columns" :data-source="filteredList" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'stock'">
            <span :class="record.stock < record.minStock ? 'low-stock' : ''">{{ record.stock }}</span>
          </template>
          <template v-if="column.key === 'action'">
            <a-button type="link" size="small">详情</a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { message } from "ant-design-vue";

const searchText = ref("");
const filterType = ref<string | undefined>(undefined);

const columns = [
  { title: "产品编码", dataIndex: "code", key: "code", width: 140 },
  { title: "产品名称", dataIndex: "name", key: "name", width: 200 },
  { title: "产品类型", dataIndex: "type", key: "type", width: 80 },
  { title: "库存数量", dataIndex: "stock", key: "stock", width: 100 },
  { title: "在途数量", dataIndex: "inTransit", key: "inTransit", width: 100 },
  { title: "库位", dataIndex: "location", key: "location", width: 120 },
  { title: "更新时间", dataIndex: "updateTime", key: "updateTime", width: 160 },
  { title: "操作", key: "action", width: 80 },
];

const inventoryList = ref([
  { id: 1, code: "AC-KFR35", name: "美的空调 KFR-35GW", type: "空调", stock: 156, inTransit: 30, location: "A区", updateTime: "2026-07-01 15:00" },
  { id: 2, code: "WS-XQG100", name: "海尔洗衣机 XQG100", type: "洗衣机", stock: 89, inTransit: 0, location: "B区", updateTime: "2026-07-01 14:30" },
  { id: 3, code: "FR-BCD230", name: "格力冰箱 BCD-230", type: "冰箱", stock: 12, inTransit: 50, location: "A区", updateTime: "2026-07-01 14:00" },
  { id: 4, code: "TV-55A6", name: "海信电视 55A6", type: "电视", stock: 234, inTransit: 20, location: "C区", updateTime: "2026-07-01 13:00" },
  { id: 5, code: "AC-KFR72", name: "美的空调 KFR-72LW", type: "空调", stock: 68, inTransit: 15, location: "A区", updateTime: "2026-07-01 12:30" },
  { id: 6, code: "WS-XQG80", name: "海尔洗衣机 XQG80", type: "洗衣机", stock: 45, inTransit: 25, location: "B区", updateTime: "2026-07-01 12:00" },
  { id: 7, code: "FR-BCD180", name: "格力冰箱 BCD-180", type: "冰箱", stock: 8, inTransit: 30, location: "D区", updateTime: "2026-07-01 11:30" },
  { id: 8, code: "TV-65T7H", name: "TCL电视 65T7H", type: "电视", stock: 178, inTransit: 0, location: "C区", updateTime: "2026-07-01 11:00" },
  { id: 9, code: "AC-FZ001", name: "美的空调 风尊", type: "空调", stock: 92, inTransit: 40, location: "A区", updateTime: "2026-07-01 10:30" },
  { id: 10, code: "FR-BCD470", name: "海尔冰箱 BCD-470", type: "冰箱", stock: 35, inTransit: 20, location: "D区", updateTime: "2026-07-01 10:00" },
  { id: 11, code: "TV-75E8K", name: "海信电视 75E8K", type: "电视", stock: 56, inTransit: 10, location: "C区", updateTime: "2026-07-01 09:30" },
  { id: 12, code: "WS-NA100", name: "松下洗衣机 NA-100", type: "洗衣机", stock: 112, inTransit: 0, location: "B区", updateTime: "2026-07-01 09:00" },
]);

const filteredList = computed(() => {
  return inventoryList.value.filter((item) => {
    const matchSearch = !searchText.value || item.name.includes(searchText.value) || item.code.includes(searchText.value);
    const matchType = !filterType.value || item.type === filterType.value;
    return matchSearch && matchType;
  });
});

function handleExport() { message.success("导出成功"); }
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
.low-stock { color: #ff4d4f; font-weight: 600; }
</style>
