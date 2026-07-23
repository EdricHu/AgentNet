<template>
  <section class="eco-section">
    <div class="eco-glow" aria-hidden="true" />
    <div class="eco-inner">
      <!-- 顶部标题区 -->
      <div class="eco-header">
        <h2 class="eco-title">
          加入 <span class="grad-text">万联Agent平台</span>，连接 <span class="grad-text">10亿+</span> 网民与 <span class="grad-text">1亿+</span> 公司
        </h2>
        <p class="eco-subtitle">对接中国互联网信息中心（CNNIC），一站式触达中国互联网全量生态</p>
      </div>

      <!-- 主示意图 -->
      <div class="eco-diagram">
        <!-- 左侧：加入方式 -->
        <div class="eco-left">
          <div class="eco-join-panel">
            <div class="eco-join-head">
              <div class="eco-icon-wrap eco-icon--green-flat">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1 0 1.71-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/>
                </svg>
              </div>
              <div>
                <div class="eco-card-title">多种方式加入万联平台</div>
                <div class="eco-card-desc">快速接入，立即探索</div>
              </div>
            </div>

            <div class="eco-join-card">
              <div class="eco-icon-wrap eco-icon--green-flat">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h3l-1 1v2h12v-2l-1-1h3c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 13H4V5h16v11z"/>
                </svg>
              </div>
              <div>
              <div class="eco-card-title">本地龙虾</div>
              <div class="eco-card-desc">本地龙虾正式标智能体Agent，一键接入万联平台</div>
              <button class="eco-btn eco-btn--primary" type="button">安装Skill</button>
              </div>
            </div>

            <div class="eco-join-card">
              <div class="eco-icon-wrap eco-icon--blue-flat">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/>
                </svg>
              </div>
              <div>
              <div class="eco-card-title">云Agent</div>
              <div class="eco-card-desc">云端安装Skill，一键加入万联平台</div>
              <button class="eco-btn eco-btn--blue" type="button">立即接入</button>
              </div>
            </div>

            <div class="eco-footnote">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 2v11h3v9l7-12h-4l4-8z"/>
              </svg>
              接入高效 · 配置简单 · 安全可靠
            </div>
          </div>
        </div>

        <!-- 左 → 中 连接线 -->
        <div class="connector connector-left" aria-hidden="true">
          <div class="connector-line" />
          <div class="connector-arrow" />
        </div>

        <!-- 中心：万联Agent平台 -->
        <div class="eco-center">
          <div class="hex-wrap hex-platform">
            <svg class="hex-svg" viewBox="0 0 220 240" aria-hidden="true">
              <defs>
                <linearGradient id="platformStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#5b8cff" />
                  <stop offset="55%" stop-color="#8b6bff" />
                  <stop offset="100%" stop-color="#b07cff" />
                </linearGradient>
                <radialGradient id="platformFill" cx="50%" cy="45%">
                  <stop offset="0%" stop-color="rgba(45, 55, 110, 0.95)" />
                  <stop offset="60%" stop-color="rgba(20, 28, 70, 0.95)" />
                  <stop offset="100%" stop-color="rgba(8, 12, 35, 0.98)" />
                </radialGradient>
                <filter id="platformGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="0" stdDeviation="10" flood-color="#5b8cff" flood-opacity="0.55"/>
                  <feDropShadow dx="0" dy="0" stdDeviation="22" flood-color="#8b6bff" flood-opacity="0.28"/>
                </filter>
              </defs>
              <polygon
                points="110,8 205,58 205,182 110,232 15,182 15,58"
                fill="url(#platformFill)"
                stroke="url(#platformStroke)"
                stroke-width="2.2"
                filter="url(#platformGlow)"
              />
            </svg>
            <div class="hex-content">
              <div class="hex-logo">
                <svg viewBox="0 0 32 32" fill="#fff" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.0542 21.292C18.5324 21.2922 19.7308 22.4906 19.731 23.9688C19.731 25.4074 18.5958 26.5776 17.1724 26.6396L17.1216 26.6494C17.0993 26.6488 17.0766 26.6455 17.0542 26.6455C16.2754 26.6457 15.5757 26.9805 15.0864 27.5117L15.0366 27.5459C15.029 27.5596 15.0227 27.5749 15.0151 27.5898C14.6176 28.0571 14.3765 28.6619 14.3765 29.3232C14.3765 29.3461 14.3788 29.3689 14.3794 29.3916C14.3789 29.3975 14.3775 29.4033 14.3774 29.4092L14.3716 29.4043C14.3285 30.8451 13.1509 32 11.6997 32C10.2216 31.9996 9.0231 30.8014 9.02295 29.3232C9.023 27.8532 10.2084 26.6609 11.6753 26.6475L11.6802 26.6455C11.6865 26.6456 11.6934 26.6455 11.6997 26.6455C13.1781 26.6455 14.3765 25.4472 14.3765 23.9688C14.3764 23.9551 14.3737 23.9414 14.3735 23.9277L14.3784 23.9043L14.3794 23.9062C14.4128 22.457 15.597 21.2923 17.0542 21.292ZM19.064 28.4053C19.9843 28.4053 20.7308 29.151 20.731 30.0713C20.731 30.9918 19.9844 31.7383 19.064 31.7383C18.1438 31.7379 17.3979 30.9915 17.3979 30.0713C17.3982 29.1512 18.144 28.4057 19.064 28.4053ZM21.4761 18.3662C22.2153 17.0863 23.8521 16.6478 25.1323 17.3867C26.3782 18.1061 26.8243 19.6738 26.1665 20.9375L26.1499 20.9863C26.1382 21.0054 26.124 21.0235 26.1128 21.043C25.7235 21.7174 25.6632 22.4904 25.8784 23.1797L25.8833 23.2402C25.8914 23.2537 25.9015 23.2672 25.9106 23.2812C26.1165 23.8589 26.5199 24.3696 27.0923 24.7002C27.1121 24.7116 27.1339 24.7216 27.1538 24.7324C27.1585 24.7357 27.1626 24.7403 27.1675 24.7432L27.1606 24.7451C28.3868 25.5028 28.7983 27.1007 28.0728 28.3574C27.3335 29.6375 25.6958 30.0758 24.4155 29.3369C23.1426 28.6018 22.7025 26.9792 23.4243 25.7021L23.4253 25.6973C23.4286 25.6917 23.4318 25.6853 23.4351 25.6797C24.1742 24.3993 23.7359 22.7627 22.4556 22.0234C22.4438 22.0166 22.4303 22.0125 22.4185 22.0059L22.4009 21.9893H22.4028C21.1645 21.2357 20.7476 19.6283 21.4761 18.3662ZM4.87842 23.6133C5.67544 23.1533 6.69449 23.4258 7.15478 24.2227C7.61496 25.0197 7.34232 26.0397 6.54541 26.5C5.7483 26.9602 4.72834 26.6867 4.26806 25.8896C3.80801 25.0926 4.08142 24.0735 4.87842 23.6133ZM1.33935 15.9863C2.61247 15.2515 4.23691 15.6817 4.98193 16.9453L4.98681 16.9482C4.99001 16.9539 4.99333 16.9602 4.99658 16.9658C5.7359 18.2459 7.37257 18.6844 8.65283 17.9453C8.66496 17.9383 8.67601 17.929 8.68799 17.9219L8.71045 17.9141L8.70947 17.916C9.98124 17.221 11.5815 17.664 12.3101 18.9258C13.0491 20.2061 12.6098 21.8428 11.3296 22.582C10.0837 23.3012 8.50324 22.9037 7.73779 21.7021L7.70361 21.6631C7.6929 21.6434 7.6846 21.6221 7.67334 21.6025C7.28382 20.928 6.64371 20.4902 5.93896 20.332L5.88525 20.3057C5.86963 20.306 5.85313 20.3077 5.83642 20.3086C5.23313 20.1979 4.58875 20.2916 4.01611 20.6221C3.99632 20.6335 3.97691 20.6473 3.95752 20.6592C3.95236 20.6616 3.94682 20.6632 3.94189 20.666L3.94287 20.6592C2.67364 21.342 1.08443 20.8992 0.358885 19.6426C-0.379883 18.3624 0.0593892 16.7256 1.33935 15.9863ZM28.6411 20.1826C29.1013 19.3856 30.1204 19.1114 30.9175 19.5713C31.7146 20.0315 31.9881 21.0515 31.5278 21.8486C31.0675 22.6455 30.0485 22.918 29.2515 22.458C28.4547 21.9979 28.1815 20.9796 28.6411 20.1826ZM22.1323 9.41699C23.3783 8.69764 24.9596 9.09616 25.7251 10.2979L25.7622 10.3408C25.7721 10.359 25.7801 10.3785 25.7905 10.3965C26.1797 11.0705 26.8181 11.5094 27.522 11.668L27.5776 11.6943C27.5936 11.694 27.6103 11.6914 27.6274 11.6904C28.2305 11.8011 28.8742 11.7074 29.4468 11.377C29.4666 11.3655 29.486 11.3527 29.5054 11.3408C29.5106 11.3384 29.516 11.3359 29.521 11.333L29.52 11.3408C30.7892 10.6579 32.3784 11.0999 33.104 12.3564C33.843 13.6367 33.4037 15.2744 32.1235 16.0137C30.8505 16.7483 29.226 16.318 28.481 15.0547L28.4761 15.0508C28.4729 15.0453 28.4695 15.0397 28.4663 15.0342C27.7271 13.7539 26.0904 13.3155 24.8101 14.0547C24.7983 14.0615 24.7875 14.0702 24.7759 14.0771L24.7534 14.085L24.7544 14.083C23.4826 14.7787 21.8816 14.3361 21.1528 13.0742C20.4139 11.794 20.8524 10.1563 22.1323 9.41699ZM5.39013 3.64258C6.12939 2.36255 7.76713 1.92418 9.04736 2.66309C10.3202 3.39832 10.7595 5.02088 10.0376 6.29785L10.0386 6.30078C10.035 6.30687 10.0304 6.31322 10.0269 6.31934C9.28773 7.59959 9.72626 9.23822 11.0063 9.97754C11.0195 9.98515 11.0351 9.99068 11.0483 9.99805L11.063 10.0107H11.061C12.2988 10.7646 12.7152 12.372 11.9868 13.6338C11.2475 14.9139 9.60986 15.3523 8.32959 14.6133C7.08398 13.8939 6.63865 12.3261 7.29638 11.0625L7.31494 11.0088C7.32574 10.9911 7.33868 10.9741 7.34912 10.9561C7.73764 10.2829 7.79813 9.51214 7.58447 8.82422L7.57959 8.75977C7.57104 8.74558 7.56004 8.73169 7.55029 8.7168C7.34421 8.14029 6.94143 7.62995 6.36963 7.2998C6.35127 7.28922 6.33148 7.28061 6.31299 7.27051C6.30698 7.26611 6.30177 7.26055 6.29541 7.25684L6.30224 7.25391C5.07634 6.49616 4.66468 4.89922 5.39013 3.64258ZM1.93506 10.1514C2.39536 9.3544 3.41434 9.0818 4.21142 9.54199C5.00818 10.0022 5.28152 11.0204 4.82178 11.8174C4.3616 12.6144 3.34252 12.8877 2.54541 12.4277C1.7483 11.9675 1.47494 10.9485 1.93506 10.1514ZM21.7622 0C23.2404 0.000188872 24.4388 1.19854 24.439 2.67676C24.439 4.14629 23.2547 5.33722 21.7886 5.35156L21.7817 5.35449C21.7754 5.35445 21.7685 5.35449 21.7622 5.35449C20.284 5.35473 19.0855 6.55299 19.0854 8.03125C19.0854 8.04492 19.0882 8.05864 19.0884 8.07227L19.0835 8.0957L19.0815 8.09277C19.0486 9.54257 17.8654 10.7079 16.4077 10.708C14.9297 10.7076 13.7312 9.50931 13.731 8.03125C13.731 6.59139 14.8684 5.41964 16.2935 5.35938L16.3394 5.35059C16.3619 5.35117 16.385 5.35445 16.4077 5.35449C17.1854 5.35445 17.8836 5.02004 18.3726 4.49023L18.4253 4.4541C18.4333 4.43957 18.4397 4.42316 18.4478 4.40723C18.8439 3.94032 19.0844 3.33694 19.0845 2.67676C19.0845 2.65561 19.082 2.63431 19.0815 2.61328C19.0823 2.60575 19.0845 2.59833 19.0845 2.59082L19.0903 2.5957C19.1334 1.15507 20.3112 0.000231634 21.7622 0ZM26.9175 5.5C27.7146 5.03976 28.7346 5.3132 29.1948 6.11035C29.6548 6.90744 29.3815 7.92654 28.5845 8.38672C27.7874 8.8467 26.7684 8.57326 26.3081 7.77637C25.8482 6.97942 26.1208 5.9603 26.9175 5.5ZM14.3979 0.261719C15.3183 0.261904 16.0639 1.00837 16.064 1.92871C16.0637 2.84885 15.3181 3.59454 14.3979 3.59473C13.4778 3.59449 12.731 2.84882 12.731 1.92871C12.731 1.00841 13.4777 0.261955 14.3979 0.261719Z" fill="white"/>
                </svg>
              </div>
              <div class="hex-title">万联Agent平台</div>
              <div class="hex-subtitle">一站式智能体互联平台</div>
              <div class="hex-tags">
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>
                  快速接入
                </span>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                  稳定可靠
                </span>
                <span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
                  开放标准
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 中 → CNNIC 连接线 -->
        <div class="connector connector-mid" aria-hidden="true">
          <div class="connector-line" />
          <div class="connector-arrow" />
          <span class="connector-label">接入万联平台</span>
        </div>

        <!-- CNNIC -->
        <div class="eco-cnnic">
          <div class="hex-wrap hex-cnnic">
            <svg class="hex-svg" viewBox="0 0 200 220" aria-hidden="true">
              <defs>
                <linearGradient id="cnnicStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#38bdf8" />
                  <stop offset="100%" stop-color="#60a5fa" />
                </linearGradient>
                <radialGradient id="cnnicFill" cx="50%" cy="45%">
                  <stop offset="0%" stop-color="rgba(30, 55, 95, 0.95)" />
                  <stop offset="100%" stop-color="rgba(8, 18, 40, 0.98)" />
                </radialGradient>
                <filter id="cnnicGlow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="0" stdDeviation="9" flood-color="#38bdf8" flood-opacity="0.5"/>
                  <feDropShadow dx="0" dy="0" stdDeviation="20" flood-color="#60a5fa" flood-opacity="0.25"/>
                </filter>
              </defs>
              <polygon
                points="100,8 187,55 187,165 100,212 13,165 13,55"
                fill="url(#cnnicFill)"
                stroke="url(#cnnicStroke)"
                stroke-width="2"
                filter="url(#cnnicGlow)"
              />
            </svg>
            <div class="hex-content hex-content--cnnic">
              <div class="cnnic-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 21h18"/>
                  <path d="M5 21V7l7-4 7 4v14"/>
                  <path d="M8 21v-6h2v6"/>
                  <path d="M14 21v-6h2v6"/>
                  <path d="M10 11h4"/>
                </svg>
              </div>
              <div class="hex-title hex-title--cnnic">中国互联网<br>信息中心</div>
              <div class="hex-subtitle hex-subtitle--cnnic">互联网基础设施枢纽</div>
            </div>
          </div>
          <div class="cnnic-trust">
            <span class="trust-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
            </span>
            <div>
              <div class="trust-line1">国家级权威基础设施</div>
              <div class="trust-line2">安全 · 中立 · 可信</div>
            </div>
          </div>
        </div>

        <!-- CNNIC → 右侧 连接线 -->
        <div class="connector connector-right" aria-hidden="true">
          <div class="connector-line" />
          <div class="connector-arrow" />
          <span class="connector-label">触达</span>
        </div>

        <!-- 右侧：全网触达 -->
        <div class="eco-right">
          <div class="eco-reach-panel">
            <div class="eco-reach-head">
              <div class="eco-icon-wrap eco-icon--amber-flat">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                </svg>
              </div>
              <div>
                <div class="eco-card-title">全网触达</div>
                <div class="eco-card-desc">一站触达 · 真实覆盖 · 价值增长</div>
              </div>
            </div>

            <div class="eco-reach-card">
              <div class="eco-icon-wrap eco-icon--amber-flat">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zM8 11c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zM16 13c-1.03 0-2.36.29-3.57.79.64.71 1.07 1.6 1.07 2.71V19h6v-2.5c0-2.33-4.67-3.5-3.5-3.5z"/>
                </svg>
              </div>
              <div class="reach-body">
                <div class="reach-row">
                  <div class="reach-num">10亿+</div>
                  <div class="reach-label">网民</div>
                </div>
                <div class="reach-sub">中国互联网全量用户</div>
              </div>
            </div>

            <div class="eco-reach-card">
              <div class="eco-icon-wrap eco-icon--amber-flat">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10z"/>
                </svg>
              </div>
              <div class="reach-body">
                <div class="reach-row">
                  <div class="reach-num">1亿+</div>
                  <div class="reach-label">公司</div>
                </div>
                <div class="reach-sub">中国公司与企业客户</div>
              </div>
            </div>

            <div class="eco-reach-value">
              <div class="eco-value-title">价值直达全网生态</div>
              <ul class="eco-value-list">
                <li><span class="check" />真实用户覆盖，精准触达</li>
                <li><span class="check" />多元场景覆盖，高效转化</li>
                <li><span class="check" />数据驱动增长，效果可衡量</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部核心价值 -->
      <div class="eco-values">
        <div class="value-lead">
          <div class="value-lead-title">选择 <span>万联Agent平台</span> 的核心价值</div>
        </div>

        <div class="value-item">
          <div class="value-icon value-icon--blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <div class="value-text">
            <strong>权威背书</strong>
            <span>CNNIC官方合作<br>国家级平台保障</span>
          </div>
        </div>

        <div class="value-item">
          <div class="value-icon value-icon--cyan">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="2" y1="12" x2="22" y2="12"/>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
            </svg>
          </div>
          <div class="value-text">
            <strong>全网覆盖</strong>
            <span>10亿网民，1亿公司<br>全量生态触达</span>
          </div>
        </div>

        <div class="value-item">
          <div class="value-icon value-icon--purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="16 18 22 12 16 6"/>
              <polyline points="8 6 2 12 8 18"/>
              <line x1="14" y1="4" x2="10" y2="20"/>
            </svg>
          </div>
          <div class="value-text">
            <strong>标准开放</strong>
            <span>开放标准接口<br>接入简单快速</span>
          </div>
        </div>

        <div class="value-item">
          <div class="value-icon value-icon--green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <div class="value-text">
            <strong>安全可信</strong>
            <span>国家级安全体系<br>隐私保护优先</span>
          </div>
        </div>

        <div class="value-item">
          <div class="value-icon value-icon--amber">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m11 17 2 2a1 1 0 1 0 3-3"/>
              <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-1.41 0l-1.5-1.5a1 1 0 0 0-1.41 1.41l1.5 1.5a3 3 0 0 0 4.24 0l.88-.88"/>
            </svg>
          </div>
          <div class="value-text">
            <strong>生态共赢</strong>
            <span>多方协作共赢<br>生态持续繁荣</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// 纯展示型示意图，无需逻辑
