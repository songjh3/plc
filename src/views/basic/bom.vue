<template>
  <div class="bom-manage page-container">
    <a-row :gutter="16">
      <!-- 左侧BOM列表 -->
      <a-col :span="selectedBom ? 10 : 24">
        <a-card title="BOM清单">
          <template #extra>
            <a-space>
              <a-input v-model:value="searchText" placeholder="搜索产品/BOM" allow-clear style="width: 200px" />
              <a-button type="primary" @click="handleAdd">
                <template #icon><PlusOutlined /></template>
                新增BOM
              </a-button>
            </a-space>
          </template>
          <a-table
            :columns="columns"
            :data-source="filtered"
            row-key="id"
            :pagination="false"
            @row-click="handleSelectBom"
            :row-class-name="rowClassName"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'status'">
                <a-tag :color="record.status === 1 ? 'success' : 'default'">
                  {{ record.status === 1 ? '启用' : '停用' }}
                </a-tag>
              </template>
              <template v-if="column.key === 'action'">
                <a-space @click.stop>
                  <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
                  <a-button type="link" size="small" @click="handleViewTree(record)">查看结构</a-button>
                </a-space>
              </template>
            </template>
          </a-table>
        </a-card>
      </a-col>

      <!-- 右侧BOM结构详情 -->
      <a-col v-if="selectedBom" :span="14">
        <a-card :title="`BOM结构 - ${selectedBom.productName}`">
          <template #extra>
            <a-space>
              <a-button @click="handleAddPart">
                <template #icon><PlusOutlined /></template>
                添加物料
              </a-button>
              <a-button @click="selectedBom = null">关闭</a-button>
            </a-space>
          </template>

          <!-- BOM树形结构 -->
          <div class="bom-tree-container">
            <a-table
              :columns="treeColumns"
              :data-source="bomTreeData"
              :pagination="false"
              default-expand-all-rows
              row-key="key"
              size="small"
            >
              <template #expandIcon="{ expanded, record, onExpand }">
                <TreeExpandArrow :expanded="expanded" :record="record" :on-expand="onExpand" />
              </template>
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'level'">
                  <span class="level-badge" :class="`level-${record.level}`">
                    {{ record.level === 0 ? '顶层' : `L${record.level}` }}
                  </span>
                </template>
                <template v-if="column.key === 'code'">
                  <span class="part-code">{{ record.code }}</span>
                </template>
                <template v-if="column.key === 'quantity'">
                  <span class="quantity">{{ record.quantity }} {{ record.unit }}</span>
                </template>
                <template v-if="column.key === 'cost'">
                  <span class="cost">¥{{ (record.unitPrice * record.quantity).toFixed(2) }}</span>
                </template>
                <template v-if="column.key === 'action'">
                  <a-space>
                    <a-button type="link" size="small" @click="handleEditPart(record)">编辑</a-button>
                    <a-button v-if="record.level < 3" type="link" size="small" @click="handleAddChild(record)">添加子件</a-button>
                    <a-button type="link" size="small" danger @click="handleDeletePart(record)">删除</a-button>
                  </a-space>
                </template>
              </template>
            </a-table>
          </div>

          <!-- 成本汇总 -->
          <a-divider />
          <a-descriptions :column="4" bordered size="small">
            <a-descriptions-item label="物料总数">{{ totalParts }}</a-descriptions-item>
            <a-descriptions-item label="总层级">{{ maxLevel }}</a-descriptions-item>
            <a-descriptions-item label="直接成本">¥{{ directCost.toFixed(2) }}</a-descriptions-item>
            <a-descriptions-item label="总成本">
              <span class="total-cost">¥{{ totalCost.toFixed(2) }}</span>
            </a-descriptions-item>
          </a-descriptions>
        </a-card>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";
import TreeExpandArrow from "@/components/TreeExpandArrow.vue";

const searchText = ref("");
const selectedBom = ref<any>(null);

// BOM列表
const columns = [
  { title: "BOM编码", dataIndex: "code", key: "code", width: 140 },
  { title: "产品名称", dataIndex: "productName", key: "productName", width: 200 },
  { title: "版本", dataIndex: "version", key: "version", width: 70 },
  { title: "物料数", dataIndex: "partCount", key: "partCount", width: 70 },
  { title: "总成本", dataIndex: "totalCost", key: "totalCost", width: 100 },
  { title: "状态", key: "status", width: 70 },
  { title: "操作", key: "action", width: 140 },
];

