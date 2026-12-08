<template>
  <div class="device-maintenance page-container">
    <a-tabs v-model:activeKey="activeTab">
      <a-tab-pane key="plan" tab="维保计划">
        <div class="card-header">
          <a-button type="primary" @click="handleAdd">
            <template #icon><PlusOutlined /></template>
            新建计划
          </a-button>
        </div>
        <a-table :columns="planColumns" :data-source="planList" row-key="id">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'items'">
              <a-tag v-for="(item, idx) in record.items.slice(0, 3)" :key="idx" size="small" style="margin-bottom: 2px">
                {{ item.name }}
              </a-tag>
              <a-tag v-if="record.items.length > 3" size="small">+{{ record.items.length - 3 }}</a-tag>
            </template>
            <template v-if="column.key === 'status'">
              <a-tag :color="record.status === 'overdue' ? 'error' : record.status === 'pending' ? 'warning' : 'success'">
                {{ { pending: '待执行', completed: '已完成', overdue: '已逾期' }[record.status] }}
              </a-tag>
            </template>
            <template v-if="column.key === 'action'">
              <a-button type="link" size="small" @click="handleExecute(record)" :disabled="record.status === 'completed'">
                {{ record.status === 'completed' ? '已完成' : '执行' }}
              </a-button>
            </template>
          </template>
        </a-table>
      </a-tab-pane>
      <a-tab-pane key="record" tab="维保记录">
        <a-table :columns="recordColumns" :data-source="recordList" row-key="id" :expand-column-width="50">
          <template #expandIcon="{ expanded, record, onExpand }">
            <TreeExpandArrow :expanded="expanded" :record="record" :on-expand="onExpand" always />
          </template>
          <template #expandedRowRender="{ record }">
            <div class="record-items">
              <div v-for="(item, idx) in record.items" :key="idx" class="record-item">
                <span class="item-name">{{ item.name }}</span>
                <a-tag :color="item.result === 'pass' ? 'success' : 'error'" size="small">
                  {{ item.result === 'pass' ? '合格' : '不合格' }}
                </a-tag>
                <span v-if="item.remark" class="item-remark">{{ item.remark }}</span>
              </div>
            </div>
          </template>
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'result'">
              <a-tag :color="record.result === 'pass' ? 'success' : record.result === 'fail' ? 'error' : 'warning'">
                {{ record.result === 'pass' ? '全部合格' : record.result === 'fail' ? '有不合格' : '部分合格' }}
              </a-tag>
            </template>
          </template>
        </a-table>
      </a-tab-pane>
      <a-tab-pane key="spare" tab="备件管理">
        <div class="card-header">
          <a-button type="primary" @click="handleAddSpare">
            <template #icon><PlusOutlined /></template>
            新增备件
          </a-button>
        </div>
        <a-table :columns="spareColumns" :data-source="spareList" row-key="id">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'stock'">
              <span :class="record.stock < record.minStock ? 'text-danger' : ''">{{ record.stock }}</span>
            </template>
            <template v-if="column.key === 'action'">
              <a-button type="link" size="small" @click="handleEditSpare(record)">编辑</a-button>
            </template>
          </template>
        </a-table>
      </a-tab-pane>
    </a-tabs>

    <!-- 新建维保计划模态框 -->
    <a-modal v-model:open="planModalVisible" title="新建维保计划" @ok="handlePlanSubmit" width="700px">
      <a-form :model="planForm" :label-col="{ span: 5 }">
        <a-form-item label="设备名称" required>
          <a-select v-model:value="planForm.deviceName" placeholder="请选择设备" :options="deviceOptions" />
        </a-form-item>
        <a-form-item label="维保类型" required>
          <a-select v-model:value="planForm.type" placeholder="请选择维保类型" :options="typeOptions" />
        </a-form-item>
        <a-form-item label="计划时间" required>
          <a-input v-model:value="planForm.planTime" type="date" />
        </a-form-item>
        <a-form-item label="负责人" required>
          <a-select v-model:value="planForm.assignee" placeholder="请选择负责人" :options="assigneeOptions" />
        </a-form-item>
      </a-form>

      <!-- 保养明细 -->
      <a-divider>保养明细</a-divider>
      <div class="items-list">
        <div v-for="(item, idx) in planForm.items" :key="idx" class="item-row">
          <a-input v-model:value="item.name" placeholder="保养项目名称" style="flex: 1" />
          <a-select v-model:value="item.type" placeholder="类型" style="width: 120px; margin-left: 8px">
            <a-select-option value="检查">检查</a-select-option>
            <a-select-option value="清洁">清洁</a-select-option>
            <a-select-option value="润滑">润滑</a-select-option>
            <a-select-option value="更换">更换</a-select-option>
            <a-select-option value="校准">校准</a-select-option>
          </a-select>
          <a-button type="link" danger @click="removeItem(idx)" style="margin-left: 8px">
            <DeleteOutlined />
          </a-button>
        </div>
        <a-button type="dashed" block @click="addItem" style="margin-top: 8px">
          <template #icon><PlusOutlined /></template>
          添加保养项目
        </a-button>
      </div>
    </a-modal>

    <!-- 执行维保模态框 -->
    <a-modal v-model:open="execModalVisible" title="执行维保" @ok="handleExecSubmit" width="700px">
      <div class="exec-info">
        <a-descriptions :column="2" bordered size="small">
          <a-descriptions-item label="设备名称">{{ execForm.deviceName }}</a-descriptions-item>
          <a-descriptions-item label="维保类型">{{ execForm.type }}</a-descriptions-item>
        </a-descriptions>
      </div>

      <a-divider>保养明细检查</a-divider>
      <div class="exec-items">
        <div v-for="(item, idx) in execForm.items" :key="idx" class="exec-item">
          <div class="item-header">
            <span class="item-index">{{ idx + 1 }}</span>
            <span class="item-name">{{ item.name }}</span>
            <a-tag size="small">{{ item.type }}</a-tag>
          </div>
          <div class="item-check">
            <a-radio-group v-model:value="item.result" size="small">
              <a-radio-button value="pass" style="color: #52c41a">合格</a-radio-button>
              <a-radio-button value="fail" style="color: #ff4d4f">不合格</a-radio-button>
            </a-radio-group>
            <a-input v-model:value="item.remark" placeholder="备注（可选）" size="small" style="width: 200px; margin-left: 12px" />
          </div>
        </div>
      </div>
    </a-modal>

    <!-- 新增备件模态框 -->
    <a-modal v-model:open="spareModalVisible" :title="editingSpare ? '编辑备件' : '新增备件'" @ok="handleSpareSubmit" width="500px">
      <a-form :model="spareForm" :label-col="{ span: 6 }">
        <a-form-item label="备件名称" required>
          <a-input v-model:value="spareForm.name" placeholder="请输入备件名称" />
        </a-form-item>
        <a-form-item label="型号规格" required>
          <a-input v-model:value="spareForm.spec" placeholder="请输入型号规格" />
        </a-form-item>
        <a-form-item label="库存数量" required>
          <a-input-number v-model:value="spareForm.stock" :min="0" style="width: 100%" />
        </a-form-item>
        <a-form-item label="最低库存" required>
          <a-input-number v-model:value="spareForm.minStock" :min="0" style="width: 100%" />
        </a-form-item>
        <a-form-item label="供应商">
          <a-input v-model:value="spareForm.supplier" placeholder="请输入供应商" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import TreeExpandArrow from "@/components/TreeExpandArrow.vue";