</script>

<style scoped>
.eco-section {
  position: relative;
  padding: 80px 24px;
  overflow: hidden;
  background:
    radial-gradient(1000px 560px at 15% 10%, rgba(34, 50, 110, 0.28), transparent 60%),
    radial-gradient(900px 520px at 88% 20%, rgba(70, 35, 110, 0.28), transparent 58%),
    radial-gradient(700px 360px at 50% 60%, rgba(20, 55, 120, 0.18), transparent 55%),
    linear-gradient(180deg, #05070f 0%, #070b18 100%);
}

.eco-glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(360px 360px at 50% 46%, rgba(91, 140, 255, 0.14), transparent 70%),
    radial-gradient(280px 280px at 72% 44%, rgba(139, 107, 255, 0.12), transparent 70%);
  pointer-events: none;
}

.eco-inner {
  position: relative;
  max-width: 1320px;
  margin: 0 auto;
}

/* ===== 顶部标题 ===== */
.eco-header {
  text-align: center;
  margin-bottom: 48px;
}

.eco-title {
  margin: 0 0 12px;
  font-size: 34px;
  font-weight: 800;
  line-height: 1.25;
  color: #fff;
  letter-spacing: 0.4px;
}

.grad-text {
  background: linear-gradient(120deg, #5b8cff 0%, #a78bfa 55%, #c49aff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.eco-subtitle {
  margin: 0;
  font-size: 15px;
  color: var(--c-text-dim);
}

/* ===== 主示意图容器 ===== */
.eco-diagram {
  display: grid;
  grid-template-columns: minmax(280px, 1fr) 32px 300px 80px 210px 32px minmax(280px, 1fr);
  align-items: center;
  justify-content: center;
  gap: 0;
  margin: 0 auto 44px;
  width: 100%;
}

.eco-center,
.eco-cnnic {
  justify-self: center;
}

/* ===== 通用卡片 ===== */
.eco-card {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.015));
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 14px 16px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.eco-icon-wrap {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
}

