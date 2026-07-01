<template>
  <div class="history-data page-container">
    <a-card>
      <div class="card-header">
        <div class="header-left">
          <a-select
            v-model:value="selectedDevice"
            placeholder="选择设备"
            style="width: 200px"
            :options="deviceOptions"
          />
          <a-select
            v-model:value="selectedTags"
            mode="multiple"
            placeholder="选择Tag"
            style="width: 300px"
            :options="tagOptions"
          />
          <a-range-picker
            v-model:value="dateRange"
            show-time
            style="width: 360px"
            :placeholder="['开始时间', '结束时间']"
          />
          <a-button type="primary" @click="handleQuery">查询</a-button>
          <a-button @click="handleExport">导出</a-button>
        </div>
      </div>

      <div ref="chartRef" style="height: 400px"></div>

      <a-divider />

      <div class="data-table">
        <table class="simple-table">
          <thead>
            <tr>
              <th>时间</th>
              <th v-for="tag in selectedTags" :key="tag">{{ tagLabel(tag) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, idx) in tableData" :key="idx">
              <td>{{ formatTime(row.time) }}</td>
              <td v-for="tag in selectedTags" :key="tag">{{ row[tag] ?? "--" }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from "vue";
import { useDeviceStore } from "@/store/modules/device";
import { message } from "ant-design-vue";
import dayjs from "dayjs";
import * as echarts from "echarts";

const deviceStore = useDeviceStore();
const selectedDevice = ref<string | undefined>(undefined);
const selectedTags = ref<string[]>(["Speed", "Temperature"]);
const dateRange = ref<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
const chartRef = ref<HTMLElement>();
let chart: echarts.ECharts | null = null;

// 初始化默认值
const initDefaults = () => {
  // 默认选中第一个设备
  if (deviceOptions.value.length > 0 && !selectedDevice.value) {
    selectedDevice.value = deviceOptions.value[0].value;
  }
  // 默认时间范围：当前日期前一个月
  const end = dayjs();
  const start = dayjs().subtract(1, "month");
  dateRange.value = [start, end];
};

// 监听设备变化，更新默认选中的Tag
watch(selectedDevice, () => {
  if (currentDeviceTags.value.length > 0) {
    // 选择第一个Tag
    selectedTags.value = [currentDeviceTags.value[0].name];
  } else {
    selectedTags.value = [];
  }
});

interface DeviceOption {
  label: string;
  value: string;
}

const deviceOptions = computed(() => {
  const options: DeviceOption[] = [];
  deviceStore.plcList.forEach((plc) => {
    plc.subDevices.forEach((sub) => {
      const hasReal = sub.tags.some((t) => t.dataType !== "BOOL");
      if (hasReal) {
        options.push({ label: `${plc.name} / ${sub.name}`, value: sub.id });
      }
    });
  });
  deviceStore.ipList.forEach((dev) => {
    const hasReal = dev.tags.some((t) => t.dataType !== "BOOL");
    if (hasReal) {
      options.push({ label: dev.name, value: dev.id });
    }
  });
  return options;
});

const currentDeviceTags = computed(() => {
  if (!selectedDevice.value) return [];
  for (const plc of deviceStore.plcList) {
    const sub = plc.subDevices.find((s) => s.id === selectedDevice.value);
    if (sub) return sub.tags.filter((t) => t.dataType !== "BOOL");
  }
  const dev = deviceStore.ipList.find((d) => d.id === selectedDevice.value);
  if (dev) return dev.tags.filter((t) => t.dataType !== "BOOL");
  return [];
});

const tagOptions = computed(() =>
  currentDeviceTags.value.map((t) => ({ label: tagLabel(t.name), value: t.name }))
);

interface TableRow {
  time: number;
  [key: string]: any;
}

const tableData = ref<TableRow[]>([]);

function tagLabel(name: string) {
  const map: Record<string, string> = {
    Speed: "转速", Temperature: "温度", Pressure: "压力", Counter: "计数",
    Spindle_Load: "主轴负载", Feed_Rate: "进给速率", Mold_Temp: "模具温度",
    Injection_Pressure: "注射压力", Axis1_Angle: "轴1角度", Axis2_Angle: "轴2角度",
    Axis3_Angle: "轴3角度", Weld_Current: "焊接电流", Weld_Voltage: "焊接电压",
    Battery_Level: "电量", Position_X: "X坐标", Position_Y: "Y坐标",
    Pick_Count: "拾取计数", Z_Axis_Height: "Z轴高度", Match_Score: "匹配分数",
    Camera_Exposure: "相机曝光",
  };
  return map[name] || name;
}

function formatTime(ts: number) {
  return dayjs(ts).format("YYYY-MM-DD HH:mm:ss");
}

function handleQuery() {
  if (!selectedDevice.value || !selectedTags.value.length) {
    message.warning("请选择设备和Tag");
    return;
  }

  const end = dateRange.value ? dateRange.value[1].valueOf() : Date.now();
  const start = dateRange.value ? dateRange.value[0].valueOf() : Date.now() - 30 * 24 * 3600000;
  const points = 100;
  const timeSpan = end - start;

  const rows: TableRow[] = [];
  for (let i = 0; i < points; i++) {
    const time = start + (timeSpan / points) * i;
    const row: TableRow = { time };
    selectedTags.value.forEach((tagName) => {
      row[tagName] = +(Math.random() * 100).toFixed(2);
    });
    rows.push(row);
  }

  tableData.value = rows;
  nextTick(() => renderChart(rows));
}

function renderChart(rows: TableRow[]) {
  if (!chartRef.value) return;

  if (!chart) {
    chart = echarts.init(chartRef.value);
  }

  const timeData = rows.map((r) => dayjs(r.time).format("MM-DD HH:mm"));
  const series = selectedTags.value.map((tag, index) => ({
    name: tagLabel(tag),
    type: "line" as const,
    smooth: true,
    data: rows.map((r) => r[tag]),
    yAxisIndex: index,
  }));
  const yAxes = selectedTags.value.map((_, index) => ({
    type: "value" as const,
    name: index === 0 ? tagLabel(selectedTags.value[0]) : "",
    position: index === 0 ? ("left" as const) : ("right" as const),
    offset: index > 1 ? (index - 1) * 60 : 0,
  }));

  chart.setOption({
    tooltip: { trigger: "axis" },
    legend: { data: selectedTags.value.map(tagLabel) },
    grid: { left: "3%", right: "15%", bottom: "3%", containLabel: true },
    xAxis: { type: "category", data: timeData },
    yAxis: yAxes,
    series,
  });
}

function handleExport() {
  message.success("导出成功");
}

const handleResize = () => chart?.resize();
onMounted(() => {
  initDefaults();
  window.addEventListener("resize", handleResize);
  // 默认选中第一个Tag
  if (currentDeviceTags.value.length > 0 && selectedTags.value.length === 0) {
    selectedTags.value = [currentDeviceTags.value[0].name];
  }
  // 自动查询
  handleQuery();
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
  align-items: center;
  margin-bottom: 16px;
}

.header-left {
  display: flex;
  gap: 12px;
}

.data-table {
  overflow-x: auto;
}

.simple-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th, td {
    padding: 8px 12px;
    border: 1px solid #f0f0f0;
    text-align: left;
    white-space: nowrap;
  }

  th {
    background: #fafafa;
    font-weight: 500;
    color: #595959;
  }

  td {
    color: #262626;
  }

  tbody tr:hover td {
    background: #f5f5f5;
  }
}
</style>
