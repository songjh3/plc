<template>
  <div class="wh-rack page-container">
    <a-card title="货位管理">
      <div class="rack-overview">
        <div v-for="zone in zones" :key="zone.id" class="zone-card">
          <div class="zone-header">
            <span class="zone-name">{{ zone.name }}</span>
            <a-tag :color="zone.used / zone.total > 0.9 ? 'error' : zone.used / zone.total > 0.7 ? 'warning' : 'success'">
              {{ zone.used }}/{{ zone.total }}
            </a-tag>
          </div>
          <a-progress :percent="Math.round((zone.used / zone.total) * 100)" :stroke-color="zone.used / zone.total > 0.9 ? '#ff4d4f' : zone.used / zone.total > 0.7 ? '#faad14' : '#52c41a'" />
          <div class="zone-detail">
            <span>占用率: {{ Math.round((zone.used / zone.total) * 100) }}%</span>
            <span>空闲: {{ zone.total - zone.used }}</span>
          </div>
        </div>
      </div>
      <a-divider />
      <div class="rack-grid">
        <div v-for="rack in racks" :key="rack.id" class="rack-cell" :class="`status-${rack.status}`">
          <div class="rack-id">{{ rack.id }}</div>
          <div class="rack-product" v-if="rack.product">{{ rack.product }}</div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const zones = ref([
  { id: 1, name: "A区-空调", total: 120, used: 98 },
  { id: 2, name: "B区-洗衣机", total: 80, used: 56 },
  { id: 3, name: "C区-电视", total: 100, used: 72 },
  { id: 4, name: "D区-冰箱", total: 90, used: 85 },
]);

const racks = ref([
  { id: "A-01-01", status: "occupied", product: "空调KFR-35" },
  { id: "A-01-02", status: "occupied", product: "空调KFR-35" },
  { id: "A-01-03", status: "empty", product: "" },
  { id: "A-01-04", status: "reserved", product: "待入库" },
  { id: "A-02-01", status: "occupied", product: "空调KFR-72" },
  { id: "A-02-02", status: "empty", product: "" },
  { id: "A-02-03", status: "occupied", product: "空调风尊" },
  { id: "A-02-04", status: "occupied", product: "空调KFR-35" },
  { id: "B-01-01", status: "occupied", product: "洗衣机XQG100" },
  { id: "B-01-02", status: "occupied", product: "洗衣机XQG80" },
  { id: "B-01-03", status: "empty", product: "" },
  { id: "B-01-04", status: "reserved", product: "待入库" },
  { id: "C-01-01", status: "occupied", product: "电视55A6" },
  { id: "C-01-02", status: "occupied", product: "电视65T7H" },
  { id: "C-01-03", status: "occupied", product: "电视75E8K" },
  { id: "C-01-04", status: "empty", product: "" },
  { id: "D-01-01", status: "occupied", product: "冰箱BCD-230" },
  { id: "D-01-02", status: "occupied", product: "冰箱BCD-180" },
  { id: "D-01-03", status: "empty", product: "" },
  { id: "D-01-04", status: "occupied", product: "冰箱BCD-470" },
]);
</script>

<style scoped lang="scss">
.rack-overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.zone-card {
  padding: 16px;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  background: #fafafa;
}

.zone-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  .zone-name { font-weight: 500; font-size: 15px; }
}

.zone-detail {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #8c8c8c;
  margin-top: 8px;
}

.rack-grid {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 8px;
}

.rack-cell {
  aspect-ratio: 1;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.2s;

  .rack-id { font-weight: 500; }
  .rack-product { color: #8c8c8c; font-size: 10px; margin-top: 2px; }

  &.status-occupied { background: #f6ffed; border-color: #b7eb8f; }
  &.status-empty { background: #fff; }
  &.status-reserved { background: #fff7e6; border-color: #ffd591; }

  &:hover { box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
}
</style>
