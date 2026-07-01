<template>
  <div class="dashboard page-container">
    <a-row :gutter="16" class="stat-row">
      <a-col :span="6">
        <div class="stat-card">
          <div class="stat-info">
            <div class="stat-value status-running">{{ deviceStore.runningCount }}</div>
            <div class="stat-label">运行中设备</div>
          </div>
        </div>
      </a-col>
      <a-col :span="6">
        <div class="stat-card">
          <div class="stat-info">
            <div class="stat-value status-stopped">{{ deviceStore.stoppedCount }}</div>
            <div class="stat-label">已停止设备</div>
          </div>
        </div>
      </a-col>
      <a-col :span="6">
        <div class="stat-card">
          <div class="stat-info">
            <div class="stat-value status-fault">{{ deviceStore.faultCount }}</div>
            <div class="stat-label">故障设备</div>
          </div>
        </div>
      </a-col>
      <a-col :span="6">
        <div class="stat-card">
          <div class="stat-info">
            <div class="stat-value" style="color: var(--warning-color)">{{ unconfirmedAlarms }}</div>
            <div class="stat-label">未确认报警</div>
          </div>
        </div>
      </a-col>
    </a-row>

    <a-row :gutter="16" style="margin-top: 16px">
      <a-col :span="8">
        <a-card title="设备总览">
          <div class="overview-list">
            <div class="overview-item">
              <span class="label">PLC控制器</span>
              <span class="value">{{ deviceStore.plcCount }} 台</span>
            </div>
            <div class="overview-item">
              <span class="label">从设备 (I/O连接)</span>
              <span class="value">{{ deviceStore.subDeviceCount }} 台</span>
            </div>
            <div class="overview-item">
              <span class="label">独立IP设备</span>
              <span class="value">{{ deviceStore.ipDeviceCount }} 台</span>
            </div>
            <a-divider style="margin: 12px 0" />
            <div class="overview-item">
              <span class="label">运行中</span>
              <span class="value status-running">{{ deviceStore.runningCount }}</span>
            </div>
            <div class="overview-item">
              <span class="label">已停止</span>
              <span class="value status-stopped">{{ deviceStore.stoppedCount }}</span>
            </div>
            <div class="overview-item">
              <span class="label">故障</span>
              <span class="value status-fault">{{ deviceStore.faultCount }}</span>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :span="16">
        <a-card title="设备产量趋势">
          <div ref="trendChartRef" style="height: 320px"></div>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="16" style="margin-top: 16px">
      <a-col :span="12">
        <a-card title="PLC控制器状态">
          <template #extra>
            <a @click="$router.push('/monitor/realtime')">查看全部</a>
          </template>
          <div class="list-wrapper">
            <div v-for="plc in deviceStore.plcList" :key="plc.id" class="list-item">
              <span class="item-name">{{ plc.name }}</span>
              <span class="item-model">{{ plc.model }}</span>
              <span class="item-ip">{{ plc.ip }}</span>
              <a-tag :color="statusColor(plc.status)" size="small">{{ statusLabel(plc.status) }}</a-tag>
              <span class="item-sub">{{ plc.subDevices.length }} 从设备</span>
            </div>
          </div>
        </a-card>
      </a-col>
      <a-col :span="12">
        <a-card title="最新报警">
          <template #extra>
            <a @click="$router.push('/alarm/realtime')">查看全部</a>
          </template>
          <div class="list-wrapper">
            <div v-for="item in latestAlarms" :key="item.id" class="list-item">
              <span class="item-name">{{ item.deviceName }}</span>
              <span class="item-msg">{{ item.message }}</span>
              <a-tag :color="alarmLevelColor(item.level)" size="small">{{ alarmLevelLabel(item.level) }}</a-tag>
              <span class="item-time">{{ formatTime(item.timestamp) }}</span>
            </div>
          </div>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import * as echarts from "echarts";
import { useDeviceStore } from "@/store/modules/device";
import dayjs from "dayjs";

const deviceStore = useDeviceStore();
const trendChartRef = ref<HTMLElement>();
let trendChart: echarts.ECharts | null = null;

const unconfirmedAlarms = computed(
  () => deviceStore.alarms.filter((a) => !a.confirmed).length
);

const latestAlarms = computed(() => deviceStore.alarms.slice(0, 8));

function formatTime(ts: number) {
  return dayjs(ts).format("MM-DD HH:mm:ss");
}

function alarmLevelColor(level: string) {
  const map: Record<string, string> = { emergency: "error", important: "warning", normal: "processing", info: "default" };
  return map[level] || "default";
}

function alarmLevelLabel(level: string) {
  const map: Record<string, string> = { emergency: "紧急", important: "重要", normal: "一般", info: "提示" };
  return map[level] || level;
}

function statusColor(status: string) {
  const map: Record<string, string> = { running: "success", stopped: "default", fault: "error" };
  return map[status] || "default";
}

function statusLabel(status: string) {
  const map: Record<string, string> = { running: "运行", stopped: "停止", fault: "故障" };
  return map[status] || status;
}

function initTrendChart() {
  if (!trendChartRef.value) return;
  trendChart = echarts.init(trendChartRef.value);

  const hours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);
  const data1 = Array.from({ length: 24 }, () => Math.floor(Math.random() * 200 + 100));
  const data2 = Array.from({ length: 24 }, () => Math.floor(Math.random() * 150 + 80));

  trendChart.setOption({
    tooltip: { trigger: "axis" },
    legend: { data: ["产量", "良品数"] },
    grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
    xAxis: { type: "category", data: hours },
    yAxis: { type: "value" },
    series: [
      { name: "产量", type: "line", smooth: true, data: data1, areaStyle: { opacity: 0.1 } },
      { name: "良品数", type: "line", smooth: true, data: data2, areaStyle: { opacity: 0.1 } },
    ],
  });
}

let resizeTimer: number;
const handleResize = () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => {
    trendChart?.resize();
  }, 200);
};

onMounted(() => {
  initTrendChart();
  window.addEventListener("resize", handleResize);
});

onUnmounted(() => {
  window.removeEventListener("resize", handleResize);
  trendChart?.dispose();
});
</script>

<style scoped lang="scss">
.stat-row {
  .stat-card {
    background: #fff;
    border-radius: 4px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02);

    .stat-value { font-size: 28px; font-weight: 600; }
    .stat-label { font-size: 13px; color: #8c8c8c; margin-top: 4px; }
  }
}

.overview-list {
  .overview-item {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;
    font-size: 14px;

    .label { color: #595959; }
    .value { font-weight: 500; color: #262626; }
  }
}

.list-wrapper {
  max-height: 280px;
  overflow-y: auto;
}

.list-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  gap: 12px;
  font-size: 13px;

  &:last-child { border-bottom: none; }

  .item-name {
    width: 150px;
    color: #262626;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .item-model, .item-msg {
    flex: 1;
    color: #595959;
  }

  .item-ip {
    width: 120px;
    color: #8c8c8c;
    font-family: monospace;
    font-size: 12px;
  }

  .item-sub {
    width: 80px;
    text-align: right;
    color: #8c8c8c;
    font-size: 12px;
  }

  .item-time {
    width: 100px;
    text-align: right;
    color: #8c8c8c;
    font-size: 12px;
  }
}
</style>
