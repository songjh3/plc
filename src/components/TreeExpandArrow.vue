<template>
  <span
    v-if="always || record?.children?.length"
    class="tree-expand-arrow"
    :class="{ 'tree-expand-arrow--open': expanded }"
    role="button"
    :aria-expanded="expanded"
    @click="handleClick"
  >
    <RightOutlined />
  </span>
</template>

<script setup lang="ts">
import { RightOutlined } from "@ant-design/icons-vue";

const props = withDefaults(
  defineProps<{
    expanded: boolean;
    record: any;
    onExpand: (record: any, event: MouseEvent) => void;
    /** 无 children 的展开行场景（expandedRowRender）也需要显示箭头 */
    always?: boolean;
  }>(),
  { always: false }
);

function handleClick(e: MouseEvent) {
  props.onExpand(props.record, e);
  e.stopPropagation();
}
</script>

<style scoped lang="scss">
.tree-expand-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  margin-right: 4px;
  color: rgba(0, 0, 0, 0.45);
  font-size: 12px;
  cursor: pointer;
  transition: transform 0.2s ease, color 0.2s ease;

  &:hover {
    color: #1677ff;
  }

  &--open {
    transform: rotate(90deg);
  }
}
</style>