const activeTab = ref("plan");

// 模态框状态
const planModalVisible = ref(false);
const execModalVisible = ref(false);
const spareModalVisible = ref(false);
const editingSpare = ref(false);

// 保养明细接口
interface MaintenanceItem {
  name: string;
  type: string;
  result?: string;
  remark?: string;
}

// 新建计划表单
const planForm = ref({
  deviceName: undefined as string | undefined,
  type: undefined as string | undefined,
  planTime: "",
  assignee: undefined as string | undefined,
  items: [] as MaintenanceItem[],
});

// 执行表单
const execForm = ref({
  id: 0,
  deviceName: "",
  type: "",
  items: [] as MaintenanceItem[],
});

// 备件表单
const spareForm = ref({
  id: 0,
  name: "",
  spec: "",
  stock: 0,
  minStock: 0,
  supplier: "",
});

// 下拉选项
const deviceOptions = [
  { label: "机械臂-A1", value: "机械臂-A1" },
  { label: "机械臂-A2", value: "机械臂-A2" },
  { label: "传送带-B1", value: "传送带-B1" },
  { label: "传送带-B2", value: "传送带-B2" },
  { label: "AGV-01", value: "AGV-01" },
  { label: "AGV-02", value: "AGV-02" },
  { label: "提升机-D1", value: "提升机-D1" },
  { label: "环穿线-E1", value: "环穿线-E1" },
  { label: "扫码站-C1", value: "扫码站-C1" },
  { label: "喷涂机器人", value: "喷涂机器人" },
  { label: "子母车-F1", value: "子母车-F1" },
  { label: "冲压机", value: "冲压机" },
];