.eco-icon-wrap svg {
  width: 20px;
  height: 20px;
}

.eco-icon--green { background: linear-gradient(135deg, rgba(52, 211, 153, 0.15), rgba(52, 211, 153, 0.05)); border: 1px solid rgba(52, 211, 153, 0.18); }
.eco-icon--cyan { background: linear-gradient(135deg, rgba(56, 189, 248, 0.15), rgba(56, 189, 248, 0.05)); border: 1px solid rgba(56, 189, 248, 0.18); }
.eco-icon--blue { background: linear-gradient(135deg, rgba(91, 140, 255, 0.15), rgba(91, 140, 255, 0.05)); border: 1px solid rgba(91, 140, 255, 0.18); }
.eco-icon--amber { background: linear-gradient(135deg, rgba(247, 183, 51, 0.14), rgba(247, 183, 51, 0.04)); border: 1px solid rgba(247, 183, 51, 0.16); }

/* 设计稿图标为纯色填充、无背景圆 */
.eco-icon--green-flat { background: transparent; border-color: transparent; color: #34d399; }
.eco-icon--blue-flat { background: transparent; border-color: transparent; color: #60a5fa; }
.eco-icon--amber-flat { background: transparent; border-color: transparent; color: #f7b733; }

.eco-card-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 3px;
}

.eco-card-desc {
  font-size: 12px;
  color: var(--c-text-dim);
  line-height: 1.45;
}

/* ===== 左侧列：加入方式大面板 ===== */
.eco-left {
  display: flex;
  flex-direction: column;
}

.eco-join-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  border-radius: 20px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.015));
  border: 1px solid rgba(52, 211, 153, 0.18);
  box-shadow:
    0 14px 44px rgba(0, 0, 0, 0.45),
    inset 0 0 0 1px rgba(52, 211, 153, 0.05),
    0 0 28px rgba(52, 211, 153, 0.08);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.eco-join-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.eco-join-head .eco-icon-wrap {
  width: 38px;
  height: 38px;
}