const bomList = ref([
  { id: 1, code: "BOM-AC-KFR35", productName: "美的空调 KFR-35GW", version: "V1.2", partCount: 156, totalCost: 1850.00, status: 1 },
  { id: 2, code: "BOM-AC-KFR72", productName: "美的空调 KFR-72LW", version: "V1.1", partCount: 182, totalCost: 3200.00, status: 1 },
  { id: 3, code: "BOM-WS-XQG100", productName: "海尔洗衣机 XQG100", version: "V2.1", partCount: 132, totalCost: 1650.00, status: 1 },
  { id: 4, code: "BOM-FR-BCD230", productName: "格力冰箱 BCD-230", version: "V1.5", partCount: 142, totalCost: 1980.00, status: 1 },
  { id: 5, code: "BOM-TV-55A6", productName: "海信电视 55A6", version: "V2.0", partCount: 86, totalCost: 2200.00, status: 1 },
]);

const filtered = computed(() => {
  return bomList.value.filter((item) => {
    return !searchText.value || item.code.includes(searchText.value) || item.productName.includes(searchText.value);
  });
});

// BOM树形结构数据
interface BomPart {
  key: string;
  code: string;
  name: string;
  level: number;
  quantity: number;
  unit: string;
  unitPrice: number;
  parentId: string | null;
  children?: BomPart[];
}

const bomTreeData = ref<BomPart[]>([
  {
    key: "1",
    code: "AC-KFR35",
    name: "美的空调 KFR-35GW",
    level: 0,
    quantity: 1,
    unit: "台",
    unitPrice: 1850,
    parentId: null,
    children: [
      {
        key: "1-1",
        code: "PART-COMPRESSOR",
        name: "压缩机",
        level: 1,
        quantity: 1,
        unit: "台",
        unitPrice: 580,
        parentId: "1",
        children: [
          { key: "1-1-1", code: "PART-MOTOR", name: "电机", level: 2, quantity: 1, unit: "个", unitPrice: 180, parentId: "1-1" },
          { key: "1-1-2", code: "PART-BEARING", name: "轴承", level: 2, quantity: 2, unit: "个", unitPrice: 45, parentId: "1-1" },
          { key: "1-1-3", code: "PART-SEAL", name: "密封件", level: 2, quantity: 3, unit: "个", unitPrice: 12, parentId: "1-1" },
        ],
      },
      {
        key: "1-2",
        code: "PART-PCB",
        name: "电路板组件",
        level: 1,
        quantity: 1,
        unit: "块",
        unitPrice: 320,
        parentId: "1",
        children: [
          { key: "1-2-1", code: "PART-MCU", name: "主控芯片", level: 2, quantity: 1, unit: "个", unitPrice: 85, parentId: "1-2" },
          { key: "1-2-2", code: "PART-CAPACITOR", name: "电容", level: 2, quantity: 12, unit: "个", unitPrice: 2.5, parentId: "1-2" },
          { key: "1-2-3", code: "PART-RESISTOR", name: "电阻", level: 2, quantity: 28, unit: "个", unitPrice: 0.5, parentId: "1-2" },
          { key: "1-2-4", code: "PART-RELAY", name: "继电器", level: 2, quantity: 4, unit: "个", unitPrice: 15, parentId: "1-2" },
        ],
      },
      {
        key: "1-3",
        code: "PART-HEAT-EX",
        name: "换热器",
        level: 1,
        quantity: 2,
        unit: "个",
        unitPrice: 280,
        parentId: "1",
        children: [
          { key: "1-3-1", code: "PART-COPPER", name: "铜管", level: 2, quantity: 8, unit: "米", unitPrice: 35, parentId: "1-3" },
          { key: "1-3-2", code: "PART-FIN", name: "散热片", level: 2, quantity: 50, unit: "片", unitPrice: 1.2, parentId: "1-3" },
        ],
      },
      {
        key: "1-4",
        code: "PART-MOTOR-FAN",
        name: "风机电机",
        level: 1,
        quantity: 1,
        unit: "台",
        unitPrice: 165,
        parentId: "1",
      },
      {
        key: "1-5",
        code: "PART-SHELL",
        name: "外壳组件",
        level: 1,
        quantity: 1,
        unit: "套",
        unitPrice: 185,
        parentId: "1",
        children: [
          { key: "1-5-1", code: "PART-PANEL-FRONT", name: "前面板", level: 2, quantity: 1, unit: "个", unitPrice: 65, parentId: "1-5" },
          { key: "1-5-2", code: "PART-PANEL-BACK", name: "后面板", level: 2, quantity: 1, unit: "个", unitPrice: 45, parentId: "1-5" },
          { key: "1-5-3", code: "PART-SCREW", name: "螺丝组件", level: 2, quantity: 1, unit: "套", unitPrice: 8, parentId: "1-5" },
        ],
      },
      {
        key: "1-6",
        code: "PART-DISPLAY",
        name: "显示板",
        level: 1,
        quantity: 1,
        unit: "块",
        unitPrice: 120,
        parentId: "1",
      },
      {
        key: "1-7",
        code: "PART-PIPE",
        name: "管路组件",
        level: 1,
        quantity: 1,
        unit: "套",
        unitPrice: 85,
        parentId: "1",
      },
    ],
  },
]);

