<template>
  <div class="wh-inbound page-container">
    <a-card title="入库管理">
      <div class="card-header">
        <a-space>
          <a-input v-model:value="searchText" placeholder="搜索入库单号" allow-clear style="width: 200px" />
          <a-select v-model:value="filterStatus" placeholder="状态" allow-clear style="width: 120px">
            <a-select-option value="pending">待入库</a-select-option>
            <a-select-option value="doing">入库中</a-select-option>
            <a-select-option value="done">已完成</a-select-option>
          </a-select>
        </a-space>
        <a-button type="primary">
          <template #icon><PlusOutlined /></template>
          新建入库单
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="filtered" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'done' ? 'success' : record.status === 'doing' ? 'processing' : 'default'">
              {{ { pending: '待入库', doing: '入库中', done: '已完成' }[record.status] }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small">详情</a-button>
              <a-button v-if="record.status === 'pending'" type="link" size="small" @click="handleStart(record)">开始入库</a-button>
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
import { message } from "ant-design-vue";

const searchText = ref("");
const filterStatus = ref<string | undefined>(undefined);

const columns = [
  { title: "入库单号", dataIndex: "orderNo", key: "orderNo", width: 150 },
  { title: "产品名称", dataIndex: "productName", key: "productName", width: 200 },
  { title: "计划数量", dataIndex: "quantity", key: "quantity", width: 100 },
  { title: "已入库", dataIndex: "received", key: "received", width: 100 },
  { title: "来源", dataIndex: "source", key: "source", width: 120 },
  { title: "目标库位", dataIndex: "target", key: "target", width: 120 },
  { title: "状态", key: "status", width: 100 },
  { title: "操作", key: "action", width: 120 },
];

const list = ref([
  { id: 1, orderNo: "IN20260701001", productName: "美的空调 KFR-35GW", quantity: 50, received: 50, source: "空调总装线", target: "A区-01", status: "done" },
  { id: 2, orderNo: "IN20260701002", productName: "海尔洗衣机 XQG100", quantity: 30, received: 18, source: "洗衣机装配线", target: "B区-03", status: "doing" },
  { id: 3, orderNo: "IN20260701003", productName: "格力冰箱 BCD-230", quantity: 40, received: 0, source: "冰箱总装线", target: "A区-05", status: "pending" },
  { id: 4, orderNo: "IN20260701004", productName: "海信电视 55A6", quantity: 60, received: 60, source: "电视包装线", target: "C区-01", status: "done" },
  { id: 5, orderNo: "IN20260701005", productName: "美的空调 KFR-72LW", quantity: 25, received: 15, source: "空调总装线", target: "A区-02", status: "doing" },
  { id: 6, orderNo: "IN20260701006", productName: "海尔洗衣机 XQG80", quantity: 35, received: 0, source: "洗衣机装配线", target: "B区-04", status: "pending" },
  { id: 7, orderNo: "IN20260701007", productName: "TCL电视 65T7H", quantity: 20, received: 20, source: "电视包装线", target: "C区-02", status: "done" },
  { id: 8, orderNo: "IN20260701008", productName: "美的空调 风尊", quantity: 45, received: 30, source: "空调总装线", target: "A区-03", status: "doing" },
  { id: 9, orderNo: "IN20260702001", productName: "格力冰箱 BCD-180", quantity: 25, received: 0, source: "冰箱总装线", target: "D区-01", status: "pending" },
  { id: 10, orderNo: "IN20260702002", productName: "海信电视 75E8K", quantity: 15, received: 0, source: "电视包装线", target: "C区-03", status: "pending" },
  { id: 11, orderNo: "IN20260701009", productName: "海尔冰箱 BCD-470", quantity: 30, received: 30, source: "冰箱总装线", target: "D区-02", status: "done" },
  { id: 12, orderNo: "IN20260701010", productName: "松下洗衣机 NA-100", quantity: 28, received: 28, source: "洗衣机装配线", target: "B区-05", status: "done" },
]);

const filtered = computed(() => {
  return list.value.filter((item) => {
    const matchSearch = !searchText.value || item.orderNo.includes(searchText.value);
    const matchStatus = !filterStatus.value || item.status === filterStatus.value;
    return matchSearch && matchStatus;
  });
});

function handleStart(record: any) {
  record.status = "doing";
  message.success(`入库单 ${record.orderNo} 开始入库`);
}
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