.eco-join-head .eco-icon-wrap svg {
  width: 22px;
  height: 22px;
}

.eco-join-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px;
  border-radius: 14px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01));
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}

.eco-join-card .eco-icon-wrap {
  width: 42px;
  height: 42px;
}

.eco-join-card .eco-icon-wrap svg {
  width: 24px;
  height: 24px;
}

.eco-btn {
  margin-top: 12px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: filter 0.2s ease, transform 0.2s ease;
  color: #fff;
}

.eco-btn:hover {
  filter: brightness(1.12);
  transform: translateY(-1px);
}

.eco-btn--primary {
  background: #10b981;
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.25);
}

.eco-btn--blue {
  background: #3b82f6;
  box-shadow: 0 6px 18px rgba(59, 130, 246, 0.25);
}

.eco-footnote {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--c-text-dim);
  margin-top: 2px;
}

.eco-footnote svg {
  width: 14px;
  height: 14px;
  color: #f7b733;
  flex: 0 0 auto;
}

/* ===== 连接线与箭头 ===== */
.connector {
  position: relative;
  display: flex;
  align-items: center;
  height: 2px;
}

.connector-line {
  flex: 1;
  height: 2px;
  background: linear-gradient(90deg, rgba(91, 140, 255, 0.25), rgba(139, 107, 255, 0.65), rgba(91, 140, 255, 0.25));
  box-shadow: 0 0 12px rgba(91, 140, 255, 0.35);
  border-radius: 2px;
}

