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
          无需复杂配置，快速接入<br />
          全球首个产业智能体互联网
        </h2>

        <div class="cta-form">
          <div class="form-row role-row">
            <label class="role-option" @click="role = 'company'">
              <span class="role-radio" :class="{ active: role === 'company' }">
                <svg
                  v-if="role === 'company'"
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <g clip-path="url(#clip0_19454_9420)">
                    <path
                      d="M0.833984 10.0007C0.833984 15.0632 4.93815 19.1673 10.0007 19.1673C15.0632 19.1673 19.1673 15.0632 19.1673 10.0007C19.1673 4.93815 15.0632 0.833984 10.0007 0.833984C4.93815 0.833984 0.833984 4.93815 0.833984 10.0007ZM13.1627 7.77197C13.4855 7.44921 14.0102 7.45747 14.3329 7.78031C14.6556 8.10316 14.6638 8.62796 14.341 8.95064C12.7685 10.5223 11.1947 12.0926 9.62442 13.6664C9.29856 13.993 8.76942 13.993 8.44348 13.6665C7.62291 12.8445 6.80107 12.0239 5.9796 11.2028C5.65727 10.8807 5.66684 10.3564 5.98892 10.034C6.31101 9.71154 6.83522 9.70191 7.15748 10.0242L9.03399 11.9007L13.1627 7.77197Z"
                      fill="white"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_19454_9420">
                      <rect width="20" height="20" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
                <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="9" stroke="#8F8EA0" stroke-width="1.2" />
                </svg>
              </span>
              <span class="role-label">我是企业用户</span>
            </label>
            <label class="role-option" @click="role = 'personal'">
              <span class="role-radio" :class="{ active: role === 'personal' }">
                <svg
                  v-if="role === 'personal'"
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <g clip-path="url(#clip0_19454_9420)">
                    <path
                      d="M0.833984 10.0007C0.833984 15.0632 4.93815 19.1673 10.0007 19.1673C15.0632 19.1673 19.1673 15.0632 19.1673 10.0007C19.1673 4.93815 15.0632 0.833984 10.0007 0.833984C4.93815 0.833984 0.833984 4.93815 0.833984 10.0007ZM13.1627 7.77197C13.4855 7.44921 14.0102 7.45747 14.3329 7.78031C14.6556 8.10316 14.6638 8.62796 14.341 8.95064C12.7685 10.5223 11.1947 12.0926 9.62442 13.6664C9.29856 13.993 8.76942 13.993 8.44348 13.6665C7.62291 12.8445 6.80107 12.0239 5.9796 11.2028C5.65727 10.8807 5.66684 10.3564 5.98892 10.034C6.31101 9.71154 6.83522 9.70191 7.15748 10.0242L9.03399 11.9007L13.1627 7.77197Z"
                      fill="white"
                    />
                  </g>
                  <defs>
                    <clipPath id="clip0_19454_9420">
                      <rect width="20" height="20" fill="white" />
                    </clipPath>
                  </defs>
                </svg>
                <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="9" stroke="#8F8EA0" stroke-width="1.2" />
                </svg>
              </span>
              <span class="role-label">我是个人用户</span>
            </label>
          </div>

          <div v-if="role === 'company'" class="form-row">
            <div class="input-wrap">
              <input
                v-model="companyName"
                type="text"
                placeholder="请输入公司名称"
                maxlength="50"
              />
            </div>
          </div>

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
              <span>立即启用</span>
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
              }}，已成功接入商贸经纪人智能体互联网，您的智能体在这里<br />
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
import { sendSmsCode, generateTicket, createUserCompany, getCompanyInfo } from '../../api/user'
import { useUserStore } from '../../store/user'
import ctaBadgeIcon from '@/assets/images/cta-badge-icon.svg'
import ctaArrow from '@/assets/images/cta-arrow.svg'

const userStore = useUserStore()

const role = ref<'company' | 'personal'>('company')
const companyName = ref('')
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
  if (role.value === 'company' && !companyName.value.trim()) {
    ElMessage.warning('请输入公司名称')
    return
  }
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
    if (role.value === 'company') {
      await createUserCompany(phone.value, companyName.value.trim())
    }

    ElMessage.success('登录成功')
    isLoggedIn.value = true

    try {
      const companyRes = await getCompanyInfo()
      console.log('[CtaSection] 用户公司信息:', companyRes)
    } catch {
      console.warn('[CtaSection] 查询公司信息失败')
    }

    phone.value = ''
    verifyCode.value = ''
    companyName.value = ''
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
  overflow: hidden;

  @include mobile {
    padding: 60px 16px;
  }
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
  backdrop-filter: blur(28px);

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

  @include mobile {
    font-size: 28px;
    line-height: 40px;
    margin-bottom: 32px;
    padding: 0 8px;
  }
}

.cta-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
  width: 294px;

  @include mobile {
    width: 100%;
    max-width: 327px;
    padding: 0;
    box-sizing: border-box;
  }
}

.form-row {
  width: 100%;

  &.role-row {
    display: flex;
    gap: 40px;
    justify-content: center;
    align-items: center;
    margin-bottom: 4px;
  }

  &.code-row {
    display: flex;
    gap: 8px;

    @include mobile {
      flex-wrap: wrap;
    }
  }
}

.role-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.role-radio {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.role-label {
  font-family: 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.8);
  white-space: nowrap;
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

  @include mobile {
    width: 100%;
    max-width: 327px;
  }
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

  @include mobile {
    width: calc(100% - 32px);
    max-width: 672px;
    margin: 0 auto;
  }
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

  @include mobile {
    padding: 40px 20px 36px;
  }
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

  @include mobile {
    font-size: 24px;
    line-height: 34px;
    text-align: center;
  }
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

  @include mobile {
    width: 100%;
    max-width: 327px;
  }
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
