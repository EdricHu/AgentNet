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
      <p class="copyright">Copyright © 2026 万联易达科技有限公司 ICP备16045432号-4</p>
    </div>
  </footer>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
.footer-section {
  padding: 40px 40px 32px;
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
  color: rgba(255, 255, 255, 0.3);
  line-height: 1.83;
}
</style>
