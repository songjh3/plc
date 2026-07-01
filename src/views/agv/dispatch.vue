<template>
  <div class="agv-dispatch page-container">
    <a-card>
      <div class="card-header">
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新建任务
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="taskList" row-key="id">
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'inbound' ? 'blue' : record.type === 'outbound' ? 'green' : 'orange'">
              {{ { inbound: '入库', outbound: '出库', transfer: '移库' }[record.type] }}
            </a-tag>
          </template>
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 'done' ? 'success' : record.status === 'executing' ? 'processing' : 'default'">
              {{ { pending: '待执行', executing: '执行中', done: '已完成', failed: '失败' }[record.status] }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleDispatch(record)">派发</a-button>
              <a-button type="link" size="small" danger @click="handleCancel(record)">取消</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

const columns = [
  { title: "任务编号", dataIndex: "taskNo", key: "taskNo", width: 140 },
  { title: "任务类型", dataIndex: "type", key: "type", width: 100 },
  { title: "起点", dataIndex: "from", key: "from", width: 140 },
  { title: "终点", dataIndex: "to", key: "to", width: 140 },
  { title: "货物信息", dataIndex: "cargo", key: "cargo", width: 180 },
  { title: "分配AGV", dataIndex: "agv", key: "agv", width: 100 },
  { title: "状态", key: "status", width: 100 },
  { title: "操作", key: "action", width: 120 },
];

const taskList = ref([
  { id: 1, taskNo: "T20260701001", type: "inbound", from: "产线下料口", to: "A区-03-02", cargo: "空调成品 x1", agv: "AGV-01", status: "executing" },
  { id: 2, taskNo: "T20260701002", type: "outbound", from: "B区-05-01", to: "出库月台", cargo: "洗衣机 x2", agv: "", status: "pending" },
  { id: 3, taskNo: "T20260701003", type: "transfer", from: "A区-01-01", to: "C区-02-03", cargo: "冰箱 x1", agv: "AGV-06", status: "done" },
  { id: 4, taskNo: "T20260701004", type: "inbound", from: "电视产线", to: "C区-01-05", cargo: "电视成品 x3", agv: "AGV-07", status: "executing" },
  { id: 5, taskNo: "T20260701005", type: "outbound", from: "A区-02-01", to: "发货月台", cargo: "空调 x5", agv: "AGV-08", status: "executing" },
  { id: 6, taskNo: "T20260701006", type: "transfer", from: "B区-03-02", to: "A区-01-01", cargo: "半成品 x2", agv: "", status: "pending" },
  { id: 7, taskNo: "T20260701007", type: "inbound", from: "喷涂线下料口", to: "D区-04-01", cargo: "喷涂件 x4", agv: "AGV-11", status: "executing" },
  { id: 8, taskNo: "T20260701008", type: "outbound", from: "C区-06-03", to: "出库月台2", cargo: "电视 x2", agv: "", status: "pending" },
  { id: 9, taskNo: "T20260701009", type: "transfer", from: "D区-01-02", to: "B区-02-01", cargo: "原料箱 x1", agv: "AGV-09", status: "done" },
  { id: 10, taskNo: "T20260701010", type: "inbound", from: "装配线出口", to: "A区-04-03", cargo: "组装件 x2", agv: "AGV-02", status: "executing" },
  { id: 11, taskNo: "T20260701011", type: "outbound", from: "D区-03-01", to: "退货区", cargo: "不良品 x1", agv: "", status: "pending" },
  { id: 12, taskNo: "T20260701012", type: "transfer", from: "A区-05-02", to: "C区-03-01", cargo: "空托盘 x6", agv: "AGV-06", status: "done" },
]);

function handleAdd() { message.info("新建任务"); }
function handleDispatch(record: any) {
  record.status = "executing";
  record.agv = "AGV-03";
  message.success(`任务 ${record.taskNo} 已派发`);
}
function handleCancel(record: any) {
  record.status = "failed";
  message.warning(`任务 ${record.taskNo} 已取消`);
}
</script>

<style scoped lang="scss">
.card-header { margin-bottom: 16px; }
</style>