// 树形表格列
const treeColumns = [
  { title: "层级", key: "level", width: 70 },
  { title: "物料编码", dataIndex: "code", key: "code", width: 140 },
  { title: "物料名称", dataIndex: "name", key: "name", width: 180 },
  { title: "数量", key: "quantity", width: 100 },
  { title: "单价", dataIndex: "unitPrice", key: "unitPrice", width: 100, customRender: ({ text }: any) => `¥${text}` },
  { title: "小计", key: "cost", width: 120 },
  { title: "操作", key: "action", width: 180 },
];

// 计算属性
const totalParts = computed(() => {
  const count = (items: BomPart[]): number => {
    return items.reduce((sum, item) => sum + 1 + (item.children ? count(item.children) : 0), 0);
  };
  return count(bomTreeData.value);
});

const maxLevel = computed(() => {
  const getLevel = (items: BomPart[]): number => {
    return items.reduce((max, item) => {
      const childMax = item.children ? getLevel(item.children) : 0;
      return Math.max(max, item.level, childMax);
    }, 0);
  };
  return getLevel(bomTreeData.value);
});

const directCost = computed(() => {
  if (!bomTreeData.value.length) return 0;
  return bomTreeData.value[0].unitPrice;
});

const totalCost = computed(() => {
  const calc = (items: BomPart[]): number => {
    return items.reduce((sum, item) => {
      const itemCost = item.unitPrice * item.quantity;
      const childCost = item.children ? calc(item.children) : 0;
      return sum + itemCost + childCost;
    }, 0);
  };
  return calc(bomTreeData.value);
});

// 方法
function rowClassName(record: any) {
  return selectedBom.value?.id === record.id ? "selected-row" : "";
}

function handleSelectBom(record: any) {
  selectedBom.value = record;
}

function handleViewTree(record: any) {
  selectedBom.value = record;
}

function handleAdd() { message.info("新增BOM"); }
function handleEdit(record: any) { message.info(`编辑BOM ${record.productName}`); }
function handleAddPart() { message.info("添加物料"); }
function handleEditPart(record: any) { message.info(`编辑物料 ${record.name}`); }
function handleAddChild(record: any) { message.info(`为 ${record.name} 添加子件`); }
function handleDeletePart(record: any) {
  Modal.confirm({
    title: "确认删除",
    content: `确定要删除物料 ${record.name} 吗？`,
    onOk: () => message.success("删除成功"),
  });
}
</script>

<style scoped lang="scss">
.bom-tree-container {
  max-height: 500px;
  overflow-y: auto;
}

.level-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;

  &.level-0 { background: #e6f7ff; color: #1890ff; }
  &.level-1 { background: #f6ffed; color: #52c41a; }
  &.level-2 { background: #fff7e6; color: #fa8c16; }
  &.level-3 { background: #fff1f0; color: #ff4d4f; }
}

.part-code {
  font-family: monospace;
  color: #1890ff;
  font-size: 13px;
}

.quantity {
  font-weight: 500;
}

.cost {
  color: #f5222d;
  font-weight: 600;
}

.total-cost {
  font-size: 18px;
  font-weight: 600;
  color: #f5222d;
}

:deep(.selected-row td) {
  background: #e6f7ff !important;
}
</style>
