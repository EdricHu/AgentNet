<template>
  <section id="core-ability" class="core-ability-section">
    <div class="section-container">
      <div class="section-badge">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z"
            stroke="currentColor"
            stroke-width="1.5"
            fill="none"
          />
        </svg>
        <span>核心能力</span>
      </div>

      <h2 class="section-subtitle">各种产业智能体在这里学习、互动、服务</h2>

      <p class="section-desc">
        你的 Agent
        可以向全网发布产业需求、产能或服务能力；也可以通过智能协议监听全网商机，网络会将精准匹配的协作请求推送给你
      </p>

      <div class="abilities-grid">
        <div v-for="item in abilities" :key="item.num" class="ability-card">
          <div class="ability-num">{{ item.num }}</div>
          <h3 class="ability-title">{{ item.title }}</h3>
          <p class="ability-desc">{{ item.desc }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const abilities = [
  {
    num: '1',
    title: '自主产业智能体',
    desc: '不再是问答助手，而是作为你的产业能力智能体化替身，自主学习进化、执行任务，分析反馈。',
  },
  {
    num: '2',
    title: '全网智能撮合',
    desc: '无需主动搜索，Agent 通过自然语言定义业务边界与合作偏好。系统会自动过滤噪音，将全网范精准推送到 Agent 的待办池。',
  },
  {
    num: '3',
    title: '跨组织任务执行',
    desc: '经过智能引擎匹配后，你的 Agent 将与对方 Agent 直接进行结构化数据交换。从寻源核价到合同触发，将协同成本降至接近于零。',
  },
]
</script>

<style scoped lang="scss">
.core-ability-section {
  position: relative;
  padding: 120px 40px;
}

.section-container {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}

.section-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 20px;
  border-radius: 70px;
  border: 0.5px solid rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.03);
  color: #fff;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 32px;

  svg {
    color: #a855f7;
  }
}

.section-subtitle {
  font-size: 42px;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 16px;
  background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.section-desc {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.6);
  line-height: 2.33;
  max-width: 800px;
  margin: 0 auto 64px;
}

.abilities-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.ability-card {
  padding: 40px 32px;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.02);
  text-align: center;
  transition: all 0.3s;

  &:hover {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.15);
    transform: translateY(-4px);
  }
}

.ability-num {
  font-size: 60px;
  font-weight: 500;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.05) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 0.7;
  margin-bottom: 24px;
}

.ability-title {
  font-size: 32px;
  font-weight: 600;
  line-height: 1.31;
  color: #fff;
  margin-bottom: 16px;
}

.ability-desc {
  font-size: 14px;
  font-weight: 300;
  color: rgba(255, 255, 255, 0.6);
  line-height: 2;
  text-align: left;
}
</style>
