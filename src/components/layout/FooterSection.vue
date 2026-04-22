<template>
  <footer class="footer-section">
    <div class="footer-container">
      <div class="footer-divider">
        <svg width="100%" height="1" viewBox="0 0 1200 1" preserveAspectRatio="none">
          <line
            x1="0"
            y1="0.5"
            x2="1200"
            y2="0.5"
            stroke="rgba(255,255,255,0.1)"
            stroke-width="1"
          />
        </svg>
      </div>
      <p class="copyright">
        Copyright © 2026 北京万联智链科技有限公司
        <a
          href="https://beian.miit.gov.cn/"
          target="_blank"
          rel="noopener noreferrer"
          class="icp-link"
        >
          京ICP备2025126647号-8
        </a>
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
.footer-section {
  position: relative;
  z-index: 2;
  padding: 40px 40px 32px;

  @include mobile {
    padding: 40px 16px 32px;
  }
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  text-align: center;
}

.footer-divider {
  margin-bottom: 24px;
}

.copyright {
  font-size: 12px;
  color: rgba(255, 255, 255, 1);
  line-height: 22px;
}

.icp-link {
  color: rgba(255, 255, 255, 1);
  text-decoration: none;
  transition: color 0.3s;
}
</style>
