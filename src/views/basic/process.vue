<template>
  <div class="process-manage page-container">
    <a-card>
      <div class="card-header">
        <a-space>
          <a-input v-model:value="searchText" placeholder="搜索工艺编码/名称" allow-clear style="width: 240px" />
          <a-select v-model:value="filterType" placeholder="工艺类型" allow-clear style="width: 140px">
            <a-select-option value="装配">装配</a-select-option>
            <a-select-option value="焊接">焊接</a-select-option>
            <a-select-option value="喷涂">喷涂</a-select-option>
            <a-select-option value="测试">测试</a-select-option>
            <a-select-option value="包装">包装</a-select-option>
          </a-select>
        </a-space>
        <a-button type="primary" @click="handleAdd">
          <template #icon><PlusOutlined /></template>
          新增工艺
        </a-button>
      </div>
      <a-table :columns="columns" :data-source="filtered" row-key="id" bordered>
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <a-tag :color="record.status === 1 ? 'success' : 'default'">
              {{ record.status === 1 ? '启用' : '停用' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="handleEdit(record)">编辑</a-button>
              <a-button type="link" size="small" danger @click="handleDelete(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { PlusOutlined } from "@ant-design/icons-vue";
import { message, Modal } from "ant-design-vue";

const searchText = ref("");
const filterType = ref<string | undefined>(undefined);

const columns = [
  { title: "工艺编码", dataIndex: "code", key: "code", width: 120 },
  { title: "工艺名称", dataIndex: "name", key: "name", width: 160 },
  { title: "工艺类型", dataIndex: "type", key: "type", width: 80 },
  { title: "标准工时(秒)", dataIndex: "stdTime", key: "stdTime", width: 110 },
  { title: "工位设备", dataIndex: "equipment", key: "equipment", width: 160 },
  { title: "质量要求", dataIndex: "qualityReq", key: "qualityReq", width: 200 },
  { title: "状态", key: "status", width: 80 },
  { title: "操作", key: "action", width: 120 },
];

const list = ref([
  { id: 1, code: "PRC-001", name: "外壳组装", type: "装配", stdTime: 35, equipment: "机械臂-A1", qualityReq: "螺丝扭矩12±1 N·m", status: 1 },
  { id: 2, code: "PRC-002", name: "压缩机安装", type: "装配", stdTime: 45, equipment: "机械臂-A2", qualityReq: "密封性合格", status: 1 },
  { id: 3, code: "PRC-003", name: "电路板焊接", type: "焊接", stdTime: 50, equipment: "焊接机器人-R01", qualityReq: "焊点虚焊率<0.1%", status: 1 },
  { id: 4, code: "PRC-004", name: "管路焊接", type: "焊接", stdTime: 40, equipment: "焊接机器人-R02", qualityReq: "无泄漏", status: 1 },
  { id: 5, code: "PRC-005", name: "制冷剂充注", type: "装配", stdTime: 25, equipment: "充注设备", qualityReq: "充注量误差±2g", status: 1 },
  { id: 6, code: "PRC-006", name: "整机测试", type: "测试", stdTime: 60, equipment: "测试台", qualityReq: "制冷量达标", status: 1 },
  { id: 7, code: "PRC-007", name: "外观喷涂", type: "喷涂", stdTime: 42, equipment: "喷涂机器人", qualityReq: "漆膜厚度60-80μm", status: 1 },
  { id: 8, code: "PRC-008", name: "电气检测", type: "测试", stdTime: 30, equipment: "电气测试台", qualityReq: "绝缘电阻>1MΩ", status: 1 },
  { id: 9, code: "PRC-009", name: "成品包装", type: "包装", stdTime: 28, equipment: "封箱机", qualityReq: "包装完整", status: 1 },
  { id: 10, code: "PRC-010", name: "标签粘贴", type: "装配", stdTime: 8, equipment: "扫码站-C1", qualityReq: "条码可识别", status: 1 },
  { id: 11, code: "PRC-011", name: "螺丝拧紧", type: "装配", stdTime: 15, equipment: "拧紧枪", qualityReq: "扭矩偏差<5%", status: 1 },
  { id: 12, code: "PRC-012", name: "功能测试", type: "测试", stdTime: 90, equipment: "综合测试台", qualityReq: "全部功能正常", status: 1 },
]);

const filtered = computed(() => {
  return list.value.filter((item) => {
    const matchSearch = !searchText.value || item.code.includes(searchText.value) || item.name.includes(searchText.value);
    const matchType = !filterType.value || item.type === filterType.value;
    return matchSearch && matchType;
  });
});

function handleAdd() { message.info("新增工艺"); }
function handleEdit(record: any) { message.info(`编辑工艺 ${record.name}`); }
function handleDelete(record: any) {
  Modal.confirm({
    title: "确认删除",
    content: `确定要删除工艺 ${record.name} 吗？`,
    onOk: () => message.success("删除成功"),
  });
}
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