.connector-arrow {
  width: 0;
  height: 0;
  border-top: 5px solid transparent;
  border-bottom: 5px solid transparent;
  border-left: 7px solid rgba(139, 107, 255, 0.9);
  margin-left: -1px;
  filter: drop-shadow(0 0 5px rgba(139, 107, 255, 0.6));
}

.connector-mid .connector-line,
.connector-right .connector-line {
  background: linear-gradient(90deg, rgba(56, 189, 248, 0.25), rgba(96, 165, 250, 0.65), rgba(56, 189, 248, 0.25));
  box-shadow: 0 0 12px rgba(56, 189, 248, 0.35);
}

.connector-mid .connector-arrow,
.connector-right .connector-arrow {
  border-left-color: rgba(96, 165, 250, 0.9);
  filter: drop-shadow(0 0 5px rgba(96, 165, 250, 0.6));
}

.connector-label {
  position: absolute;
  top: -22px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 11px;
  color: #9bb8ff;
  white-space: nowrap;
  text-shadow: 0 0 8px rgba(91, 140, 255, 0.4);
}

/* ===== 六边形 ===== */
.hex-wrap {
  position: relative;
  display: grid;
  place-items: center;
}

.hex-svg {
  width: 100%;
  height: auto;
  display: block;
}

.hex-content {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 18% 14%;
}

