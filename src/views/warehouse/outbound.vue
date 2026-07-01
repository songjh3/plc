<template>
  <div class="wh-outbound page-container">
    <a-card title="出库管理">
      <div class="card-header">
        <a-space>
          <a-input v-model:value="searchText" placeholder="搜索出库单号" allow-clear style="width: 200px" />
        </a-space>
        <a-button type="primary">
          <template #icon><PlusOutlined /></template>
          新建出库单
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="filtered" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'done' ? 'success' : record.status === 'doing' ? 'processing' : 'default'">
              {{ { pending: '待出库', doing: '出库中', done: '已完成' }[record.status] }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small">详情</a-button>
              <a-button v-if="record.status === 'pending'" type="link" size="small" @click="handleStart(record)">开始出库</a-button>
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

const columns = [
  { title: "出库单号", dataIndex: "orderNo", key: "orderNo", width: 150 },
  { title: "产品名称", dataIndex: "productName", key: "productName", width: 200 },
  { title: "需求数量", dataIndex: "quantity", key: "quantity", width: 100 },
  { title: "已出库", dataIndex: "shipped", key: "shipped", width: 100 },
  { title: "来源库位", dataIndex: "source", key: "source", width: 120 },
  { title: "目的地", dataIndex: "target", key: "target", width: 140 },
  { title: "状态", key: "status", width: 100 },
  { title: "操作", key: "action", width: 120 },
];

const list = ref([
  { id: 1, orderNo: "OUT20260701001", productName: "美的空调 KFR-35GW", quantity: 20, shipped: 20, source: "A区-01", target: "物流月台1", status: "done" },
  { id: 2, orderNo: "OUT20260701002", productName: "海信电视 55A6", quantity: 15, shipped: 8, source: "C区-02", target: "物流月台2", status: "doing" },
  { id: 3, orderNo: "OUT20260701003", productName: "海尔洗衣机 XQG100", quantity: 25, shipped: 0, source: "B区-03", target: "物流月台1", status: "pending" },
  { id: 4, orderNo: "OUT20260701004", productName: "美的空调 KFR-72LW", quantity: 10, shipped: 10, source: "A区-02", target: "物流月台3", status: "done" },
  { id: 5, orderNo: "OUT20260701005", productName: "TCL电视 65T7H", quantity: 12, shipped: 5, source: "C区-01", target: "物流月台2", status: "doing" },
  { id: 6, orderNo: "OUT20260702001", productName: "格力冰箱 BCD-230", quantity: 30, shipped: 0, source: "A区-05", target: "物流月台1", status: "pending" },
  { id: 7, orderNo: "OUT20260701006", productName: "美的空调 风尊", quantity: 18, shipped: 18, source: "A区-03", target: "物流月台3", status: "done" },
  { id: 8, orderNo: "OUT20260702002", productName: "海尔洗衣机 XQG80", quantity: 20, shipped: 12, source: "B区-04", target: "物流月台1", status: "doing" },
  { id: 9, orderNo: "OUT20260702003", productName: "海信电视 75E8K", quantity: 8, shipped: 0, source: "C区-03", target: "物流月台2", status: "pending" },
  { id: 10, orderNo: "OUT20260701007", productName: "松下洗衣机 NA-100", quantity: 15, shipped: 15, source: "B区-05", target: "物流月台1", status: "done" },
  { id: 11, orderNo: "OUT20260702004", productName: "海尔冰箱 BCD-470", quantity: 22, shipped: 10, source: "D区-02", target: "物流月台3", status: "doing" },
  { id: 12, orderNo: "OUT20260702005", productName: "格力冰箱 BCD-180", quantity: 16, shipped: 0, source: "D区-01", target: "物流月台1", status: "pending" },
]);

const filtered = computed(() => {
  return list.value.filter((item) => !searchText.value || item.orderNo.includes(searchText.value));
});

function handleStart(record: any) {
  record.status = "doing";
  message.success(`出库单 ${record.orderNo} 开始出库`);
}
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}
</style>
