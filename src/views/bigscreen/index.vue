<template>
  <div class="bigscreen">
    <div class="bigscreen-header">
      <div class="header-title">工厂产线监控大屏</div>
      <div class="header-time">{{ currentTime }}</div>
    </div>

    <div class="bigscreen-content">
      <div class="left-panel">
        <div class="panel-card stat-cards">
          <div class="stat-item">
            <div class="stat-value running">{{ deviceStore.runningCount }}</div>
            <div class="stat-label">运行中</div>
          </div>
          <div class="stat-item">
            <div class="stat-value stopped">{{ deviceStore.stoppedCount }}</div>
            <div class="stat-label">已停止</div>
          </div>
          <div class="stat-item">
            <div class="stat-value fault">{{ deviceStore.faultCount }}</div>
            <div class="stat-label">故障</div>
          </div>
          <div class="stat-item">
            <div class="stat-value alarm">{{ unconfirmedAlarms }}</div>
            <div class="stat-label">报警</div>
          </div>
        </div>

        <div class="panel-card device-status">
          <div class="panel-title">设备状态</div>
          <div class="device-grid">
            <div
              v-for="dev in allDeviceList"
              :key="dev.id"
              class="device-item"
              :class="`status-${dev.status}`"
            >
              <div class="device-dot" />
              <div class="device-name">{{ dev.name }}</div>
              <div class="device-val">
                {{ dev.speed }} {{ dev.unit }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="center-panel">
        <div class="panel-card chart-card">
          <div class="panel-title">产线产量趋势</div>
          <div ref="centerChartRef" style="height: 280px"></div>
        </div>
      </div>

      <div class="right-panel">
        <div class="panel-card alarm-panel">
          <div class="panel-title">
            实时报警
            <a-badge :count="unconfirmedAlarms" :overflow-count="99" style="margin-left: 8px" />
          </div>
          <div class="alarm-list">
            <div
              v-for="alarm in latestAlarms"
              :key="alarm.id"
              class="alarm-item"
              :class="`level-${alarm.level}`"
            >
              <div class="alarm-level">{{ levelLabel(alarm.level) }}</div>
              <div class="alarm-content">
                <div class="alarm-device">{{ alarm.deviceName }}</div>
                <div class="alarm-msg">{{ alarm.message }}</div>
              </div>
              <div class="alarm-time">{{ formatShortTime(alarm.timestamp) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bigscreen-footer">
      <div class="footer-item">
        <span>系统运行时间:</span>
        <span class="value">{{ runningTime }}</span>
      </div>
      <div class="footer-item">
        <span>WebSocket:</span>
        <span class="value" :class="deviceStore.wsConnected ? 'connected' : 'disconnected'">
          {{ deviceStore.wsConnected ? "已连接" : "断开" }}
        </span>
      </div>
      <div class="footer-item">
        <span>模拟运行:</span>
        <span class="value connected">ON</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useDeviceStore } from "@/store/modules/device";
import dayjs from "dayjs";
import * as echarts from "echarts";

const deviceStore = useDeviceStore();
const centerChartRef = ref<HTMLElement>();
let chart: echarts.ECharts | null = null;

const currentTime = ref(dayjs().format("YYYY-MM-DD HH:mm:ss"));
const runningTime = ref("00:00:00");

const unconfirmedAlarms = computed(
  () => deviceStore.alarms.filter((a: any) => !a.confirmed).length
);

const latestAlarms = computed(() =>
  deviceStore.alarms
    .filter((a: any) => !a.confirmed)
    .sort((a: any, b: any) => b.timestamp - a.timestamp)
    .slice(0, 8)
);

const allDeviceList = computed(() => {
  const list: any[] = [];
  deviceStore.plcList.forEach((plc: any) => {
    plc.subDevices.forEach((sub: any) => {
      const speedTag = sub.tags.find((t: any) => t.name === "Speed");
      list.push({
        id: sub.id,
        name: `${plc.name.split("-")[0]} / ${sub.name}`,
        status: sub.status,
        speed: speedTag ? (speedTag.value as number).toFixed(0) : "--",
        unit: speedTag ? "r/min" : "",
      });
    });
  });
  deviceStore.ipList.forEach((dev: any) => {
    const speedTag = dev.tags.find((t: any) => t.name === "Speed");
    list.push({
      id: dev.id,
      name: dev.name,
      status: dev.status,
      speed: speedTag ? (speedTag.value as number).toFixed(0) : "--",
      unit: speedTag ? (dev.type === "AGV" ? "m/s" : "r/min") : "",
    });
  });
  return list;
});

function levelLabel(level: string) {
  const map: Record<string, string> = {
    emergency: "紧急",
    important: "重要",
    normal: "一般",
    info: "提示",
  };
  return map[level] || level;
}

function formatShortTime(ts: number) {
  return dayjs(ts).format("HH:mm:ss");
}

let timeTimer: number;
let chartTimer: number;

function updateChart() {
  if (!chart) return;
  const option = chart.getOption();
  const xData = (option.xAxis as any)[0].data;
  const sData = (option.series as any)[0].data;

  xData.push(dayjs().format("HH:mm:ss"));
  xData.shift();

  sData.push(deviceStore.runningCount * 30 + Math.floor(Math.random() * 100));
  sData.shift();

  chart.setOption({
    xAxis: { data: xData },
    series: [{ data: sData }],
  });
}

onMounted(() => {
  deviceStore.initDevices();
  deviceStore.startSimulation();

  timeTimer = window.setInterval(() => {
    currentTime.value = dayjs().format("YYYY-MM-DD HH:mm:ss");
    const now = Date.now();
    const start = now - (now % 86400000);
    const diff = now - start;
    const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
    runningTime.value = `${h}:${m}:${s}`;
  }, 1000);

  if (centerChartRef.value) {
    chart = echarts.init(centerChartRef.value);
    const hours = Array.from({ length: 30 }, (_, i) =>
      dayjs(Date.now() - (30 - i) * 60000).format("HH:mm:ss")
    );
    const data = Array.from({ length: 30 }, () =>
      Math.floor(Math.random() * 200 + 300)
    );

    chart.setOption({
      tooltip: { trigger: "axis" },
      grid: { left: "3%", right: "4%", bottom: "3%", containLabel: true },
      xAxis: { type: "category", data: hours, axisLabel: { color: "#ddd" } },
      yAxis: {
        type: "value",
        axisLabel: { color: "#ddd" },
        splitLine: { lineStyle: { color: "rgba(255,255,255,0.1)" } },
      },
      series: [
        {
          type: "line",
          smooth: true,
          data,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(64,158,255,0.4)" },
              { offset: 1, color: "rgba(64,158,255,0.05)" },
            ]),
          },
          lineStyle: { color: "#409eff" },
          itemStyle: { color: "#409eff" },
        },
      ],
    });

    chartTimer = window.setInterval(updateChart, 60000);
  }

  window.addEventListener("resize", () => chart?.resize());
});