.hex-platform {
  width: 300px;
}

.hex-logo {
  width: 66px;
  height: 66px;
  margin-bottom: 12px;
}

.hex-logo svg {
  width: 100%;
  height: 100%;
}

.hex-title {
  font-size: 18px;
  font-weight: 800;
  color: #fff;
  letter-spacing: 0.5px;
  margin-bottom: 3px;
}

.hex-subtitle {
  font-size: 11px;
  color: var(--c-text-dim);
  margin-bottom: 10px;
}

.hex-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  justify-content: center;
}

.hex-tags span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 9.5px;
  color: #a9c3ff;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(91, 140, 255, 0.12);
  border: 1px solid rgba(91, 140, 255, 0.22);
}

.hex-tags span svg {
  width: 10px;
  height: 10px;
}

/* ===== CNNIC ===== */
.hex-cnnic {
  width: 220px;
}

.hex-content--cnnic {
  padding: 22% 12% 18%;
}

.cnnic-icon {
  width: 44px;
  height: 44px;
  color: #7dd3fc;
  margin-bottom: 10px;
}

.cnnic-icon svg {
  width: 100%;
  height: 100%;
}

.hex-title--cnnic {
  font-size: 16px;
  line-height: 1.35;
  margin-bottom: 5px;
}

.hex-subtitle--cnnic {
  font-size: 10px;
  margin-bottom: 0;
}