const typeOptions = [
  { label: "日常点检", value: "日常点检" },
  { label: "月度保养", value: "月度保养" },
  { label: "季度保养", value: "季度保养" },
  { label: "半年度保养", value: "半年度保养" },
  { label: "年度保养", value: "年度保养" },
];

const assigneeOptions = [
  { label: "张工", value: "张工" },
  { label: "李工", value: "李工" },
  { label: "王工", value: "王工" },
  { label: "赵工", value: "赵工" },
];

const planColumns = [
  { title: "设备名称", dataIndex: "deviceName", key: "deviceName", width: 140 },
  { title: "维保类型", dataIndex: "type", key: "type", width: 100 },
  { title: "保养明细", key: "items", width: 200 },
  { title: "计划时间", dataIndex: "planTime", key: "planTime", width: 110 },
  { title: "负责人", dataIndex: "assignee", key: "assignee", width: 80 },
  { title: "状态", key: "status", width: 80 },
  { title: "操作", key: "action", width: 80 },
];

const recordColumns = [
  { title: "设备名称", dataIndex: "deviceName", key: "deviceName", width: 140 },
  { title: "维保类型", dataIndex: "type", key: "type", width: 100 },
  { title: "执行时间", dataIndex: "execTime", key: "execTime", width: 110 },
  { title: "执行人", dataIndex: "executor", key: "executor", width: 80 },
  { title: "检查项数", dataIndex: "itemCount", key: "itemCount", width: 80 },
  { title: "结果", key: "result", width: 100 },
];

const spareColumns = [
  { title: "备件名称", dataIndex: "name", key: "name", width: 140 },
  { title: "型号规格", dataIndex: "spec", key: "spec", width: 120 },
  { title: "库存数量", dataIndex: "stock", key: "stock", width: 90 },
  { title: "最低库存", dataIndex: "minStock", key: "minStock", width: 90 },
  { title: "供应商", dataIndex: "supplier", key: "supplier", width: 120 },
  { title: "操作", key: "action", width: 80 },
];

