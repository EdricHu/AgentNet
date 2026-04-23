<template>
  <section id="cta" class="cta-section">
    <div class="section-container">
      <template v-if="!isLoggedIn">
        <!-- 未登录：表单 -->
        <div class="section-badge">
          <img :src="ctaBadgeIcon" alt="" class="badge-icon" />
          <span class="badge-text">免费试用</span>
        </div>

        <h2 class="cta-title">
          无需复杂配置，快速接入<br />
          全球首个产业智能体协同应用平台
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

            <h2 class="logged-title">已为您创建企业经纪人智能体</h2>

            <p class="logged-desc">
              {{ displayName }}，已成功接入产业智能体智能体协同应用平台，您的智能体在这里<br />
              可以自主询盘砍价、智能支持决策、整合采购方案
            </p>

            <div class="logged-actions">
              <div class="action-card action-card--primary" @click="handleGoTrade">
                <span class="action-recommend-badge">推荐体验</span>
                <div class="action-info">
                  <span class="action-title">体验企业经纪人智能体</span>
                  <span class="action-subtitle"
                    >进入后请在 <strong>右侧</strong> 唤醒采销数字经纪人</span
                  >
                </div>
                <div class="action-btn action-btn--blue">
                  <span>进入万贸达</span>
                  <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
                    <path
                      d="M1 5H15M15 5L10 1M15 5L10 9"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div class="action-card action-card--secondary" @click="handleGoMoer">
                <div class="action-info">
                  <span class="action-title">探索更多产业AI智能体</span>
                  <span class="action-subtitle">产业问数、报告创作、价格预测、企业洞察...</span>
                </div>
                <div class="action-btn action-btn--purple">
                  <span>进入万联摩尔</span>
                  <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
                    <path
                      d="M1 5H15M15 5L10 1M15 5L10 9"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  sendSmsCode,
  generateTicket,
  createUserCompany,
  getCompanyInfo,
  type CompanyInfoItem,
} from '../../api/user'
import { useUserStore } from '../../store/user'
import { TOKEN_KEY } from '../../api/request'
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
const displayName = ref('')

let timer: ReturnType<typeof setInterval> | null = null

const isLoggedIn = ref(userStore.isLoggedIn)

const syncLoggedIn = () => {
  isLoggedIn.value = userStore.isLoggedIn
}

async function loadUserInfo() {
  try {
    await userStore.fetchUserProfile()
  } catch {
    console.warn('[CtaSection] 获取用户信息失败')
  }

  try {
    const companyRes = await getCompanyInfo()
    const list: CompanyInfoItem[] = companyRes.model || []
    if (list.length > 0 && list[0].companyName) {
      displayName.value = list[0].companyName
      return
    }
  } catch {
    console.warn('[CtaSection] 查询公司信息失败')
  }

  const info = userStore.userInfo
  displayName.value = info?.userName || info?.moerUserName || '用户'
}

onMounted(async () => {
  window.addEventListener('auth:logout', syncLoggedIn)

  if (userStore.isLoggedIn) {
    await loadUserInfo()
  }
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

    await loadUserInfo()

    phone.value = ''
    verifyCode.value = ''
    companyName.value = ''
  } catch {
    // error handled by interceptor
  } finally {
    isSubmitting.value = false
  }
}

function navigateTo(url: string) {
  const isMobile =
    'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768
  if (isMobile) {
    window.location.href = url
  } else {
    window.open(url, '_blank')
  }
}

const handleGoTrade = async () => {
  try {
    const res = await generateTicket(0)
    const ticket = res.model?.ticket
    if (!ticket) throw new Error('ticket 为空')
    const token = localStorage.getItem(TOKEN_KEY) || ''
    const url = new URL(window.getConfig().TRADE_DOMAIN)
    url.searchParams.set('externalTicket', ticket)
    url.searchParams.set('sysType', '0')
    url.searchParams.set('token', token)
    navigateTo(url.toString())
  } catch {
    ElMessage.error('获取跳转凭证失败，请重试')
  }
}

