<template>
  <div class="history-report page-container">
    <a-card title="报表统计">
      <div class="card-header">
        <a-space>
          <a-range-picker v-model:value="dateRange" style="width: 280px" />
          <a-select v-model:value="reportType" style="width: 140px">
            <a-select-option value="production">生产报表</a-select-option>
            <a-select-option value="quality">质量报表</a-select-option>
            <a-select-option value="device">设备报表</a-select-option>
          </a-select>
          <a-button type="primary" @click="handleQuery">查询</a-button>
        </a-space>
        <a-button @click="handleExport">导出Excel</a-button>
      </div>

      <a-row :gutter="16" class="summary-row">
        <a-col :span="6">
          <a-statistic title="总产量" :value="summary.totalOutput" suffix="台" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="良品率" :value="summary.passRate" suffix="%" :value-style="{ color: '#52c41a' }" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="设备OEE" :value="summary.oee" suffix="%" />
        </a-col>
        <a-col :span="6">
          <a-statistic title="停机时间" :value="summary.downtime" suffix="小时" :value-style="{ color: '#ff4d4f' }" />
        </a-col>
      </a-row>

      <a-divider />
      <div ref="chartRef" style="height: 350px"></div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, onUnmounted } from "vue";
import dayjs from "dayjs";
import { message } from "ant-design-vue";
import * as echarts from "echarts";

const dateRange = ref<[dayjs.Dayjs, dayjs.Dayjs]>([dayjs().subtract(7, "day"), dayjs()]);
const reportType = ref("production");
const chartRef = ref<HTMLElement>();
let chart: echarts.ECharts | null = null;

const summary = ref({
  totalOutput: 12580,
  passRate: 98.6,
  oee: 85.2,
  downtime: 12.5,
});

function handleQuery() {
  message.info("查询报表");
  nextTick(() => renderChart());
}

function renderChart() {
  if (!chartRef.value) return;
  if (!chart) {
    chart = echarts.init(chartRef.value);
  }

  const days = [];
  const start = dateRange.value[0];
  const end = dateRange.value[1];
  for (let d = start; d.isBefore(end) || d.isSame(end, "day"); d = d.add(1, "day")) {
    days.push(d.format("MM-DD"));
  }

  chart.setOption({
    tooltip: { trigger: "axis" },
    legend: { data: ["产量", "良品数", "不良品"] },
    xAxis: { type: "category", data: days },
    yAxis: { type: "value" },
    series: [
      { name: "产量", type: "bar", data: days.map(() => Math.floor(Math.random() * 500 + 1500)) },
      { name: "良品数", type: "bar", data: days.map(() => Math.floor(Math.random() * 480 + 1480)) },
      { name: "不良品", type: "line", data: days.map(() => Math.floor(Math.random() * 20 + 5)) },
    ],
  });
}

function handleExport() { message.success("导出成功"); }

const handleResize = () => chart?.resize();
onMounted(() => {
  window.addEventListener("resize", handleResize);
  nextTick(() => renderChart());
});
onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
  chart?.dispose();
});
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}

.summary-row {
  margin: 20px 0;
}
</style>