const planList = ref([
  { id: 1, deviceName: "机械臂-A1", type: "月度保养", planTime: "2026-07-05", assignee: "张工", status: "pending", items: [
    { name: "检查润滑油位", type: "检查" }, { name: "清洁传感器", type: "清洁" }, { name: "校准零点", type: "校准" }, { name: "检查电缆", type: "检查" }
  ]},
  { id: 2, deviceName: "传送带-B1", type: "季度保养", planTime: "2026-06-20", assignee: "李工", status: "overdue", items: [
    { name: "更换皮带", type: "更换" }, { name: "润滑滚筒", type: "润滑" }, { name: "检查电机", type: "检查" }
  ]},
  { id: 3, deviceName: "AGV-01", type: "日常点检", planTime: "2026-07-02", assignee: "王工", status: "pending", items: [
    { name: "检查电量", type: "检查" }, { name: "清洁轮子", type: "清洁" }, { name: "检查传感器", type: "检查" }
  ]},
  { id: 4, deviceName: "提升机-D1", type: "月度保养", planTime: "2026-07-10", assignee: "赵工", status: "pending", items: [
    { name: "润滑导轨", type: "润滑" }, { name: "检查钢丝绳", type: "检查" }, { name: "校准限位", type: "校准" }, { name: "清洁控制柜", type: "清洁" }
  ]},
  { id: 5, deviceName: "环穿线-E1", type: "季度保养", planTime: "2026-07-15", assignee: "张工", status: "pending", items: [
    { name: "更换链条", type: "更换" }, { name: "润滑轴承", type: "润滑" }
  ]},
  { id: 6, deviceName: "扫码站-C1", type: "半年度保养", planTime: "2026-06-01", assignee: "李工", status: "completed", items: [
    { name: "更换镜头", type: "更换" }, { name: "清洁镜片", type: "清洁" }, { name: "校准焦距", type: "校准" }
  ]},
  { id: 7, deviceName: "喷涂机器人", type: "月度保养", planTime: "2026-06-25", assignee: "王工", status: "completed", items: [
    { name: "清洗喷头", type: "清洁" }, { name: "检查管路", type: "检查" }, { name: "更换密封圈", type: "更换" }
  ]},
  { id: 8, deviceName: "子母车-F1", type: "月度保养", planTime: "2026-06-18", assignee: "赵工", status: "overdue", items: [
    { name: "检查电池", type: "检查" }, { name: "清洁轨道", type: "清洁" }
  ]},
  { id: 9, deviceName: "AGV-02", type: "日常点检", planTime: "2026-07-03", assignee: "张工", status: "pending", items: [
    { name: "检查电量", type: "检查" }, { name: "检查导航", type: "检查" }
  ]},
  { id: 10, deviceName: "冲压机", type: "年度保养", planTime: "2026-08-01", assignee: "李工", status: "pending", items: [
    { name: "全面检修", type: "检查" }, { name: "更换模具", type: "更换" }, { name: "润滑导柱", type: "润滑" }, { name: "校准压力", type: "校准" }, { name: "清洁液压站", type: "清洁" }
  ]},
  { id: 11, deviceName: "机械臂-A2", type: "月度保养", planTime: "2026-07-06", assignee: "王工", status: "pending", items: [
    { name: "更换减速机油", type: "更换" }, { name: "检查电缆", type: "检查" }
  ]},
  { id: 12, deviceName: "传送带-B2", type: "季度保养", planTime: "2026-06-15", assignee: "赵工", status: "completed", items: [
    { name: "更换轴承", type: "更换" }, { name: "润滑电机", type: "润滑" }
  ]},
]);