const handleGoMoer = async () => {
  try {
    const res = await generateTicket(0)
    const ticket = res.model?.ticket
    if (!ticket) throw new Error('ticket 为空')
    const token = localStorage.getItem(TOKEN_KEY) || ''
    const url = new URL(window.getConfig().MOER_DOMAIN)
    url.searchParams.set('ticket', ticket)
    url.searchParams.set('sysType', '0')
    url.searchParams.set('token', token)
    navigateTo(url.toString())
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
    background: oklch(0.1 0.06 285.06 / 0.4);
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
  width: 100%;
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
  width: 100%;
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
  width: 720px;
  max-width: 100%;
  border-radius: 32px;

  @include mobile {
    width: 100%;
    border-radius: 24px;
  }
}

.logged-card-border {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 2px;
  background: linear-gradient(
    45deg,
    rgba(49, 137, 255, 1) 0%,
    rgba(121, 255, 217, 1) 47%,
    rgba(179, 86, 243, 1) 100%
  );
  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask-composite: exclude;
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  pointer-events: none;
  z-index: 1;
}

.logged-card-inner {
  position: relative;
  width: 100%;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.4) 0%, rgba(42, 61, 124, 0.4) 100%);
  backdrop-filter: blur(16px);
  padding: 64px 0 32px;
  display: flex;
  flex-direction: column;
  align-items: center;

  @include mobile {
    padding: 32px 0 20px;
  }
}

.logged-check-icon {
  width: 48px;
  height: 48px;
  border-radius: 52px;
  background: linear-gradient(
    143deg,
    rgba(140, 125, 255, 1) 5%,
    rgba(229, 81, 255, 1) 62%,
    rgba(255, 103, 126, 1) 100%
  );
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 32px;

  @include mobile {
    width: 40px;
    height: 40px;
    margin-bottom: 20px;

    svg {
      width: 20px;
      height: 20px;
    }
  }
}

.logged-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 24px;
  font-weight: 600;
  line-height: 30px;
  background: linear-gradient(
    90deg,
    rgba(185, 201, 255, 1) 0%,
    #fff 55%,
    rgba(243, 186, 255, 1) 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 16px;
  text-align: center;

  @include mobile {
    font-size: 20px;
    line-height: 28px;
  }
}

.logged-desc {
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  font-weight: 300;
  line-height: 22px;
  color: #fff;
  text-align: center;
  margin: 0 0 32px;
  padding: 0 20px;

  @include mobile {
    font-size: 14px;
    line-height: 22px;
    margin: 0 0 24px;
    padding: 0 16px;
  }
}

.logged-actions {
  display: flex;
  gap: 24px;
  padding: 0 42px;
  width: 100%;

  @include mobile {
    flex-direction: column;
    gap: 12px;
    padding: 0 16px;
  }
}

.action-card {
  position: relative;
  flex: 1;
  border-radius: 16px;
  padding: 12px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  height: 140px;
  cursor: pointer;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
  backdrop-filter: blur(8px);
  overflow: hidden;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  }

  @include mobile {
    height: auto;
    padding: 24px 16px;
    border-radius: 14px;
    gap: 12px;
  }
}

.action-card--primary {
  background: linear-gradient(180deg, rgba(86, 83, 248, 1) 0%, rgba(107, 178, 255, 1) 100%);

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 16px;
    padding: 1px;
    background: linear-gradient(0deg, rgba(117, 117, 249, 0) 0%, rgba(194, 206, 255, 1) 100%);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    pointer-events: none;

    @include mobile {
      border-radius: 14px;
    }
  }
}

.action-card--secondary {
  background: linear-gradient(180deg, rgba(125, 70, 250, 1) 0%, rgba(174, 139, 255, 1) 100%);

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 16px;
    padding: 1px;
    background: linear-gradient(180deg, rgba(220, 194, 255, 1) 0%, rgba(189, 188, 255, 0) 100%);
    mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    mask-composite: exclude;
    -webkit-mask:
      linear-gradient(#fff 0 0) content-box,
      linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    pointer-events: none;

    @include mobile {
      border-radius: 14px;
    }
  }
}

.action-recommend-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  padding: 3px 8px;
  border-radius: 0 14px;
  background: linear-gradient(90deg, rgba(255, 232, 216, 1) 33%, rgba(228, 196, 255, 1) 100%);
  font-family: 'PingFang SC', sans-serif;
  font-size: 8.5px;
  font-weight: 600;
  color: #361b8f;
  letter-spacing: -0.02em;
}

.action-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.action-title {
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 600;
  color: #fff;

  @include mobile {
    font-size: 16px;
  }
}

.action-subtitle {
  font-family: 'PingFang SC', sans-serif;
  font-size: 12px;
  font-weight: 300;
  color: #fff;

  strong {
    font-weight: 600;
    text-decoration: underline;
  }

  @include mobile {
    font-size: 11px;
  }
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 24px;
  border-radius: 8px;
  background: #fff;
  font-family: 'PingFang SC', sans-serif;
  font-size: 14px;
  font-weight: 600;

  @include mobile {
    padding: 6px 20px;
    font-size: 16px;
  }
}

.action-btn--blue {
  color: #007aff;
}

.action-btn--purple {
  color: #7d46fa;
}
</style>
