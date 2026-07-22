<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { useAgentNetworkStore } from '@/store/agentNetwork'
import { CATEGORY_META } from '@/config/agentCatalog'
import type { AgentType, AgentCategory } from '@/types/agent'

const visible = defineModel<boolean>('visible', { required: true })

const store = useAgentNetworkStore()

const activeType = ref<AgentType>('remote')

const formRef = ref()
const form = reactive({
  name: '',
  category: '' as AgentCategory | '',
  description: '',
  capabilities: '',
  endpoint: '',
  localRuntime: '浏览器内 Worker',
})

const categoryOptions = Object.keys(CATEGORY_META) as AgentCategory[]

const rules = computed(() => ({
  name: [{ required: true, message: '请输入智能体名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择能力分类', trigger: 'change' }],
  endpoint:
    activeType.value === 'remote'
      ? [{ required: true, message: '请输入调用地址', trigger: 'blur' }]
      : [],
}))

const endpointRequired = computed(() => activeType.value === 'remote')

function resetForm() {
  form.name = ''
  form.category = ''
  form.description = ''
  form.capabilities = ''
  form.endpoint = ''
  form.localRuntime = '浏览器内 Worker'
  activeType.value = 'remote'
  formRef.value?.clearValidate()
}

// 每次打开对话框重置为初始状态
watch(visible, (open) => {
  if (open) resetForm()
})

function handleSubmit() {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) {
      ElMessage.warning('请完善必填项后再提交')
      return
    }
    const capabilities = form.capabilities
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload: Parameters<typeof store.createAgent>[0] = {
      name: form.name.trim(),
      type: activeType.value,
      category: form.category as AgentCategory,
      description: form.description.trim() || undefined,
      capabilities,
    }
    if (activeType.value === 'remote') {
      payload.endpoint = form.endpoint.trim()
    } else {
      payload.localRuntime = form.localRuntime
    }

    store.createAgent(payload)
    ElMessage.success('智能体已创建')
    visible.value = false
  })
}
</script>

<template>
  <el-dialog v-model="visible" title="创建智能体" width="520px">
    <el-tabs v-model="activeType">
      <el-tab-pane label="远程智能体" name="remote" />
      <el-tab-pane label="本机智能体" name="local" />
    </el-tabs>

    <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入智能体名称" maxlength="40" />
      </el-form-item>

      <el-form-item label="能力分类" prop="category">
        <el-select v-model="form.category" placeholder="请选择能力分类" style="width: 100%">
          <el-option
            v-for="cat in categoryOptions"
            :key="cat"
            :label="CATEGORY_META[cat].label"
            :value="cat"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="简要描述智能体的用途（可选）"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="能力标签" prop="capabilities">
        <el-input
          v-model="form.capabilities"
          placeholder="多个标签用逗号分隔，如：行程安排, 会议排期"
        />
      </el-form-item>

      <template v-if="activeType === 'remote'">
        <el-form-item label="调用地址" prop="endpoint" :required="endpointRequired">
          <el-input
            v-model="form.endpoint"
            placeholder="https://..."
            maxlength="200"
          />
        </el-form-item>
      </template>

      <template v-else>
        <el-form-item label="运行时" prop="localRuntime">
          <el-radio-group v-model="form.localRuntime">
            <el-radio value="浏览器内 Worker">浏览器内 Worker</el-radio>
            <el-radio value="浏览器内 WASM">浏览器内 WASM</el-radio>
            <el-radio value="浏览器扩展">浏览器扩展</el-radio>
          </el-radio-group>
        </el-form-item>
        <p class="local-tip">
          本机智能体运行在你的浏览器中，数据不出本机，适合处理敏感/本地数据。
        </p>
      </template>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">创建</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.local-tip {
  margin: -8px 0 4px 88px;
  font-size: 12px;
  line-height: 1.6;
  color: #6b7280;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 8px 10px;
}
</style>
