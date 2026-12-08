import { defineStore } from "pinia";
import { ref } from "vue";

export interface TabItem {
  path: string;
  title: string;
}

const HOME_TAB: TabItem = { path: "/dashboard", title: "首页" };

export const useTagsStore = defineStore("tags", () => {
  const tabs = ref<TabItem[]>([{ ...HOME_TAB }]);
  const activeTab = ref(HOME_TAB.path);

  const addTab = (path: string, title: string) => {
    if (path === "/login" || path === "/bigscreen") return;
    if (!tabs.value.some((t) => t.path === path)) {
      tabs.value.push({ path, title });
    }
    activeTab.value = path;
  };

  const closeTab = (path: string) => {
    const idx = tabs.value.findIndex((t) => t.path === path);
    if (idx < 0 || path === HOME_TAB.path) return;
    tabs.value.splice(idx, 1);
    if (activeTab.value === path) {
      const next = tabs.value[Math.min(idx, tabs.value.length - 1)];
      activeTab.value = next?.path || HOME_TAB.path;
    }
  };

  /** 关闭其他：保留首页（不可关闭）与指定标签 */
  const closeOthers = (path: string) => {
    tabs.value = tabs.value.filter(
      (t) => t.path === path || t.path === HOME_TAB.path
    );
    if (!tabs.value.some((t) => t.path === activeTab.value)) {
      activeTab.value = path;
    }
  };

  /** 关闭左侧：保留首页与指定标签及其右侧 */
  const closeLeft = (path: string) => {
    const idx = tabs.value.findIndex((t) => t.path === path);
    if (idx < 0) return;
    tabs.value = tabs.value.filter(
      (t, i) => t.path === HOME_TAB.path || i >= idx
    );
    if (!tabs.value.some((t) => t.path === activeTab.value)) {
      activeTab.value = path;
    }
  };

  /** 关闭右侧：保留首页与指定标签及其左侧 */
  const closeRight = (path: string) => {
    const idx = tabs.value.findIndex((t) => t.path === path);
    if (idx < 0) return;
    tabs.value = tabs.value.filter(
      (t, i) => t.path === HOME_TAB.path || i <= idx
    );
    if (!tabs.value.some((t) => t.path === activeTab.value)) {
      activeTab.value = path;
    }
  };

  const closeAll = () => {
    tabs.value = [{ ...HOME_TAB }];
    activeTab.value = HOME_TAB.path;
  };

  return {
    tabs,
    activeTab,
    addTab,
    closeTab,
    closeOthers,
    closeLeft,
    closeRight,
    closeAll,
  };
});
