<template>
  <div class="role-manage page-container">
    <a-card>
      <div class="toolbar">
        <a-button type="primary" @click="openCreate">
          <template #icon><PlusOutlined /></template>新增角色
        </a-button>
      </div>

      <a-alert
        type="info"
        show-icon
        class="notice-bar"
        message="选中左侧角色，在右侧勾选目录 / 菜单 / 按钮权限并保存。目录与父菜单会随子级自动授权。"
      />

      <div class="role-layout">
        <!-- 左侧：角色列表 -->
        <div class="panel role-list">
          <div class="panel-head">
            <strong>角色列表</strong>
            <small>共 {{ roles.length }} 个</small>
          </div>
          <div class="role-items">
            <div
              v-for="r in roles"
              :key="r.id"
              class="role-item"
              :class="{ active: current?.id === r.id }"
              @click="select(r)"
            >
              <div class="role-item-top">
                <span class="role-icon"><UserOutlined /></span>
                <strong>{{ r.name }}</strong>
                <a-tag :color="r.status === '1' ? 'success' : 'default'" class="state">
                  {{ r.status === "1" ? "启用" : "停用" }}
                </a-tag>
              </div>
              <div class="role-item-meta">
                <code>{{ r.code }}</code>
                <span>{{ permSummary(r) }}</span>
              </div>
              <p>{{ r.remark }}</p>
            </div>
          </div>
        </div>

        <!-- 右侧：权限配置 -->
        <div class="panel perm-panel">
          <div class="panel-head">
            <div>
              <strong>{{ current ? `「${current.name}」权限配置` : "权限配置" }}</strong>
              <small>勾选目录 / 菜单 / 按钮；保存后该角色用户重新登录生效</small>
            </div>
            <a-space v-if="current">
              <a-button size="small" @click="checkAll">全选</a-button>
              <a-button size="small" @click="clearAll">清空</a-button>
              <a-button size="small" type="primary" :loading="saving" @click="savePerm">
                保存权限
              </a-button>
            </a-space>
          </div>
          <div class="tree-wrap">
            <a-tree
              v-if="current"
              ref="treeRef"
              v-model:checkedKeys="checkedKeys"
              :tree-data="menuTreeData"
              checkable
              check-strictly
              default-expand-all
              :field-names="{ children: 'children', title: 'title', key: 'key' }"
            >
              <template #title="{ data }">
                <span class="tree-node">
                  <span>{{ data.title }}</span>
                  <code v-if="data.path">{{ data.path }}</code>
                  <code v-else-if="data.type === 'F'" class="perm-code">{{ data.permission }}</code>
                  <a-tag v-if="data.type === 'M'" color="blue">目录</a-tag>
                  <a-tag v-else-if="data.type === 'F'" color="orange">按钮</a-tag>
                </span>
              </template>
            </a-tree>
            <a-empty v-else description="请选择角色：从左侧列表选择一个角色以配置权限" />
          </div>
        </div>
      </div>
    </a-card>

    <a-modal
      v-model:open="dialog"
      :title="editing ? '编辑角色' : '新增角色'"
      :width="480"
      @ok="saveRole"
    >
      <a-form :model="form" :label-col="{ span: 5 }">
        <a-form-item label="角色名称" required>
          <a-input v-model:value="form.name" placeholder="请输入角色名称" />
        </a-form-item>
        <a-form-item v-if="editing" label="角色编码">
          <a-input :value="form.code" disabled />
        </a-form-item>
        <a-form-item label="备注">
          <a-textarea v-model:value="form.remark" :rows="2" placeholder="请输入备注" />
        </a-form-item>
        <a-form-item label="状态">
          <a-radio-group v-model:value="form.status">
            <a-radio value="1">启用</a-radio>
            <a-radio value="0">停用</a-radio>
          </a-radio-group>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { PlusOutlined, UserOutlined } from "@ant-design/icons-vue";
import { message } from "ant-design-vue";
import { sysMenus, sysRoles, buildTree, type SysRole } from "@/data/system";

const roles = sysRoles;
const current = ref<SysRole | null>(null);
const treeRef = ref();
const saving = ref(false);
const dialog = ref(false);
const editing = ref(false);
const checkedKeys = ref<number[]>([]);

const form = reactive({
  id: 0,
  name: "",
  code: "",
  remark: "",
  status: "1" as "1" | "0",
});

/** 权限点统计：菜单/目录 vs 按钮 */
function permSummary(r: SysRole) {
  const buttons = r.menuIds.filter((id) =>
    sysMenus.some((m) => m.id === id && m.type === "F")
  ).length;
  return `${r.menuIds.length - buttons} 菜单 · ${buttons} 按钮`;
}