const recordList = ref([
  { id: 1, deviceName: "AGV-01", type: "日常点检", execTime: "2026-07-01", executor: "王工", itemCount: 3, result: "pass", items: [
    { name: "检查电量", type: "检查", result: "pass", remark: "" },
    { name: "清洁轮子", type: "清洁", result: "pass", remark: "" },
    { name: "检查传感器", type: "检查", result: "pass", remark: "" },
  ]},
  { id: 2, deviceName: "提升机-D1", type: "月度保养", execTime: "2026-06-15", executor: "赵工", itemCount: 4, result: "pass", items: [
    { name: "润滑导轨", type: "润滑", result: "pass", remark: "已更换润滑油" },
    { name: "检查钢丝绳", type: "检查", result: "pass", remark: "" },
    { name: "校准限位", type: "校准", result: "pass", remark: "" },
    { name: "清洁控制柜", type: "清洁", result: "pass", remark: "" },
  ]},
  { id: 3, deviceName: "机械臂-A1", type: "月度保养", execTime: "2026-06-10", executor: "张工", itemCount: 4, result: "pass", items: [
    { name: "检查润滑油位", type: "检查", result: "pass", remark: "" },
    { name: "清洁传感器", type: "清洁", result: "pass", remark: "" },
    { name: "校准零点", type: "校准", result: "pass", remark: "已校准" },
    { name: "检查电缆", type: "检查", result: "pass", remark: "" },
  ]},
  { id: 4, deviceName: "传送带-B1", type: "季度保养", execTime: "2026-05-20", executor: "李工", itemCount: 3, result: "pass", items: [
    { name: "更换皮带", type: "更换", result: "pass", remark: "新皮带已安装" },
    { name: "润滑滚筒", type: "润滑", result: "pass", remark: "" },
    { name: "检查电机", type: "检查", result: "pass", remark: "" },
  ]},
  { id: 5, deviceName: "喷涂机器人", type: "月度保养", execTime: "2026-06-20", executor: "王工", itemCount: 3, result: "pass", items: [
    { name: "清洗喷头", type: "清洁", result: "pass", remark: "已清洗" },
    { name: "检查管路", type: "检查", result: "pass", remark: "" },
    { name: "更换密封圈", type: "更换", result: "pass", remark: "已更换" },
  ]},
  { id: 6, deviceName: "AGV-02", type: "日常点检", execTime: "2026-06-28", executor: "张工", itemCount: 2, result: "fail", items: [
    { name: "检查电量", type: "检查", result: "pass", remark: "" },
    { name: "检查导航", type: "检查", result: "fail", remark: "导航信号弱" },
  ]},
  { id: 7, deviceName: "扫码站-C1", type: "半年度保养", execTime: "2026-06-01", executor: "李工", itemCount: 3, result: "pass", items: [
    { name: "更换镜头", type: "更换", result: "pass", remark: "新镜头已安装" },
    { name: "清洁镜片", type: "清洁", result: "pass", remark: "" },
    { name: "校准焦距", type: "校准", result: "pass", remark: "已校准" },
  ]},
]);

const spareList = ref([
  { id: 1, name: "伺服电机", spec: "1.5kW", stock: 5, minStock: 3, supplier: "西门子" },
  { id: 2, name: "传送带皮带", spec: "500mm宽", stock: 2, minStock: 5, supplier: "本地供应商" },
  { id: 3, name: "光电传感器", spec: "E3Z-D62", stock: 12, minStock: 10, supplier: "欧姆龙" },
  { id: 4, name: "减速机", spec: "RV-40E", stock: 3, minStock: 2, supplier: "住友" },
  { id: 5, name: "气缸", spec: "SC-32x50", stock: 8, minStock: 5, supplier: "SMC" },
  { id: 6, name: "电磁阀", spec: "SY5120", stock: 15, minStock: 10, supplier: "SMC" },
  { id: 7, name: "PLC电源模块", spec: "PS-307", stock: 1, minStock: 2, supplier: "西门子" },
  { id: 8, name: "触摸屏", spec: "KTP700", stock: 2, minStock: 1, supplier: "西门子" },
  { id: 9, name: "变频器", spec: "V20 2.2kW", stock: 4, minStock: 3, supplier: "西门子" },
  { id: 10, name: "锂电池", spec: "AGV专用", stock: 6, minStock: 4, supplier: "宁德时代" },
  { id: 11, name: "安全光幕", spec: "SL-G4S", stock: 3, minStock: 2, supplier: "基恩士" },
  { id: 12, name: "编码器", spec: "增量式 1024", stock: 7, minStock: 5, supplier: "海德汉" },
]);

function addItem() {
  planForm.value.items.push({ name: "", type: "检查" });
}

function removeItem(idx: number) {
  planForm.value.items.splice(idx, 1);
}

