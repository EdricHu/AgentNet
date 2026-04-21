<template>
  <section id="cta" class="cta-section">
    <div class="cta-glow"></div>
    <div class="section-container">
      <template v-if="!isLoggedIn">
        <!-- 未登录：表单 -->
        <div class="section-badge">
          <img :src="ctaBadgeIcon" alt="" class="badge-icon" />
          <span class="badge-text">免费试用</span>
        </div>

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

          <div class="cta-wrapper">
            <div class="cta-blur-glow"></div>
            <div class="cta-purple-glow"></div>
            <button class="submit-btn" @click="handleSubmit">
              <span>立即加入</span>
              <img :src="ctaArrow" alt="" class="cta-arrow" />
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <!-- 已登录：成功卡片 -->
        <div class="logged-card">
          <div class="logged-card-border"></div>
          <div class="logged-card-inner">
            <div class="logged-check-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 13L9 17L19 7"
                  stroke="white"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>

            <h2 class="logged-title">你的产业节点已创建</h2>

            <p class="logged-desc">
              {{
                userStore.userInfo?.moerUserName || userStore.userInfo?.userName || '用户'
              }}，已成功接入商贸经纪人智能体互联网，您的Agent在这里<br />
              可以自主询盘砍价、学习议价策略、整合采购方案
            </p>

            <button class="logged-btn" @click="handleExperience">
              <span>立即体验</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M4 10H16M16 10L11 5M16 10L11 15"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { sendSmsCode, generateTicket } from '../../api/user'
import { useUserStore } from '../../store/user'
import ctaBadgeIcon from '@/assets/images/cta-badge-icon.svg'
import ctaArrow from '@/assets/images/cta-arrow.svg'

const userStore = useUserStore()

const phone = ref('')
const verifyCode = ref('')
const isSending = ref(false)
const isSubmitting = ref(false)
const countdown = ref(0)

let timer: ReturnType<typeof setInterval> | null = null

const isLoggedIn = ref(userStore.isLoggedIn)

const syncLoggedIn = () => {
  isLoggedIn.value = userStore.isLoggedIn
}

onMounted(() => {
  window.addEventListener('auth:logout', syncLoggedIn)
})
onUnmounted(() => {
  window.removeEventListener('auth:logout', syncLoggedIn)
  if (timer) clearInterval(timer)
})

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
  if (!phone.value) {
    ElMessage.warning('请输入手机号')
    return
  }
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }
  if (!verifyCode.value) {
    ElMessage.warning('请输入验证码')
    return
  }

  isSubmitting.value = true
  try {
    await userStore.login(phone.value, verifyCode.value)
    ElMessage.success('登录成功')
    isLoggedIn.value = true
    phone.value = ''
    verifyCode.value = ''
  } catch {
    // error handled by interceptor
  } finally {
    isSubmitting.value = false
  }
}

const handleExperience = async () => {
  try {
    const res = await generateTicket(0)
    const ticket = res.model.ticket
    const tradeDomain = window.getConfig().TRADE_DOMAIN
    window.open(`${tradeDomain}?externalTicket=${encodeURIComponent(ticket)}&sysType=0`, '_blank')
  } catch {
    ElMessage.error('获取跳转凭证失败，请重试')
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
  margin: 0 auto;
  text-align: center;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

// 标签：渐变边框 + 渐变文字
.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 8px 24px;
  border-radius: 70px;
  background: rgba(205, 150, 217, 0.09);
  position: relative;
  margin-bottom: 18px;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 70px;
    padding: 0.5px;
    background: linear-gradient(90deg, #6e52ff 0%, #e169ff 49%, #fe5874 100%);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    pointer-events: none;
  }
}

.badge-icon {
  width: 18px;
  height: 18px;
}

.badge-text {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  background: linear-gradient(112deg, #8e71ff 7%, #e899ff 61%, #ffb1c4 94%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.cta-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 48px;
  font-weight: 600;
  line-height: 60px;
  margin-bottom: 48px;
  background: linear-gradient(90deg, #ead9fe 0%, #fff 53%, #cce8ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.cta-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  width: 294px;
}

.form-row {
  width: 100%;

  &.code-row {
    display: flex;
    gap: 8px;
  }
}

.input-wrap {
  flex: 1;

  input {
    width: 100%;
    height: 48px;
    padding: 0 16px;
    border-radius: 12px;
    border: 1px solid #8f8ea0;
    background: #030014;
    color: #fff;
    font-family: 'PingFang SC', sans-serif;
    font-size: 14px;
    outline: none;
    box-sizing: border-box;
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
  height: 48px;
  min-width: 102px;
  padding: 0 16px;
  border-radius: 12px;
  border: 1px solid #8f8ea0;
  background: #030014;
  color: rgba(255, 255, 255, 0.4);
  font-family: 'PingFang SC', sans-serif;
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

// CTA 按钮容器
.cta-wrapper {
  position: relative;
  margin-top: 14px;
  display: flex;
  justify-content: center;
}

.cta-blur-glow {
  position: absolute;
  inset: 0;
  border-radius: 32px;
  background: linear-gradient(
    232deg,
    rgba(21, 255, 169, 1) 0%,
    rgba(76, 246, 255, 1) 14%,
    rgba(131, 234, 255, 1) 45%,
    rgba(195, 90, 255, 1) 78%,
    rgba(198, 43, 255, 1) 100%
  );
  filter: blur(24px);
  pointer-events: none;
}

.cta-purple-glow {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 226px;
  height: 8px;
  border-radius: 50%;
  background: #9886ff;
  filter: blur(32px);
  pointer-events: none;
}

.submit-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 294px;
  height: 48px;
  padding: 12px 24px;
  border-radius: 12px;
  border: 1px solid #fff;
  background: linear-gradient(90deg, #c7bfff 0%, #fadfff 57%, #ffabf1 100%);
  box-shadow: inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6);
  color: #171519;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  line-height: 22px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow:
      inset 0 -8px 8px 0 rgba(255, 255, 255, 0.6),
      0 8px 40px rgba(96, 48, 255, 0.3);
  }
}

.cta-arrow {
  width: 20px;
  height: 10px;
}

/* ===== 已登录卡片 ===== */
.logged-card {
  position: relative;
  width: 672px;
  border-radius: 24px;
}

.logged-card-border {
  position: absolute;
  inset: 0;
  border-radius: 24px;
  padding: 1.5px;
  background: linear-gradient(
    45deg,
    rgba(49, 137, 255, 1) 0%,
    rgba(121, 255, 217, 1) 47%,
    rgba(179, 86, 243, 1) 100%
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

.logged-card-inner {
  width: 100%;
  border-radius: 24px;
  background: linear-gradient(180deg, rgba(3, 0, 20, 1) 0%, rgba(20, 15, 50, 1) 100%);
  padding: 60px 40px 48px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.logged-check-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #c55aff 0%, #ff6b8a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 32px;
  box-shadow: 0 8px 32px rgba(197, 90, 255, 0.4);
}

.logged-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 36px;
  font-weight: 600;
  line-height: 50px;
  background: linear-gradient(90deg, #ead9fe 0%, #fff 53%, #cce8ff 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 20px;
}

.logged-desc {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  line-height: 25px;
  color: #a7a6aa;
  text-align: center;
  margin: 0 0 40px;
}

.logged-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 294px;
  height: 48px;
  border-radius: 12px;
  border: 1px solid rgba(121, 255, 217, 0.4);
  background: transparent;
  color: #fff;
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    border-color: rgba(121, 255, 217, 0.7);
    background: rgba(121, 255, 217, 0.06);
    transform: translateY(-2px);
  }
}
</style>
