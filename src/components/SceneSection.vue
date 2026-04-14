<template>
  <section id="scenes" class="scene-section">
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
        <span>落地场景</span>
      </div>

      <h2 class="section-title">不止一面，方方面面</h2>

      <div class="scenes-list">
        <div v-for="(scene, index) in scenes" :key="index" class="scene-card">
          <div class="scene-content">
            <h3 class="scene-name">{{ scene.title }}</h3>

            <div class="scene-flow">
              <div class="flow-block">
                <div class="flow-label">意图</div>
                <p class="flow-text intent">{{ scene.intent }}</p>
              </div>

              <div class="flow-arrow">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5V19M12 19L6 13M12 19L18 13"
                    stroke="rgba(255,255,255,0.3)"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>

              <div class="flow-block">
                <div class="flow-label">响应</div>
                <p class="flow-text response">{{ scene.response }}</p>
              </div>
            </div>
          </div>

          <div class="scene-image">
            <img :src="scene.image" :alt="scene.title" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const scenes = [
  {
    title: '商贸经纪人',
    intent: '想买 1000 套液压传感器，要求国标 A 级，单价 80 元以内',
    response:
      '全网 50 多家供应商的 "销售 Agent" 实时收到广播。你的 "采购 Agent" 自动剔除了不符合标准和交期的回复，锁定了 3 家有现货且信誉极佳的供应商，并生成了详细的意向单。你只需手机点一下，采购流程瞬间闭环。',
    image: '/images/scene-trade.png',
  },
  {
    title: '企服平台',
    intent:
      '新开了一家工业品网店，急需全套视觉设计（Logo、详情页、海报），预算 3000 元，要求 3 天出初稿。',
    response:
      '全网 100 多家设计工作室的 "接单 Agent" 瞬间响应。你的 "创意 Agent" 自动刷掉了画风不符和档期太满的，给你推了 3 个做过工业品、好评率 98% 的团队。它不仅把对方的过往作品集发给了你，连版权转让协议和分阶段付款合同都拟好了。',
    image: '/images/scene-enterprise.png',
  },
  {
    title: '物流平台',
    intent:
      '明天下午有 15 吨五金件从温州发往宁波北仑港，要 9.6 米高栏车，要回程车价，运费 2800 封顶。',
    response:
      '货运平台上正在温州卸货的司机 Agent 收到广播。你的 "物流调度 Agent" 帮你谈下了一辆顺路回港的空车，价格比市场价低了 15%。',
    image: '/images/scene-logistics.png',
  },
  {
    title: '金融平台',
    intent:
      '最近订单量暴增，原材料采购有 200 万的资金缺口，用现在的未结订单做抵押，看哪家银行利息最低。',
    response:
      '你的 "金融 Agent" 自动聚合了过往真实的交易存证，向银行的 "授信 Agent" 发起信用广播。5 分钟内，三家银行给出了定制化的融资方案。',
    image: '/images/scene-finance.png',
  },
]
</script>

<style scoped lang="scss">
.scene-section {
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

.section-title {
  font-size: 42px;
  font-weight: 600;
  line-height: 1;
  margin-bottom: 64px;
  background: linear-gradient(180deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.scenes-list {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.scene-card {
  display: flex;
  align-items: stretch;
  border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.06);
  background: rgba(255, 255, 255, 0.02);
  overflow: hidden;
  text-align: left;
  transition: all 0.3s;

  &:hover {
    border-color: rgba(255, 255, 255, 0.12);
    background: rgba(255, 255, 255, 0.03);
  }
}

.scene-content {
  flex: 1;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.scene-name {
  font-size: 28px;
  font-weight: 600;
  color: #fff;
  line-height: 1.5;
}

.scene-flow {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.flow-block {
  .flow-label {
    font-size: 16px;
    font-weight: 600;
    color: #fff;
    margin-bottom: 8px;
    text-align: center;
  }

  .flow-text {
    font-size: 16px;
    line-height: 1.75;

    &.intent {
      font-weight: 500;
      color: #fff;
    }

    &.response {
      font-weight: 400;
      color: rgba(255, 255, 255, 0.5);
    }
  }
}

.flow-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 1px;
    border-top: 1px dashed rgba(255, 255, 255, 0.15);
  }

  svg {
    position: relative;
    z-index: 1;
    background: #030014;
    padding: 0 8px;
  }
}

.scene-image {
  width: 45%;
  min-height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