function handleAdd() {
  planForm.value = { deviceName: undefined, type: undefined, planTime: "", assignee: undefined, items: [{ name: "", type: "检查" }] };
  planModalVisible.value = true;
}

function handlePlanSubmit() {
  if (!planForm.value.deviceName || !planForm.value.type || !planForm.value.planTime || !planForm.value.assignee) {
    message.warning("请填写完整的计划信息");
    return;
  }
  if (planForm.value.items.length === 0 || !planForm.value.items.some(i => i.name)) {
    message.warning("请至少添加一个保养项目");
    return;
  }
  const newId = Math.max(...planList.value.map(p => p.id)) + 1;
  planList.value.unshift({
    id: newId,
    deviceName: planForm.value.deviceName,
    type: planForm.value.type,
    planTime: planForm.value.planTime,
    assignee: planForm.value.assignee,
    status: "pending",
    items: planForm.value.items.filter(i => i.name),
  });
  message.success("维保计划创建成功");
  planModalVisible.value = false;
}

function handleExecute(record: any) {
  execForm.value = {
    id: record.id,
    deviceName: record.deviceName,
    type: record.type,
    items: record.items.map((item: any) => ({ ...item, result: "pass", remark: "" })),
  };
  execModalVisible.value = true;
}

function handleExecSubmit() {
  const plan = planList.value.find(p => p.id === execForm.value.id);
  if (plan) {
    plan.status = "completed";
  }
  const hasFail = execForm.value.items.some(i => i.result === "fail");
  const hasPass = execForm.value.items.some(i => i.result === "pass");
  let result = "pass";
  if (hasFail && hasPass) result = "partial";
  else if (hasFail) result = "fail";

  const newId = Math.max(...recordList.value.map(r => r.id)) + 1;
  recordList.value.unshift({
    id: newId,
    deviceName: execForm.value.deviceName,
    type: execForm.value.type,
    execTime: new Date().toISOString().slice(0, 10),
    executor: "当前用户",
    itemCount: execForm.value.items.length,
    result,
    items: [...execForm.value.items],
  });
  message.success("维保执行完成");
  execModalVisible.value = false;
}

function handleAddSpare() {
  editingSpare.value = false;
  spareForm.value = { id: 0, name: "", spec: "", stock: 0, minStock: 0, supplier: "" };
  spareModalVisible.value = true;
}

function handleEditSpare(record: any) {
  editingSpare.value = true;
  spareForm.value = { ...record };
  spareModalVisible.value = true;
}

function handleSpareSubmit() {
  if (!spareForm.value.name || !spareForm.value.spec) {
    message.warning("请填写备件名称和型号规格");
    return;
  }
  if (editingSpare.value) {
    const idx = spareList.value.findIndex(s => s.id === spareForm.value.id);
    if (idx >= 0) spareList.value[idx] = { ...spareForm.value };
    message.success("备件更新成功");
  } else {
    const newId = Math.max(...spareList.value.map(s => s.id)) + 1;
    spareList.value.push({ ...spareForm.value, id: newId });
    message.success("备件添加成功");
  }
  spareModalVisible.value = false;
}
</script>

<style scoped lang="scss">
.card-header {
  margin-bottom: 16px;
}

.text-danger {
  color: #ff4d4f;
  font-weight: 600;
}

.items-list {
  .item-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
  }
}

.record-items {
  padding: 8px 0;

  .record-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 4px 0;
    font-size: 13px;

    .item-name { min-width: 120px; }
    .item-remark { color: #8c8c8c; }
  }
}

.exec-info {
  margin-bottom: 16px;
}

.exec-items {
  .exec-item {
    padding: 12px;
    background: #fafafa;
    border-radius: 6px;
    margin-bottom: 8px;

    .item-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;

      .item-index {
        width: 24px;
        height: 24px;
        background: #1890ff;
        color: #fff;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: 600;
      }

      .item-name {
        font-weight: 500;
      }
    }

    .item-check {
      display: flex;
      align-items: center;
    }
  }
}
</style>
