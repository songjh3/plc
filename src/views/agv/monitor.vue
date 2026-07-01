<template>
  <div class="agv-monitor page-container">
    <a-card title="AGV实时状态">
      <div class="agv-grid">
        <div v-for="agv in agvList" :key="agv.id" class="agv-card" :class="`status-${agv.status}`">
          <div class="agv-header">
            <span class="agv-name">{{ agv.name }}</span>
            <a-tag :color="agv.status === 'running' ? 'success' : agv.status === 'charging' ? 'warning' : agv.status === 'fault' ? 'error' : 'default'">
              {{ { running: '运行中', idle: '空闲', charging: '充电中', fault: '故障' }[agv.status] }}
            </a-tag>
          </div>
          <div class="agv-info">
            <div class="info-item"><span>当前位置:</span><span>{{ agv.position }}</span></div>
            <div class="info-item"><span>任务:</span><span>{{ agv.task || '无' }}</span></div>
            <div class="info-item"><span>电量:</span><span :class="agv.battery < 20 ? 'low-battery' : ''">{{ agv.battery }}%</span></div>
            <div class="info-item"><span>速度:</span><span>{{ agv.speed }} m/s</span></div>
          </div>
          <a-progress :percent="agv.battery" :stroke-color="agv.battery < 20 ? '#ff4d4f' : '#52c41a'" size="small" />
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const agvList = ref([
  { id: 1, name: "AGV-01", status: "running", position: "A区-工位3", task: "成品入库", battery: 85, speed: 1.2 },
  { id: 2, name: "AGV-02", status: "running", position: "B区-通道2", task: "空箱回收", battery: 72, speed: 1.0 },
  { id: 3, name: "AGV-03", status: "idle", position: "充电区", task: "", battery: 45, speed: 0 },
  { id: 4, name: "AGV-04", status: "charging", position: "充电区", task: "", battery: 30, speed: 0 },
  { id: 5, name: "AGV-05", status: "fault", position: "C区-货架旁", task: "", battery: 90, speed: 0 },
  { id: 6, name: "AGV-06", status: "running", position: "D区-出库口", task: "出库拣选", battery: 68, speed: 0.8 },
  { id: 7, name: "AGV-07", status: "running", position: "A区-通道1", task: "原料配送", battery: 92, speed: 1.1 },
  { id: 8, name: "AGV-08", status: "running", position: "C区-装配口", task: "成品搬运", battery: 56, speed: 0.9 },
  { id: 9, name: "AGV-09", status: "idle", position: "B区-待命点", task: "", battery: 100, speed: 0 },
  { id: 10, name: "AGV-10", status: "charging", position: "充电区", task: "", battery: 15, speed: 0 },
  { id: 11, name: "AGV-11", status: "running", position: "D区-货架区", task: "库存盘点", battery: 78, speed: 0.6 },
  { id: 12, name: "AGV-12", status: "fault", position: "A区-通道3", task: "", battery: 62, speed: 0 },
]);
</script>

<style scoped lang="scss">
.agv-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.agv-card {
  padding: 16px;
  border-radius: 8px;
  background: #fafafa;
  border: 1px solid #f0f0f0;

  &.status-running { border-color: #b7eb8f; }
  &.status-charging { border-color: #ffe58f; }
  &.status-fault { border-color: #ffa39e; }
}

.agv-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  .agv-name { font-weight: 600; font-size: 16px; }
}

.agv-info {
  margin-bottom: 12px;
  .info-item {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    padding: 2px 0;
    span:first-child { color: #8c8c8c; }
  }
}

.low-battery { color: #ff4d4f; font-weight: 600; }
</style>
