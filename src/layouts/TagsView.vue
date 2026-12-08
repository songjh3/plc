<template>
  <div class="tags-view">
    <div class="tags-scroll">
      <div
        v-for="tab in tags.tabs"
        :key="tab.path"
        class="tag"
        :class="{ active: tags.activeTab === tab.path }"
        @click="go(tab.path)"
        @contextmenu.prevent="onContext(tab.path, $event)"
      >
        <span class="tag-dot"></span>
        <span class="tag-title">{{ tab.title }}</span>
        <span
          v-if="tab.path !== '/dashboard'"
          class="tag-close"
          @click.stop="closeAndGo(tab.path)"
        >
          <CloseOutlined />
        </span>
      </div>
    </div>
    <div class="tags-actions">
      <a-dropdown trigger="click">
        <span class="action-btn"><EllipsisOutlined /></span>
        <template #overlay>
          <a-menu @click="({ key }) => onCommand(String(key))">
            <a-menu-item key="others">关闭其他</a-menu-item>
            <a-menu-item key="all">关闭全部</a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>

    <!-- 标签右键菜单 -->
    <div
      v-if="menu.visible"
      class="tag-menu"
      :style="{ left: menu.x + 'px', top: menu.y + 'px' }"
      @click.stop
    >
      <div
        v-for="item in menuItems"
        :key="item.cmd"
        class="tag-menu-item"
        :class="{ disabled: item.disabled }"
        @click="runMenu(item)"
      >
        {{ item.label }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive } from "vue";
import { useRouter } from "vue-router";
import { CloseOutlined, EllipsisOutlined } from "@ant-design/icons-vue";
import { useTagsStore } from "@/store/modules/tags";

const router = useRouter();
const tags = useTagsStore();

const go = (path: string) => router.push(path);

function closeAndGo(path: string) {
  tags.closeTab(path);
  if (routePath() !== tags.activeTab) router.push(tags.activeTab);
}
function routePath() {
  return router.currentRoute.value.path;
}

const menu = reactive({ visible: false, x: 0, y: 0, path: "" });

const menuItems = computed(() => {
  const idx = tags.tabs.findIndex((t) => t.path === menu.path);
  return [
    { cmd: "current", label: "关闭当前", disabled: menu.path === "/dashboard" },
    { cmd: "others", label: "关闭其他", disabled: tags.tabs.length <= 2 },
    {
      cmd: "left",
      label: "关闭左侧",
      disabled: menu.path === "/dashboard" || idx <= 1,
    },
    { cmd: "right", label: "关闭右侧", disabled: idx >= tags.tabs.length - 1 },
    { cmd: "all", label: "关闭全部", disabled: tags.tabs.length <= 1 },
  ];
});

function onContext(path: string, e: MouseEvent) {
  menu.path = path;
  menu.x = Math.min(e.clientX, window.innerWidth - 150);
  menu.y = Math.min(e.clientY, window.innerHeight - 200);
  menu.visible = true;
}

function closeMenu() {
  menu.visible = false;
}

function runMenu(item: { cmd: string; disabled: boolean }) {
  if (item.disabled) return;
  closeMenu();
  switch (item.cmd) {
    case "current":
      tags.closeTab(menu.path);
      router.push(tags.activeTab);
      break;
    case "others":
      tags.closeOthers(menu.path);
      router.push(tags.activeTab);
      break;
    case "left":
      tags.closeLeft(menu.path);
      router.push(tags.activeTab);
      break;
    case "right":
      tags.closeRight(menu.path);
      router.push(tags.activeTab);
      break;
    case "all":
      tags.closeAll();
      router.push("/dashboard");
      break;
  }
}

function onCommand(cmd: string) {
  if (cmd === "others") {
    tags.closeOthers(tags.activeTab);
    router.push(tags.activeTab);
  } else {
    tags.closeAll();
    router.push("/dashboard");
  }
}

onMounted(() => document.addEventListener("click", closeMenu));
onUnmounted(() => document.removeEventListener("click", closeMenu));
</script>

<style scoped lang="scss">
.tags-view {
  height: 38px;
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
}

.tags-scroll {
  display: flex;
  gap: 5px;
  overflow-x: auto;
  flex: 1;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 26px;
  padding: 0 9px;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  font-size: 12px;
  color: rgba(0, 0, 0, 0.65);
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
  user-select: none;

  &:hover {
    border-color: #69b1ff;
    color: var(--primary-color);
  }

  &.active {
    background: var(--primary-color);
    border-color: var(--primary-color);
    color: #fff;

    .tag-dot {
      background: rgba(255, 255, 255, 0.85);
    }

    .tag-close {
      color: rgba(255, 255, 255, 0.85);

      &:hover {
        color: #fff;
      }
    }
  }
}

.tag-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #d9d9d9;
}

.tag-close {
  display: inline-flex;
  align-items: center;
  font-size: 9px;
  opacity: 0.75;
  margin-left: 2px;
  border-radius: 50%;
  width: 14px;
  height: 14px;
  justify-content: center;

  &:hover {
    opacity: 1;
    background: rgba(0, 0, 0, 0.06);
  }
}

.tags-actions {
  flex: none;
}

.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 26px;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  color: rgba(0, 0, 0, 0.55);
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    color: var(--primary-color);
    border-color: #69b1ff;
  }
}

.tag-menu {
  position: fixed;
  z-index: 3000;
  min-width: 128px;
  padding: 4px;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 6px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  font-size: 12px;
}

.tag-menu-item {
  padding: 7px 12px;
  border-radius: 4px;
  color: rgba(0, 0, 0, 0.75);
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;

  &:hover {
    background: #e6f4ff;
    color: var(--primary-color);
  }

  &.disabled {
    color: #bfbfbf;
    cursor: not-allowed;

    &:hover {
      background: transparent;
      color: #bfbfbf;
    }
  }
}
</style>
