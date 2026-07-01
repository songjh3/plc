<template>
  <div class="system-settings page-container">
    <a-tabs v-model:activeKey="activeTab">
      <a-tab-pane key="plc" tab="PLC连接配置">
        <a-card>
          <a-form :model="plcConfig" layout="horizontal" :label-col="{ style: { width: '120px' } }" style="max-width: 600px">
            <a-form-item label="PLC品牌">
              <a-select v-model:value="plcConfig.brand">
                <a-select-option value="siemens-s7-1200">西门子 S7-1200</a-select-option>
                <a-select-option value="siemens-s7-1500">西门子 S7-1500</a-select-option>
                <a-select-option value="siemens-s7-200">西门子 S7-200 SMART</a-select-option>
                <a-select-option value="mitsubishi-fx5u">三菱 FX5U</a-select-option>
                <a-select-option value="omron-nx">欧姆龙 NX</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="连接方式">
              <a-select v-model:value="plcConfig.connection">
                <a-select-option value="opcua">OPC UA</a-select-option>
                <a-select-option value="s7">S7 Protocol (TCP)</a-select-option>
                <a-select-option value="modbus">Modbus TCP</a-select-option>
                <a-select-option value="mqtt">MQTT Gateway</a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="IP地址">
              <a-input v-model:value="plcConfig.ip" placeholder="192.168.1.100" />
            </a-form-item>
            <a-form-item label="端口号">
              <a-input-number v-model:value="plcConfig.port" :min="1" :max="65535" style="width: 100%" />
            </a-form-item>
            <a-form-item label="Rack/Slot">
              <a-input v-model:value="plcConfig.rackSlot" placeholder="0/1" />
            </a-form-item>
            <a-form-item label="采集频率(ms)">
              <a-input-number v-model:value="plcConfig.interval" :min="100" :max="10000" :step="100" style="width: 100%" />
            </a-form-item>
            <a-form-item>
              <a-space>
                <a-button type="primary" @click="handleSavePlc">保存</a-button>
                <a-button @click="handleTestConnection">测试连接</a-button>
              </a-space>
            </a-form-item>
          </a-form>
        </a-card>
      </a-tab-pane>

      <a-tab-pane key="alarm" tab="报警阈值">
        <a-card>
          <a-form :model="alarmConfig" layout="horizontal" :label-col="{ style: { width: '120px' } }" style="max-width: 600px">
            <a-divider orientation="left">温度阈值</a-divider>
            <a-form-item label="温度上限(°C)">
              <a-input-number v-model:value="alarmConfig.tempHigh" :min="0" :max="300" style="width: 100%" />
            </a-form-item>
            <a-form-item label="温度下限(°C)">
              <a-input-number v-model:value="alarmConfig.tempLow" :min="-50" :max="100" style="width: 100%" />
            </a-form-item>
            <a-divider orientation="left">转速阈值</a-divider>
            <a-form-item label="转速上限(rpm)">
              <a-input-number v-model:value="alarmConfig.speedHigh" :min="0" :max="20000" style="width: 100%" />
            </a-form-item>
            <a-form-item label="转速下限(rpm)">
              <a-input-number v-model:value="alarmConfig.speedLow" :min="0" :max="20000" style="width: 100%" />
            </a-form-item>
            <a-divider orientation="left">压力阈值</a-divider>
            <a-form-item label="压力上限(bar)">
              <a-input-number v-model:value="alarmConfig.pressureHigh" :min="0" :max="500" style="width: 100%" />
            </a-form-item>
            <a-form-item label="压力下限(bar)">
              <a-input-number v-model:value="alarmConfig.pressureLow" :min="0" :max="500" style="width: 100%" />
            </a-form-item>
            <a-form-item>
              <a-button type="primary" @click="handleSaveAlarm">保存</a-button>
            </a-form-item>
          </a-form>
        </a-card>
      </a-tab-pane>

      <a-tab-pane key="log" tab="系统日志">
        <a-card>
          <div class="log-toolbar">
            <a-select v-model:value="logLevel" placeholder="日志级别" allow-clear style="width: 120px">
              <a-select-option value="info">INFO</a-select-option>
              <a-select-option value="warn">WARN</a-select-option>
              <a-select-option value="error">ERROR</a-select-option>
            </a-select>
            <a-button danger @click="handleClearLog">清空日志</a-button>
          </div>
          <a-table :columns="logColumns" :data-source="filteredLogs" bordered size="middle" row-key="id" :pagination="false">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'time'">
                {{ formatTime(record.time) }}
              </template>
              <template v-if="column.key === 'level'">
                <a-tag :color="logLevelColor(record.level)">{{ record.level }}</a-tag>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from "vue";
import { message } from "ant-design-vue";
import dayjs from "dayjs";

const activeTab = ref("plc");
const logLevel = ref<string | undefined>(undefined);

const plcConfig = reactive({
  brand: "siemens-s7-1500",
  connection: "s7",
  ip: "192.168.1.100",
  port: 102,
  rackSlot: "0/1",
  interval: 1000,
});

const alarmConfig = reactive({
  tempHigh: 80,
  tempLow: 5,
  speedHigh: 3000,
  speedLow: 100,
  pressureHigh: 100,
  pressureLow: 10,
});

const logs = ref([
  { id: 1, time: Date.now() - 300000, level: "info", module: "WebSocket", message: "WebSocket连接成功" },
  { id: 2, time: Date.now() - 240000, level: "info", module: "PLC", message: "PLC数据采集启动" },
  { id: 3, time: Date.now() - 180000, level: "warn", module: "Alarm", message: "设备PLC005温度接近上限: 78.5°C" },
  { id: 4, time: Date.now() - 120000, level: "error", module: "PLC", message: "设备PLC008通信超时" },
  { id: 5, time: Date.now() - 60000, level: "info", module: "System", message: "用户admin登录系统" },
  { id: 6, time: Date.now(), level: "info", module: "System", message: "系统运行正常" },
]);

const filteredLogs = computed(() => {
  if (!logLevel.value) return logs.value;
  return logs.value.filter((l) => l.level === logLevel.value);
});

const logColumns = [
  { title: "时间", key: "time", width: 180 },
  { title: "级别", key: "level", width: 80 },
  { title: "模块", dataIndex: "module", key: "module", width: 120 },
  { title: "消息", dataIndex: "message", key: "message" },
];

function formatTime(ts: number) {
  return dayjs(ts).format("YYYY-MM-DD HH:mm:ss");
}

function logLevelColor(level: string) {
  const map: Record<string, string> = {
    info: "success",
    warn: "warning",
    error: "error",
  };
  return map[level] || "default";
}

function handleSavePlc() {
  message.success("PLC配置已保存");
}

function handleTestConnection() {
  message.info("正在测试连接...");
  setTimeout(() => {
    message.success("连接测试成功");
  }, 1500);
}

function handleSaveAlarm() {
  message.success("报警阈值已保存");
}

function handleClearLog() {
  logs.value = [];
  message.success("日志已清空");
}
</script>

<style scoped lang="scss">
.log-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