onUnmounted(() => {
  clearInterval(timeTimer);
  clearInterval(chartTimer);
  deviceStore.stopSimulation();
  chart?.dispose();
});
</script>

<style scoped lang="scss">
.bigscreen {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #0c1426 0%, #1a2742 100%);
  color: #e0e6ed;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.bigscreen-header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  background: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(64, 158, 255, 0.3);

  .header-title {
    font-size: 22px;
    font-weight: 600;
    letter-spacing: 4px;
    background: linear-gradient(90deg, #409eff, #67c23a);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }

  .header-time {
    font-size: 16px;
    color: #a0aec0;
  }
}

.bigscreen-content {
  flex: 1;
  display: flex;
  gap: 16px;
  padding: 16px;
  overflow: hidden;
}

.left-panel,
.right-panel {
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.center-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(64, 158, 255, 0.2);
  border-radius: 8px;
  padding: 16px;
}

.panel-title {
  font-size: 14px;
  font-weight: 500;
  color: #a0aec0;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.stat-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  .stat-item {
    text-align: center;
    padding: 12px;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 6px;

    .stat-value {
      font-size: 28px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;

      &.running {
        color: var(--success-color);
      }
      &.stopped {
        color: var(--info-color);
      }
      &.fault {
        color: var(--danger-color);
      }
      &.alarm {
        color: var(--warning-color);
      }
    }

    .stat-label {
      font-size: 12px;
      color: #718096;
      margin-top: 4px;
    }
  }
}

.device-status {
  flex: 1;
  overflow: hidden;
}

.device-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  max-height: 100%;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
  }
}

.device-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 4px;
  border-left: 3px solid transparent;

  &.status-running {
    border-left-color: var(--success-color);
  }
  &.status-stopped {
    border-left-color: var(--info-color);
  }
  &.status-fault {
    border-left-color: var(--danger-color);
  }

  .device-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--info-color);
  }
  .status-running .device-dot {
    background: var(--success-color);
    box-shadow: 0 0 6px var(--success-color);
  }
  .status-fault .device-dot {
    background: var(--danger-color);
    box-shadow: 0 0 6px var(--danger-color);
    animation: blink 1s infinite;
  }

  .device-name {
    flex: 1;
    font-size: 13px;
  }

  .device-val {
    font-size: 12px;
    color: #718096;
    font-variant-numeric: tabular-nums;
  }
}

@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.alarm-panel {
  flex: 1;
  overflow: hidden;
}

.alarm-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: calc(100% - 40px);
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
  }
}

.alarm-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 4px;
  border-left: 3px solid var(--info-color);

  &.level-emergency {
    border-left-color: var(--danger-color);
  }
  &.level-important {
    border-left-color: var(--warning-color);
  }
  &.level-normal {
    border-left-color: var(--primary-color);
  }

  .alarm-level {
    font-size: 11px;
    padding: 2px 6px;
    border-radius: 2px;
    background: rgba(245, 108, 108, 0.2);
    color: var(--danger-color);
    white-space: nowrap;
  }
  .level-important .alarm-level {
    background: rgba(230, 162, 60, 0.2);
    color: var(--warning-color);
  }

  .alarm-content {
    flex: 1;
    min-width: 0;

    .alarm-device {
      font-size: 12px;
      color: #a0aec0;
    }
    .alarm-msg {
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .alarm-time {
    font-size: 11px;
    color: #718096;
    white-space: nowrap;
  }
}

.chart-card {
  flex: 1;
}

.bigscreen-footer {
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 40px;
  background: rgba(255, 255, 255, 0.03);
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 12px;
  color: #718096;

  .value {
    color: #e0e6ed;
    margin-left: 6px;

    &.connected {
      color: var(--success-color);
    }
    &.disconnected {
      color: var(--danger-color);
    }
  }
}
</style>
