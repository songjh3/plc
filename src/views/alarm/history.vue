<template>
  <div class="alarm-history page-container">
    <a-card>
      <div class="card-header">
        <div class="header-left">
          <a-range-picker
            v-model:value="dateRange"
            style="width: 260px"
            :placeholder="['开始日期', '结束日期']"
          />
          <a-select
            v-model:value="filterLevel"
            placeholder="报警等级"
            allow-clear
            style="width: 120px"
            :options="levelOptions"
          />
          <a-button type="primary" @click="handleSearch">查询</a-button>
        </div>
        <a-button @click="handleExport">导出Excel</a-button>
      </div>

      <a-table
        :columns="columns"
        :data-source="paginatedAlarms"
        bordered
        size="middle"
        row-key="id"
        :pagination="pagination"
        @change="handleTableChange"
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
import type { Dayjs } from "dayjs";

const deviceStore = useDeviceStore();
const dateRange = ref<[Dayjs, Dayjs] | null>(null);
const filterLevel = ref<string | undefined>(undefined);
const currentPage = ref(1);
const pageSize = ref(20);

const levelOptions = [
  { label: "紧急", value: "emergency" },
  { label: "重要", value: "important" },
  { label: "一般", value: "normal" },
  { label: "提示", value: "info" },
];

const columns = [
  { title: "报警ID", dataIndex: "id", key: "id", width: 110 },
  { title: "设备", dataIndex: "deviceName", key: "deviceName", width: 150 },
  { title: "报警信息", dataIndex: "message", key: "message" },
  { title: "等级", key: "level", width: 90 },
  { title: "状态", key: "confirmStatus", width: 80 },
  { title: "时间", key: "time", width: 170 },
];

const filteredAlarms = computed(() => {
  return deviceStore.alarms.filter((a) => {
    const matchLevel = !filterLevel.value || a.level === filterLevel.value;
    if (dateRange.value) {
      const [start, end] = dateRange.value;
      if (a.timestamp < start.valueOf() || a.timestamp > end.valueOf()) {
        return false;
      }
    }
    return matchLevel;
  });
});

const pagination = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: filteredAlarms.value.length,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 条`,
}));

const paginatedAlarms = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredAlarms.value.slice(start, start + pageSize.value);
});

function handleTableChange(pag: any) {
  currentPage.value = pag.current;
  pageSize.value = pag.pageSize;
}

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

function handleSearch() {
  currentPage.value = 1;
  message.success("查询完成");
}

function handleExport() {
  message.success("导出成功");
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
}
</style>
