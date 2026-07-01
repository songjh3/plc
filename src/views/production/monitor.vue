<template>
  <div class="prod-monitor page-container">
    <a-card title="产线状态总览">
      <div class="line-grid">
        <div v-for="line in productionLines" :key="line.id" class="line-card" :class="`status-${line.status}`">
          <div class="line-header">
            <span class="line-name">{{ line.name }}</span>
            <a-tag :color="line.status === 'running' ? 'success' : line.status === 'fault' ? 'error' : 'default'">
              {{ line.status === 'running' ? '运行中' : line.status === 'fault' ? '故障' : '停止' }}
            </a-tag>
          </div>
          <div class="line-stats">
            <div class="stat-item">
              <span class="stat-label">当前产量</span>
              <span class="stat-value">{{ line.output }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">目标产量</span>
              <span class="stat-value">{{ line.target }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">节拍</span>
              <span class="stat-value">{{ line.takt }}s</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">OEE</span>
              <span class="stat-value">{{ line.oee }}%</span>
            </div>
          </div>
          <a-progress :percent="Math.round((line.output / line.target) * 100)" :stroke-color="line.status === 'fault' ? '#ff4d4f' : '#52c41a'" />
        </div>
      </div>
    </a-card>

    <a-card title="工位状态">
      <div class="station-grid">
        <div v-for="station in stations" :key="station.id" class="station-card">
          <div class="station-icon" :class="`icon-${station.type}`">
            {{ station.type === 'robot' ? '🤖' : station.type === 'conveyor' ? '🔄' : station.type === 'scanner' ? '📷' : '📦' }}
          </div>
          <div class="station-info">
            <div class="station-name">{{ station.name }}</div>
            <div class="station-status" :class="`status-${station.status}`">
              {{ station.status === 'running' ? '运行' : station.status === 'idle' ? '空闲' : '故障' }}
            </div>
          </div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const productionLines = ref([
  { id: 1, name: "空调总装线", status: "running", output: 1250, target: 2000, takt: 45, oee: 87.5 },
  { id: 2, name: "洗衣机装配线", status: "running", output: 890, target: 1500, takt: 52, oee: 82.3 },
  { id: 3, name: "冰箱总装线", status: "fault", output: 420, target: 1800, takt: 0, oee: 45.2 },
  { id: 4, name: "电视包装线", status: "running", output: 2100, target: 2500, takt: 30, oee: 91.2 },
  { id: 5, name: "压缩机装配线", status: "running", output: 680, target: 1200, takt: 38, oee: 88.6 },
  { id: 6, name: "电机转子线", status: "stopped", output: 0, target: 1000, takt: 0, oee: 0 },
  { id: 7, name: "钣金冲压线", status: "running", output: 1560, target: 1800, takt: 28, oee: 93.1 },
  { id: 8, name: "喷涂线", status: "running", output: 980, target: 1200, takt: 42, oee: 79.4 },
  { id: 9, name: "检测包装线", status: "running", output: 1820, target: 2200, takt: 25, oee: 90.8 },
  { id: 10, name: "成品入库线", status: "running", output: 1100, target: 1500, takt: 35, oee: 85.2 },
  { id: 11, name: "注塑成型线", status: "fault", output: 350, target: 900, takt: 0, oee: 38.9 },
  { id: 12, name: "电路板贴片线", status: "running", output: 2400, target: 2800, takt: 18, oee: 94.5 },
]);

const stations = ref([
  { id: 1, name: "机械臂-A1", type: "robot", status: "running" },
  { id: 2, name: "机械臂-A2", type: "robot", status: "running" },
  { id: 3, name: "机械臂-A3", type: "robot", status: "idle" },
  { id: 4, name: "传送带-B1", type: "conveyor", status: "running" },
  { id: 5, name: "传送带-B2", type: "conveyor", status: "idle" },
  { id: 6, name: "传送带-B3", type: "conveyor", status: "running" },
  { id: 7, name: "扫码站-C1", type: "scanner", status: "running" },
  { id: 8, name: "扫码站-C2", type: "scanner", status: "running" },
  { id: 9, name: "AGV-01", type: "agv", status: "running" },
  { id: 10, name: "AGV-02", type: "agv", status: "running" },
  { id: 11, name: "提升机-D1", type: "lift", status: "running" },
  { id: 12, name: "提升机-D2", type: "lift", status: "fault" },
  { id: 13, name: "环穿线-E1", type: "conveyor", status: "running" },
  { id: 14, name: "环穿线-E2", type: "conveyor", status: "fault" },
  { id: 15, name: "子母车-F1", type: "agv", status: "running" },
]);
</script>

<style scoped lang="scss">
.line-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.line-card {
  padding: 16px;
  border-radius: 8px;
  background: #fafafa;
  border: 1px solid #f0f0f0;

  &.status-running { border-color: #b7eb8f; background: #f6ffed; }
  &.status-fault { border-color: #ffa39e; background: #fff2f0; }
  &.status-stopped { border-color: #d9d9d9; background: #fafafa; }
}

.line-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;

  .line-name { font-weight: 500; font-size: 15px; }
}

.line-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.stat-item {
  text-align: center;
  .stat-label { display: block; font-size: 12px; color: #8c8c8c; }
  .stat-value { display: block; font-size: 18px; font-weight: 600; color: #262626; }
}

.station-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
}

.station-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 6px;
  background: #fafafa;
  border: 1px solid #f0f0f0;

  .station-icon { font-size: 28px; }
  .station-name { font-weight: 500; }
  .station-status {
    font-size: 12px;
    &.status-running { color: #52c41a; }
    &.status-idle { color: #faad14; }
    &.status-fault { color: #ff4d4f; }
  }
}
</style>
