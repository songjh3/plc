<template>
  <div class="param-manage page-container">
    <a-card>
      <div class="toolbar">
        <a-tag color="green"><span class="pulse-dot"></span> 实时生效</a-tag>
      </div>

      <a-alert
        type="info"
        show-icon
        class="notice-bar"
        message="参数生效点"
        description="条码前缀 → 工单条码生成；容器超量校验 → 扫码上线/批次创建；默认打印份数 → 打印预览；默认抽样规则 → 检验单创建。"
      />

      <div class="param-layout">
        <!-- 系统参数 -->
        <div class="panel">
          <div class="panel-head">
            <strong>系统参数</strong>
            <small>共 {{ params.length }} 项</small>
          </div>
          <a-table :columns="columns" :data-source="params" row-key="id" size="small" :pagination="false">
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'key'">
                <code class="param-key">{{ record.key }}</code>
              </template>
              <template v-if="column.key === 'value'">
                <a-input v-model:value="record.value" size="small" />
              </template>
              <template v-if="column.key === 'action'">
                <a-button type="link" size="small" @click="save(record)">保存</a-button>
              </template>
            </template>
          </a-table>
        </div>

        <!-- 参数联动效果 -->
        <div class="panel">
          <div class="panel-head">
            <strong>参数联动效果</strong>
            <small>当前配置预览</small>
          </div>
          <div class="effect-list">
            <div class="effect-item">
              <span class="effect-icon"><BarcodeOutlined /></span>
              <div>
                <strong>条码前缀</strong>
                <p>新生成条码示例：<code class="mono">{{ prefix }}WO20261205-001-0001</code></p>
              </div>
            </div>
            <div class="effect-item">
              <span class="effect-icon" :class="{ off: overflow === '0' }"><InboxOutlined /></span>
              <div>
                <strong>容器超量校验</strong>
                <p>{{ overflow === "1" ? "已开启：扫码/批次超量将被拦截" : "已关闭：超量仅提示不拦截" }}</p>
              </div>
            </div>
            <div class="effect-item">
              <span class="effect-icon"><PrinterOutlined /></span>
              <div>
                <strong>默认打印份数</strong>
                <p>打印预览默认 <b>{{ copies }}</b> 份 / 标签</p>
              </div>
            </div>
            <div class="effect-item">
              <span class="effect-icon"><BarChartOutlined /></span>
              <div>
                <strong>默认抽样规则</strong>
                <p>{{ samplingName }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import {
  BarcodeOutlined,
  InboxOutlined,
  PrinterOutlined,
  BarChartOutlined,
} from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { sysParams, type SysParam } from "@/data/system";

const params = sysParams;

const columns = [
  { title: "参数键", key: "key", width: 200 },
  { title: "参数名称", dataIndex: "name", key: "name", width: 150 },
  { title: "参数值", key: "value", width: 200 },
  { title: "说明", dataIndex: "remark", key: "remark" },
  { title: "操作", key: "action", width: 90, align: "center" as const },
];

// 抽样规则参照
const samplingRules = [
  { id: 1, name: "通用抽样规则（GB/T 2828 正常检验）" },
  { id: 2, name: "加严抽样规则（GB/T 2828 加严检验）" },
  { id: 3, name: "放宽抽样规则（GB/T 2828 放宽检验）" },
];

const val = (key: string) => params.find((p) => p.key === key)?.value || "";
const prefix = computed(() => val("BARCODE_PREFIX"));
const overflow = computed(() => val("OVERFLOW_CHECK"));
const copies = computed(() => val("DEFAULT_PRINT_COPIES"));
const samplingName = computed(
  () =>
    samplingRules.find((r) => String(r.id) === val("DEFAULT_SAMPLING_RULE"))?.name ||
    "未配置"
);

function save(row: SysParam) {
  message.success(`${row.name} 已保存并生效`);
}
</script>

<style scoped lang="scss">
.toolbar {
  margin-bottom: 12px;
}

.pulse-dot {
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #52c41a;
  margin-right: 4px;
  animation: pulse 1.6s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(82, 196, 26, 0.5);
  }
  70% {
    box-shadow: 0 0 0 5px rgba(82, 196, 26, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(82, 196, 26, 0);
  }
}

.notice-bar {
  margin-bottom: 12px;
}

.param-layout {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 14px;
}

.panel {
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  overflow: hidden;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 13px 15px;
  border-bottom: 1px solid #f0f0f0;

  strong {
    font-size: 14px;
  }

  small {
    font-size: 11px;
    color: rgba(0, 0, 0, 0.45);
  }
}

.param-key {
  font-family: Consolas, Monaco, monospace;
  font-size: 11px;
  color: var(--primary-color);
}

.effect-list {
  padding: 8px 16px;
}

.effect-item {
  display: flex;
  gap: 11px;
  padding: 13px 0;
  border-bottom: 1px dashed #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  strong {
    font-size: 12.5px;
    color: rgba(0, 0, 0, 0.85);
  }

  p {
    margin: 3px 0 0;
    font-size: 11px;
    color: rgba(0, 0, 0, 0.45);
    line-height: 1.5;
  }

  code {
    background: #f5f5f5;
    padding: 1px 4px;
    border-radius: 2px;
    font-size: 10px;
  }
}

.effect-icon {
  width: 30px;
  height: 30px;
  flex: none;
  display: grid;
  place-items: center;
  background: #e6f4ff;
  color: var(--primary-color);
  border-radius: 4px;
  font-size: 15px;

  &.off {
    background: #f5f5f5;
    color: rgba(0, 0, 0, 0.45);
  }
}

@media (max-width: 1000px) {
  .param-layout {
    grid-template-columns: 1fr;
  }
}
</style>
