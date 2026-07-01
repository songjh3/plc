<template>
  <div class="prod-trace page-container">
    <a-card title="产品追溯">
      <div class="search-bar">
        <a-input
          v-model:value="traceCode"
          placeholder="扫描或输入产品条码/序列号"
          size="large"
          style="width: 400px"
          @pressEnter="handleTrace"
        >
          <template #prefix><SearchOutlined /></template>
        </a-input>
        <a-button type="primary" size="large" @click="handleTrace">查询</a-button>
      </div>
      <div class="quick-codes">
        <span class="label">示例条码：</span>
        <a-tag v-for="code in exampleCodes" :key="code" class="code-tag" @click="traceCode = code; handleTrace()">
          {{ code }}
        </a-tag>
      </div>

      <div v-if="traceResult" class="trace-result">
        <a-divider>产品信息</a-divider>
        <a-descriptions :column="3" bordered>
          <a-descriptions-item label="产品条码">{{ traceResult.barcode }}</a-descriptions-item>
          <a-descriptions-item label="产品型号">{{ traceResult.model }}</a-descriptions-item>
          <a-descriptions-item label="产品名称">{{ traceResult.name }}</a-descriptions-item>
          <a-descriptions-item label="生产批次">{{ traceResult.batch }}</a-descriptions-item>
          <a-descriptions-item label="生产日期">{{ traceResult.date }}</a-descriptions-item>
          <a-descriptions-item label="生产产线">{{ traceResult.line }}</a-descriptions-item>
        </a-descriptions>

        <a-divider>生产过程</a-divider>
        <a-timeline>
          <a-timeline-item v-for="(step, idx) in traceResult.steps" :key="idx" :color="step.status === 'ok' ? 'green' : 'red'">
            <div class="step-content">
              <div class="step-title">{{ step.station }} - {{ step.opName }}</div>
              <div class="step-info">
                <span>操作时间: {{ step.time }}</span>
                <span>操作员: {{ step.operator }}</span>
                <span>结果: <a-tag :color="step.status === 'ok' ? 'success' : 'error'">{{ step.status === 'ok' ? '合格' : '不合格' }}</a-tag></span>
              </div>
            </div>
          </a-timeline-item>
        </a-timeline>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { SearchOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";

const traceCode = ref("SN20260701001234");
const traceResult = ref<any>(null);
const exampleCodes = ["SN20260701001234", "SN20260701005678", "SN20260702009012", "SN20260701003456"];

// 模拟追溯数据
const traceDataMap: Record<string, any> = {
  "SN20260701001234": {
    barcode: "SN20260701001234",
    model: "KFR-35GW/N8MJA3",
    name: "美的空调 1.5匹变频",
    batch: "BAT20260701001",
    date: "2026-07-01 14:30:25",
    line: "空调总装线",
    steps: [
      { station: "工位1", opName: "外壳组装", time: "2026-07-01 10:15:00", operator: "张工", status: "ok" },
      { station: "工位2", opName: "压缩机安装", time: "2026-07-01 10:45:00", operator: "李工", status: "ok" },
      { station: "工位3", opName: "电路板焊接", time: "2026-07-01 11:20:00", operator: "王工", status: "ok" },
      { station: "工位4", opName: "制冷剂充注", time: "2026-07-01 12:00:00", operator: "赵工", status: "ok" },
      { station: "工位5", opName: "整机测试", time: "2026-07-01 13:30:00", operator: "刘工", status: "ok" },
      { station: "扫码站", opName: "扫码绑定", time: "2026-07-01 14:00:00", operator: "系统", status: "ok" },
      { station: "包装工位", opName: "成品包装", time: "2026-07-01 14:30:25", operator: "陈工", status: "ok" },
    ],
  },
  "SN20260701005678": {
    barcode: "SN20260701005678",
    model: "XQG100-HB14126L",
    name: "海尔洗衣机 10kg滚筒",
    batch: "BAT20260701002",
    date: "2026-07-01 15:20:10",
    line: "洗衣机装配线",
    steps: [
      { station: "工位1", opName: "内筒安装", time: "2026-07-01 11:30:00", operator: "张工", status: "ok" },
      { station: "工位2", opName: "电机安装", time: "2026-07-01 12:00:00", operator: "李工", status: "ok" },
      { station: "工位3", opName: "电路板焊接", time: "2026-07-01 12:45:00", operator: "王工", status: "ok" },
      { station: "工位4", opName: "整机测试", time: "2026-07-01 14:00:00", operator: "刘工", status: "ok" },
      { station: "扫码站", opName: "扫码绑定", time: "2026-07-01 15:00:00", operator: "系统", status: "ok" },
      { station: "包装工位", opName: "成品包装", time: "2026-07-01 15:20:10", operator: "陈工", status: "ok" },
    ],
  },
  "SN20260702009012": {
    barcode: "SN20260702009012",
    model: "BCD-230WTGPZM",
    name: "格力冰箱 230L风冷",
    batch: "BAT20260702001",
    date: "2026-07-02 09:45:30",
    line: "冰箱总装线",
    steps: [
      { station: "工位1", opName: "箱体发泡", time: "2026-07-02 06:30:00", operator: "张工", status: "ok" },
      { station: "工位2", opName: "压缩机安装", time: "2026-07-02 07:15:00", operator: "李工", status: "ok" },
      { station: "工位3", opName: "管路焊接", time: "2026-07-02 07:50:00", operator: "王工", status: "ok" },
      { station: "工位4", opName: "制冷剂充注", time: "2026-07-02 08:30:00", operator: "赵工", status: "ok" },
      { station: "工位5", opName: "整机测试", time: "2026-07-02 09:00:00", operator: "刘工", status: "ok" },
      { station: "扫码站", opName: "扫码绑定", time: "2026-07-02 09:30:00", operator: "系统", status: "ok" },
      { station: "包装工位", opName: "成品包装", time: "2026-07-02 09:45:30", operator: "陈工", status: "ok" },
    ],
  },
  "SN20260701003456": {
    barcode: "SN20260701003456",
    model: "55A6H",
    name: "海信电视 55寸4K",
    batch: "BAT20260701003",
    date: "2026-07-01 16:10:20",
    line: "电视包装线",
    steps: [
      { station: "工位1", opName: "屏幕安装", time: "2026-07-01 13:00:00", operator: "张工", status: "ok" },
      { station: "工位2", opName: "主板安装", time: "2026-07-01 13:30:00", operator: "李工", status: "ok" },
      { station: "工位3", opName: "电路板焊接", time: "2026-07-01 14:15:00", operator: "王工", status: "ok" },
      { station: "工位4", opName: "整机测试", time: "2026-07-01 15:00:00", operator: "刘工", status: "ok" },
      { station: "扫码站", opName: "扫码绑定", time: "2026-07-01 15:45:00", operator: "系统", status: "ok" },
      { station: "包装工位", opName: "成品包装", time: "2026-07-01 16:10:20", operator: "陈工", status: "ok" },
    ],
  },
};

function handleTrace() {
  if (!traceCode.value) {
    message.warning("请输入产品条码");
    return;
  }
  const result = traceDataMap[traceCode.value];
  if (result) {
    traceResult.value = result;
  } else {
    traceResult.value = null;
    message.warning("未找到该条码的追溯信息");
  }
}

onMounted(() => {
  handleTrace();
});
</script>

<style scoped lang="scss">
.search-bar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.quick-codes {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  .label {
    color: #8c8c8c;
    font-size: 13px;
  }

  .code-tag {
    cursor: pointer;
    transition: all 0.2s;

    &:hover {
      background: #1890ff;
      color: #fff;
      border-color: #1890ff;
    }
  }
}

.step-content {
  .step-title { font-weight: 500; margin-bottom: 4px; }
  .step-info { font-size: 13px; color: #8c8c8c; display: flex; gap: 20px; }
}
</style>
