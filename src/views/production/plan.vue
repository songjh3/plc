<template>
  <div class="prod-plan page-container">
    <a-card>
      <div class="card-header">
        <a-space>
          <a-input v-model:value="searchText" placeholder="搜索工单号/产品名称" allow-clear style="width: 260px" />
          <a-select v-model:value="filterStatus" placeholder="状态筛选" allow-clear style="width: 120px">
            <a-select-option value="pending">待执行</a-select-option>
            <a-select-option value="running">执行中</a-select-option>
            <a-select-option value="completed">已完成</a-select-option>
          </a-select>
        </a-space>
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新建工单
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="filteredPlanList" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'completed' ? 'success' : record.status === 'running' ? 'processing' : 'default'">
              {{ { pending: '待执行', running: '执行中', completed: '已完成' }[record.status] }}
            </a-tag>
          </template>
          <template v-if="column.key === 'progress'">
            <a-progress :percent="Math.round((record.output / record.quantity) * 100)" size="small" />
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" size="small" @click="handleDispatch(record)">下发</a-button>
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
  { title: "工单号", dataIndex: "orderNo", key: "orderNo", width: 150 },
  { title: "产品名称", dataIndex: "productName", key: "productName", width: 180 },
  { title: "计划数量", dataIndex: "quantity", key: "quantity", width: 100 },
  { title: "已完成", dataIndex: "output", key: "output", width: 100 },
  { title: "进度", dataIndex: "progress", key: "progress", width: 150 },
  { title: "产线", dataIndex: "line", key: "line", width: 140 },
  { title: "计划时间", dataIndex: "planTime", key: "planTime", width: 160 },
  { title: "状态", dataIndex: "status", key: "status", width: 100 },
  { title: "操作", key: "action", width: 120 },
];

const planList = ref([
  { id: 1, orderNo: "WO20260701001", productName: "美的空调 KFR-35GW", quantity: 500, output: 320, line: "空调总装线", planTime: "2026-07-01", status: "running" },
  { id: 2, orderNo: "WO20260701002", productName: "海尔洗衣机 XQG100", quantity: 300, output: 300, line: "洗衣机装配线", planTime: "2026-07-01", status: "completed" },
  { id: 3, orderNo: "WO20260702001", productName: "格力冰箱 BCD-230", quantity: 400, output: 0, line: "冰箱总装线", planTime: "2026-07-02", status: "pending" },
  { id: 4, orderNo: "WO20260701003", productName: "海信电视 55A6", quantity: 600, output: 480, line: "电视包装线", planTime: "2026-07-01", status: "running" },
  { id: 5, orderNo: "WO20260701004", productName: "美的空调 KFR-72LW", quantity: 200, output: 200, line: "空调总装线", planTime: "2026-07-01", status: "completed" },
  { id: 6, orderNo: "WO20260702002", productName: "海尔洗衣机 XQG80", quantity: 350, output: 120, line: "洗衣机装配线", planTime: "2026-07-02", status: "running" },
  { id: 7, orderNo: "WO20260702003", productName: "格力冰箱 BCD-180", quantity: 250, output: 0, line: "冰箱总装线", planTime: "2026-07-02", status: "pending" },
  { id: 8, orderNo: "WO20260702004", productName: "TCL电视 65T7H", quantity: 180, output: 0, line: "电视包装线", planTime: "2026-07-02", status: "pending" },
  { id: 9, orderNo: "WO20260701005", productName: "美的空调 风尊", quantity: 450, output: 450, line: "空调总装线", planTime: "2026-07-01", status: "completed" },
  { id: 10, orderNo: "WO20260702005", productName: "海尔冰箱 BCD-470", quantity: 150, output: 85, line: "冰箱总装线", planTime: "2026-07-02", status: "running" },
  { id: 11, orderNo: "WO20260702006", productName: "海信电视 75E8K", quantity: 120, output: 0, line: "电视包装线", planTime: "2026-07-02", status: "pending" },
  { id: 12, orderNo: "WO20260701006", productName: "松下洗衣机 NA-100", quantity: 280, output: 280, line: "洗衣机装配线", planTime: "2026-07-01", status: "completed" },
]);

const filteredPlanList = computed(() => {
  return planList.value.filter((p) => {
    const matchSearch = !searchText.value || p.orderNo.includes(searchText.value) || p.productName.includes(searchText.value);
    const matchStatus = !filterStatus.value || p.status === filterStatus.value;
    return matchSearch && matchStatus;
  });
});

function handleAdd() { message.info("新建工单"); }
function handleEdit(record: any) { message.info(`编辑工单 ${record.orderNo}`); }
function handleDispatch(record: any) {
  record.status = "running";
  message.success(`工单 ${record.orderNo} 已下发`);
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