.cnnic-trust {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-bottom: 14px;
  width: 220px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: linear-gradient(180deg, rgba(56, 189, 248, 0.1), rgba(56, 189, 248, 0.03));
  border: 1px solid rgba(56, 189, 248, 0.18);
  border-radius: 12px;
  font-size: 11px;
  color: #bfe6ff;
}

.trust-icon {
  flex: 0 0 auto;
  width: 22px;
  height: 22px;
  color: #7dd3fc;
}

.trust-icon svg {
  width: 100%;
  height: 100%;
}

.trust-line1 {
  font-weight: 700;
  color: #fff;
  margin-bottom: 1px;
}

.trust-line2 {
  color: #8ecfff;
}

.eco-cnnic {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* ===== 右侧列：全网触达大面板 ===== */
.eco-right {
  display: flex;
  flex-direction: column;
}

.eco-reach-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  border-radius: 20px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.015));
  border: 1px solid rgba(247, 183, 51, 0.2);
  box-shadow:
    0 14px 44px rgba(0, 0, 0, 0.45),
    inset 0 0 0 1px rgba(247, 183, 51, 0.05),
    0 0 28px rgba(247, 183, 51, 0.08);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.eco-reach-head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.eco-reach-head .eco-icon-wrap {
  width: 38px;
  height: 38px;
}

.eco-reach-head .eco-icon-wrap svg {
  width: 22px;
  height: 22px;
}

.eco-reach-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: 14px;
  background: linear-gradient(180deg, rgba(247, 183, 51, 0.08), rgba(247, 183, 51, 0.02));
  border: 1px solid rgba(247, 183, 51, 0.12);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}

.eco-reach-card .eco-icon-wrap {
  width: 46px;
  height: 46px;
}

.eco-reach-card .eco-icon-wrap svg {
  width: 26px;
  height: 26px;
}