const menuTreeData = computed(() => {
  const map = new Map<number, any>();
  sysMenus.forEach((m) =>
    map.set(m.id, {
      key: m.id,
      title: m.name,
      path: m.path,
      type: m.type,
      permission: m.permission,
      children: [] as any[],
    })
  );
  const roots: any[] = [];
  map.forEach((node) => {
    const parent = map.get(sysMenus.find((m) => m.id === node.key)?.parentId ?? 0);
    if (parent) parent.children.push(node);
    else roots.push(node);
  });
  const sort = (list: any[]) => {
    list.sort(
      (a, b) =>
        (sysMenus.find((m) => m.id === a.key)?.order ?? 0) -
        (sysMenus.find((m) => m.id === b.key)?.order ?? 0)
    );
    list.forEach((n) => n.children && sort(n.children));
  };
  sort(roots);
  return roots;
});

function select(r: SysRole) {
  current.value = r;
  checkedKeys.value = [...r.menuIds];
}

// 默认选中第一个角色
if (roles.length) select(roles[0]);

function checkAll() {
  checkedKeys.value = sysMenus.map((m) => m.id);
}

function clearAll() {
  checkedKeys.value = [];
}

function savePerm() {
  if (!current.value) return;
  saving.value = true;
  try {
    // 勾选的节点 + 祖先链路（保证父级菜单可达）
    const parentMap = new Map<number, number>();
    sysMenus.forEach((m) => parentMap.set(m.id, m.parentId));
    const ids = new Set<number>(checkedKeys.value.map(Number));
    checkedKeys.value.forEach((id) => {
      let pid = parentMap.get(Number(id));
      const guard = new Set<number>();
      while (pid && !guard.has(pid)) {
        guard.add(pid);
        ids.add(pid);
        pid = parentMap.get(pid);
      }
    });
    current.value.menuIds = [...ids];
    message.success("权限已保存，该角色用户重新登录后生效");
  } finally {
    saving.value = false;
  }
}

function openCreate() {
  editing.value = false;
  Object.assign(form, { id: 0, name: "", code: "", remark: "", status: "1" });
  dialog.value = true;
}

function saveRole() {
  if (!form.name) {
    message.warning("请输入角色名称");
    return;
  }
  if (editing.value) {
    const target = roles.find((r) => r.id === form.id);
    if (target) Object.assign(target, { name: form.name, remark: form.remark, status: form.status });
    message.success("保存成功");
  } else {
    const nextId = Math.max(0, ...roles.map((r) => r.id)) + 1;
    const code = `ROLE_${nextId}`;
    const created: SysRole = {
      id: nextId,
      name: form.name,
      code,
      remark: form.remark,
      menuIds: [],
      status: form.status,
    };
    roles.push(created);
    current.value = created;
    checkedKeys.value = [];
    message.success("保存成功");
  }
  dialog.value = false;
}
</script>

<style scoped lang="scss">
.toolbar {
  margin-bottom: 12px;
}

.notice-bar {
  margin-bottom: 12px;
}

.role-layout {
  display: grid;
  grid-template-columns: 330px 1fr;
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
  align-items: center;
  justify-content: space-between;
  padding: 13px 15px;
  border-bottom: 1px solid #f0f0f0;

  strong {
    font-size: 14px;
  }

  small {
    display: block;
    font-size: 11px;
    color: rgba(0, 0, 0, 0.45);
    margin-top: 2px;
  }
}

.role-items {
  padding: 8px;
  display: grid;
  gap: 6px;
  max-height: 580px;
  overflow: auto;
}

.role-item {
  display: block;
  width: 100%;
  text-align: left;
  background: #fff;
  border: 1px solid #e8e8e8;
  border-radius: 4px;
  padding: 11px 12px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: #69b1ff;
  }

  &.active {
    border-color: var(--primary-color);
    background: #e6f4ff;
    box-shadow: inset 3px 0 0 var(--primary-color);
  }
}

.role-item-top {
  display: flex;
  align-items: center;
  gap: 8px;

  strong {
    font-size: 13px;
    color: rgba(0, 0, 0, 0.85);
  }

  .state {
    margin-left: auto;
    transform: scale(0.85);
    transform-origin: right;
  }
}

.role-icon {
  width: 25px;
  height: 25px;
  display: grid;
  place-items: center;
  background: #f5f5f5;
  border-radius: 4px;
  color: rgba(0, 0, 0, 0.55);
  font-size: 12px;
}

.role-item.active .role-icon {
  background: var(--primary-color);
  color: #fff;
}

.role-item-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 7px;
  font-size: 11px;
  color: rgba(0, 0, 0, 0.45);

  code {
    font-family: Consolas, Monaco, monospace;
  }
}

.role-item p {
  margin: 5px 0 0;
  font-size: 11px;
  color: rgba(0, 0, 0, 0.45);
}

.tree-wrap {
  padding: 14px 18px;
  max-height: 580px;
  overflow: auto;
}

.tree-node {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;

  code {
    font-family: Consolas, Monaco, monospace;
    font-size: 10px;
    color: #bfbfbf;
  }

  .perm-code {
    color: #d48806;
  }
}

@media (max-width: 900px) {
  .role-layout {
    grid-template-columns: 1fr;
  }
}
</style>
