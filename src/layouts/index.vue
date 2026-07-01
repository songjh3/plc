<template>
  <a-layout class="layout-container">
    <a-layout-sider
      v-model:collapsed="isCollapse"
      :trigger="null"
      collapsible
      theme="dark"
      :width="210"
    >
      <div class="logo">
       <span  class="logo-title">PLC控制系统</span>
      </div>
      <a-menu
        :selectedKeys="selectedKeys"
        :openKeys="openKeys"
        theme="dark"
        mode="inline"
        @update:openKeys="onOpenChange"
        @click="handleMenuClick"
      >
        <template v-for="route in menuRoutes" :key="route.path">
          <a-sub-menu v-if="route.children && route.children.length > 1" :key="route.path">
            <template #title>
              <component :is="getIcon(route.meta?.icon)" v-if="route.meta?.icon" />
              <span>{{ route.meta?.title }}</span>
            </template>
            <a-menu-item
              v-for="child in route.children"
              :key="route.path === '/' ? `/${child.path}` : `${route.path}/${child.path}`"
            >
              {{ child.meta?.title }}
            </a-menu-item>
          </a-sub-menu>
          <a-menu-item
            v-else
            :key="route.children?.[0] ? (route.path === '/' ? `/${route.children[0].path}` : `${route.path}/${route.children[0].path}`) : route.path"
          >
            <component :is="getIcon(route.meta?.icon)" v-if="route.meta?.icon" />
            <span>{{ route.meta?.title || route.children?.[0]?.meta?.title }}</span>
          </a-menu-item>
        </template>
      </a-menu>
    </a-layout-sider>

    <a-layout>
      <a-layout-header class="header">
        <div class="header-left">
          <span class="collapse-btn" @click="isCollapse = !isCollapse">
            {{ isCollapse ? "展开" : "收起" }}
          </span>
          <a-breadcrumb>
            <a-breadcrumb-item>
              <router-link to="/">首页</router-link>
            </a-breadcrumb-item>
            <a-breadcrumb-item v-if="currentRoute.meta?.title">
              {{ currentRoute.meta.title }}
            </a-breadcrumb-item>
          </a-breadcrumb>
        </div>
        <div class="header-right">
          <div class="ws-status">
            <span
              class="status-dot"
              :class="wsConnected ? 'connected' : 'disconnected'"
            />
            <span>{{ wsConnected ? "已连接" : "未连接" }}</span>
          </div>
          <a-dropdown>
            <span class="user-info">管理员</span>
            <template #overlay>
              <a-menu>
                <a-menu-item key="bigscreen" @click="$router.push('/bigscreen')">
                  数据大屏
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout" @click="handleLogout">退出登录</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>

      <a-layout-content class="main-content">
        <router-view />
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useDeviceStore } from "@/store/modules/device";
import {
  HomeOutlined,
  FundOutlined,
  ClusterOutlined,
  CarOutlined,
  AppstoreOutlined,
  TableOutlined,
  DatabaseOutlined,
  WarningOutlined,
  SettingOutlined,
  TeamOutlined,
} from "@ant-design/icons-vue";

const route = useRoute();
const router = useRouter();
const deviceStore = useDeviceStore();

// 图标映射
const iconMap: Record<string, any> = {
  HomeOutlined,
  FundOutlined,
  ClusterOutlined,
  CarOutlined,
  AppstoreOutlined,
  TableOutlined,
  DatabaseOutlined,
  WarningOutlined,
  SettingOutlined,
  TeamOutlined,
};

function getIcon(iconName: string | undefined) {
  return iconName ? iconMap[iconName] : null;
}

const isCollapse = ref(false);
const currentRoute = computed(() => route);
const wsConnected = computed(() => deviceStore.wsConnected);

const selectedKeys = computed(() => [route.path]);

const openKeys = ref<string[]>([]);

watch(
  () => route.path,
  (path) => {
    const segments = path.split('/').filter(Boolean);
    if (segments.length === 0) return;
    const parentPath = '/' + segments[0];
    const parent = router.options.routes.find(
      (r) => r.path === parentPath && !r.meta?.hidden && r.children && r.children.length > 1
    );
    if (parent) {
      openKeys.value = [parent.path];
    }
  },
  { immediate: true }
);

const menuRoutes = computed(() => {
  return router.options.routes.filter(
    (r: any) => !r.meta?.hidden && r.path !== "/login" && r.path !== "/bigscreen"
  );
});

function handleMenuClick({ key }: { key: string }) {
  router.push(key);
}

function onOpenChange(keys: string[]) {
  openKeys.value = keys;
}

function handleLogout() {
  localStorage.removeItem("isLoggedIn");
  router.push("/login");
}

onMounted(() => {
  deviceStore.initDevices();
  deviceStore.startSimulation();
});

onUnmounted(() => {
  deviceStore.stopSimulation();
});
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
}

.logo {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  padding: 0 20px;
  height: 50px;
  line-height: 50px;

  .header-left {
    display: flex;
    align-items: center;
    gap: 16px;

    .collapse-btn {
      font-size: 18px;
      cursor: pointer;
      &:hover {
        color: var(--primary-color);
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 20px;

    .ws-status {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;

      .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;

        &.connected {
          background: var(--success-color);
          box-shadow: 0 0 6px var(--success-color);
        }
        &.disconnected {
          background: var(--danger-color);
        }
      }
    }

    .user-info {
      display: flex;
      align-items: center;
      cursor: pointer;
    }
  }
}

.main-content {
  background: var(--bg-color);
  overflow: auto;
}

// 子菜单展开/折叠动画优化
:deep(.ant-menu-submenu-title) {
  transition: color 0.25s ease, background-color 0.25s ease;

  .ant-menu-submenu-arrow {
    transition: transform 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
  }
}

:deep(.ant-menu-submenu-open > .ant-menu-submenu-title .ant-menu-submenu-arrow) {
  transform: rotate(90deg);
}

:deep(.ant-menu-sub) {
  transition: max-height 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94),
              opacity 0.25s ease,
              padding 0.25s ease;
  overflow: hidden;
}

:deep(.ant-menu-item) {
  transition: color 0.2s ease, background-color 0.2s ease, padding-left 0.3s ease;
}

:deep(.ant-menu-item-selected) {
  transition: color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;
}
</style>