.reach-body {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.reach-row {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.reach-num {
  font-size: 32px;
  font-weight: 800;
  background: linear-gradient(120deg, #f7b733, #ffde8a);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1;
}

.reach-label {
  font-size: 15px;
  font-weight: 700;
  color: #fff;
}

.reach-sub {
  font-size: 11.5px;
  color: var(--c-text-dim);
}

.eco-reach-value {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(247, 183, 51, 0.08), rgba(247, 183, 51, 0.02));
  border: 1px solid rgba(247, 183, 51, 0.12);
}

.eco-value-title {
  font-size: 13px;
  font-weight: 700;
  color: #ffe7a8;
}

.eco-value-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.eco-value-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  color: var(--c-text-dim);
}

.check {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: rgba(52, 211, 153, 0.18);
  border: 1px solid rgba(52, 211, 153, 0.35);
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}

.check::after {
  content: '';
  width: 5px;
  height: 8px;
  border: solid #34d399;
  border-width: 0 1.5px 1.5px 0;
  transform: rotate(45deg) translate(-1px, -1px);
}

/* ===== 底部核心价值 ===== */
.eco-values {
  display: grid;
  grid-template-columns: 150px repeat(5, 1fr);
  gap: 16px;
  align-items: stretch;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.015));
  border: 1px solid var(--c-border);
  border-radius: 18px;
  padding: 22px 24px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.value-lead {
  display: flex;
  align-items: center;
  border-right: 1px solid var(--c-border);
  padding-right: 16px;
}

.value-lead-title {
  font-size: 15px;
  font-weight: 800;
  color: #fff;
  line-height: 1.35;
  white-space: nowrap;
}

.value-lead-title span {
  background: var(--c-grad);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.value-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.value-icon {
  flex: 0 0 auto;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
}

.value-icon svg {
  width: 18px;
  height: 18px;
}

.value-icon--blue { background: linear-gradient(135deg, rgba(91, 140, 255, 0.22), rgba(91, 140, 255, 0.06)); border: 1px solid rgba(91, 140, 255, 0.22); }
.value-icon--cyan { background: linear-gradient(135deg, rgba(56, 189, 248, 0.22), rgba(56, 189, 248, 0.06)); border: 1px solid rgba(56, 189, 248, 0.22); }
.value-icon--purple { background: linear-gradient(135deg, rgba(167, 139, 250, 0.22), rgba(167, 139, 250, 0.06)); border: 1px solid rgba(167, 139, 250, 0.22); }
.value-icon--green { background: linear-gradient(135deg, rgba(52, 211, 153, 0.2), rgba(52, 211, 153, 0.05)); border: 1px solid rgba(52, 211, 153, 0.2); }
.value-icon--amber { background: linear-gradient(135deg, rgba(247, 183, 51, 0.2), rgba(247, 183, 51, 0.05)); border: 1px solid rgba(247, 183, 251, 0.2); }

.value-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.value-text strong {
  font-size: 13px;
  font-weight: 700;
  color: #fff;
}

.value-text span {
  font-size: 10.5px;
  color: var(--c-text-dim);
  line-height: 1.4;
}

/* ===== 响应式 ===== */
@media (max-width: 1280px) {
  .eco-diagram {
    grid-template-columns: minmax(240px, 1fr) 28px 270px 60px 190px 28px minmax(240px, 1fr);
  }

  .hex-platform {
    width: 270px;
  }

  .hex-cnnic {
    width: 190px;
  }
}

@media (max-width: 1120px) {
  .eco-diagram {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .connector {
    display: none;
  }

  .eco-center,
  .eco-cnnic {
    justify-self: center;
  }

  .eco-left,
  .eco-right {
    max-width: 420px;
    width: 100%;
    margin: 0 auto;
  }

  .eco-values {
    grid-template-columns: repeat(3, 1fr);
  }

  .value-lead {
    grid-column: 1 / -1;
    border-right: none;
    border-bottom: 1px solid var(--c-border);
    padding: 0 0 14px;
    text-align: center;
    justify-content: center;
  }

  .value-lead-title {
    white-space: normal;
  }
}

@media (max-width: 720px) {
  .eco-title {
    font-size: 26px;
  }

  .eco-diagram {
    gap: 22px;
  }

  .hex-platform {
    width: 180px;
  }

  .hex-title {
    font-size: 15px;
  }

  .hex-cnnic {
    width: 150px;
  }

  .hex-title--cnnic {
    font-size: 13px;
  }

  .eco-values {
    grid-template-columns: repeat(2, 1fr);
    gap: 18px 12px;
    padding: 18px;
  }

  .value-lead {
    grid-column: 1 / -1;
  }

  .value-item {
    flex-direction: column;
    text-align: center;
    gap: 8px;
  }
}

@media (max-width: 420px) {
  .eco-title {
    font-size: 22px;
  }

  .eco-values {
    grid-template-columns: 1fr;
  }
}
</style>
