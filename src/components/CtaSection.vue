<template>
  <section id="cta" class="cta-section">
    <div class="cta-glow"></div>
    <div class="section-container">
      <h2 class="cta-title">
        无需复杂配置，快速接入首个<br />
        商贸经纪人智能体互联网
      </h2>

      <div class="cta-form">
        <div class="form-row">
          <div class="input-wrap">
            <input v-model="phone" type="tel" placeholder="请输入手机号" maxlength="11" />
          </div>
        </div>
        <div class="form-row code-row">
          <div class="input-wrap code-input">
            <input v-model="verifyCode" type="text" placeholder="请输入验证码" maxlength="6" />
          </div>
          <button class="code-btn" :disabled="isSending" @click="sendCode">
            {{ isSending ? `${countdown}s 后重发` : '获取验证码' }}
          </button>
        </div>

        <button class="submit-btn" @click="handleSubmit">
          <span class="btn-glow"></span>
          <div class="btn-inner">
            <span>立即加入</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </button>

        <div class="section-badge">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z"
              stroke="currentColor"
              stroke-width="1.5"
              fill="none"
            />
          </svg>
          <span>免费试用</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { sendSmsCode, registerUser } from '../api/user'

const phone = ref('')
const verifyCode = ref('')
const isSending = ref(false)
const isSubmitting = ref(false)
const countdown = ref(0)

let timer: ReturnType<typeof setInterval> | null = null

const sendCode = async () => {
  if (!phone.value) {
    ElMessage.warning('请输入手机号')
    return
  }
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }

  try {
    await sendSmsCode(phone.value)
    ElMessage.success('验证码已发送')

    isSending.value = true
    countdown.value = 60
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(timer!)
        isSending.value = false
      }
    }, 1000)
  } catch {
    // error handled by interceptor
  }
}

const handleSubmit = async () => {
  if (!phone.value || !verifyCode.value) {
    ElMessage.warning('请填写完整信息')
    return
  }

  isSubmitting.value = true
  try {
    const res = await registerUser(phone.value, verifyCode.value)
    ElMessage.success(`注册成功！您是产业智能体互联网第 ${res.data.nodeIndex} 个节点`)
    phone.value = ''
    verifyCode.value = ''
  } catch {
    // error handled by interceptor
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped lang="scss">
.cta-section {
  position: relative;
  padding: 120px 40px;
}

.cta-glow {
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  width: 800px;
  height: 800px;
  border-radius: 50%;
  background: rgba(96, 48, 255, 0.15);
  filter: blur(200px);
  pointer-events: none;
}

.section-container {
  max-width: 560px;
  margin: 0 auto;
  text-align: center;
  position: relative;
  z-index: 1;
}

.cta-title {
  font-size: 48px;
  font-weight: 600;
  line-height: 1.25;
  margin-bottom: 48px;
  background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.cta-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}

.form-row {
  width: 100%;

  &.code-row {
    display: flex;
    gap: 12px;
  }
}

.input-wrap {
  flex: 1;

  input {
    width: 100%;
    padding: 14px 20px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.12);
    background: #030014;
    color: #fff;
    font-size: 14px;
    outline: none;
    transition: border-color 0.3s;

    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }

    &:focus {
      border-color: rgba(168, 85, 247, 0.5);
    }
  }
}

.code-btn {
  padding: 14px 20px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: #030014;
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.3s;

  &:hover:not(:disabled) {
    border-color: rgba(168, 85, 247, 0.5);
    color: #fff;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}

.submit-btn {
  position: relative;
  margin-top: 8px;
  padding: 16px 48px;
  border-radius: 32px;
  border: none;
  cursor: pointer;
  background: linear-gradient(135deg, #6030ff, #a855f7);
  overflow: hidden;

  .btn-glow {
    position: absolute;
    inset: 0;
    border-radius: 32px;
    filter: blur(20px);
    background: linear-gradient(135deg, #6030ff, #a855f7);
    opacity: 0.5;
  }

  .btn-inner {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 8px;
    color: #fff;
    font-size: 16px;
    font-weight: 500;
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 40px rgba(96, 48, 255, 0.4);
  }
}

.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 20px;
  border-radius: 70px;
  border: 0.5px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.03);
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  margin-top: 24px;

  svg {
    color: #a855f7;
  }
}
</style>
