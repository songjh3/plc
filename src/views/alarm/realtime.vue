<template>
  <div class="alarm-realtime page-container">
    <a-card>
      <div class="card-header">
        <div class="header-left">
          <a-badge :count="unconfirmedCount" :overflow-count="99">
            <a-button>未确认报警</a-button>
          </a-badge>
          <a-select
            v-model:value="filterLevel"
            placeholder="报警等级"
            allow-clear
            style="width: 120px"
            :options="levelOptions"
          />
          <a-input
            v-model:value="filterDevice"
            placeholder="设备名称"
            allow-clear
            style="width: 160px"
          />
        </div>
        <a-button type="primary" @click="handleConfirmAll">
          全部确认
        </a-button>
      </div>

      <a-table
        :columns="columns"
        :data-source="filteredAlarms"
        bordered
        size="middle"
        row-key="id"
        :row-class-name="alarmRowClass"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'level'">
            <a-tag :color="levelColor(record.level)">{{ levelLabel(record.level) }}</a-tag>
          </template>
          <template v-if="column.key === 'confirmStatus'">
            <a-tag :color="record.confirmed ? 'success' : 'error'">
              {{ record.confirmed ? "已确认" : "未确认" }}
            </a-tag>
          </template>
          <template v-if="column.key === 'time'">
            {{ formatTime(record.timestamp) }}
          </template>
          <template v-if="column.key === 'action'">
            <a-button
              v-if="!record.confirmed"
              type="link"
              size="small"
              @click="handleConfirm(record.id)"
            >
              确认
            </a-button>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useDeviceStore } from "@/store/modules/device";
import { message } from "ant-design-vue";
import dayjs from "dayjs";

const deviceStore = useDeviceStore();
const filterLevel = ref<string | undefined>(undefined);
const filterDevice = ref("");

const levelOptions = [
  { label: "紧急", value: "emergency" },
  { label: "重要", value: "important" },
  { label: "一般", value: "normal" },
  { label: "提示", value: "info" },
];

const unconfirmedCount = computed(
  () => deviceStore.alarms.filter((a) => !a.confirmed).length
);

const filteredAlarms = computed(() => {
  return deviceStore.alarms.filter((a) => {
    const matchLevel = !filterLevel.value || a.level === filterLevel.value;
    const matchDevice = !filterDevice.value || a.deviceName.includes(filterDevice.value);
    return matchLevel && matchDevice;
  });
});

const columns = [
  { title: "报警ID", dataIndex: "id", key: "id", width: 110 },
  { title: "设备", dataIndex: "deviceName", key: "deviceName", width: 150 },
  { title: "报警信息", dataIndex: "message", key: "message" },
  { title: "等级", key: "level", width: 90 },
  { title: "状态", key: "confirmStatus", width: 80 },
  { title: "时间", key: "time", width: 170 },
  { title: "操作", key: "action", width: 100, fixed: "right" },
];

function levelColor(level: string) {
  const map: Record<string, string> = {
    emergency: "error",
    important: "warning",
    normal: "processing",
    info: "default",
  };
  return map[level] || "default";
}

function levelLabel(level: string) {
  const map: Record<string, string> = {
    emergency: "紧急",
    important: "重要",
    normal: "一般",
    info: "提示",
  };
  return map[level] || level;
}

function formatTime(ts: number) {
  return dayjs(ts).format("YYYY-MM-DD HH:mm:ss");
}

function alarmRowClass(record: any) {
  if (!record.confirmed && record.level === "emergency") return "emergency-row";
  return "";
}

function handleConfirm(alarmId: string) {
  deviceStore.confirmAlarm(alarmId);
  message.success("报警已确认");
}

function handleConfirmAll() {
  deviceStore.confirmAllAlarms();
  message.success("所有报警已确认");
}
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  gap: 12px;
  align-items: center;
}

:deep(.emergency-row) td {
  background-color: rgba(245, 34, 45, 0.06) !important;
}
</style>
