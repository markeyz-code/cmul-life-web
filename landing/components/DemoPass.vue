<script setup lang="ts">
const config = useRuntimeConfig();
const appUrl = computed(() => String(config.public.appUrl || '').replace(/\/$/, ''));
</script>

<template>
  <section id="demo" class="demo-section" aria-labelledby="demo-heading">
    <div class="wrap demo-layout">
      <div class="demo-copy reveal">
        <span class="section-label">Try the sample</span>
        <h2 id="demo-heading">Demo pass</h2>
        <p>
          Use the seeded account in the existing CMUL Life app. This landing page has no account system of its own.
        </p>
        <div class="demo-note">
          <strong class="mono">Before public deployment</strong>
          <span>Disable the seeded demo account before any public deployment.</span>
        </div>
      </div>

      <div class="badge-stage reveal">
        <div class="badge-rig ambient">
          <svg class="lanyard" viewBox="0 0 220 180" role="img" aria-label="Dark green lanyard holding a demo ID badge">
            <path d="M30 0C48 52 78 92 110 116C142 92 172 52 190 0" fill="none" stroke="var(--outline)" stroke-width="17" />
            <path d="M30 0C48 52 78 92 110 116C142 92 172 52 190 0" fill="none" stroke="var(--deep-green)" stroke-width="10" />
            <path d="M38 0C56 48 82 84 110 104C138 84 164 48 182 0" fill="none" stroke="var(--lime)" stroke-width="3" />
          </svg>
          <div class="badge-clip" aria-hidden="true" />
          <article class="badge">
            <div class="badge-head mono">
              <span>CMUL LIFE</span>
              <span>Demo pass</span>
            </div>
            <div class="badge-person">
              <svg class="avatar" viewBox="0 0 160 160" role="img" aria-label="Illustrated portrait of Demo Player">
                <circle cx="80" cy="80" r="74" fill="var(--deep-green)" stroke="var(--outline)" stroke-width="6" />
                <circle cx="80" cy="73" r="37" fill="#74452C" stroke="var(--outline)" stroke-width="5" />
                <path d="M43 70C42 38 58 22 81 22C106 22 120 41 117 69C96 63 68 62 43 70Z" fill="#241D17" stroke="var(--outline)" stroke-width="5" />
                <circle cx="65" cy="77" r="4" fill="var(--outline)" />
                <circle cx="95" cy="77" r="4" fill="var(--outline)" />
                <path d="M68 91c8 7 17 7 25 0" fill="none" stroke="var(--outline)" stroke-width="4" stroke-linecap="round" />
                <path d="M41 157c2-37 18-53 39-53 22 0 38 16 40 53z" fill="#FFFDF7" stroke="var(--outline)" stroke-width="5" />
                <path d="M66 111l14 20 14-20" fill="none" stroke="var(--deep-green)" stroke-width="6" />
              </svg>
            </div>
            <h3>Demo Player</h3>
            <dl class="credentials">
              <div>
                <dt class="mono">Email</dt>
                <dd>student@cmul.life</dd>
              </div>
              <div>
                <dt class="mono">Password</dt>
                <dd>CampusLife2026!</dd>
              </div>
            </dl>
            <svg class="barcode" viewBox="0 0 320 48" role="img" aria-label="Sample barcode for the demo pass">
              <g fill="var(--outline)">
                <rect x="0" y="0" width="4" height="40" />
                <rect x="8" y="0" width="2" height="40" />
                <rect x="14" y="0" width="6" height="40" />
                <rect x="24" y="0" width="2" height="40" />
                <rect x="30" y="0" width="4" height="40" />
                <rect x="40" y="0" width="8" height="40" />
                <rect x="52" y="0" width="2" height="40" />
                <rect x="58" y="0" width="4" height="40" />
                <rect x="68" y="0" width="2" height="40" />
                <rect x="74" y="0" width="7" height="40" />
                <rect x="86" y="0" width="3" height="40" />
                <rect x="93" y="0" width="2" height="40" />
                <rect x="100" y="0" width="6" height="40" />
                <rect x="111" y="0" width="2" height="40" />
                <rect x="118" y="0" width="4" height="40" />
                <rect x="127" y="0" width="7" height="40" />
                <rect x="139" y="0" width="2" height="40" />
                <rect x="145" y="0" width="5" height="40" />
                <rect x="156" y="0" width="2" height="40" />
                <rect x="162" y="0" width="7" height="40" />
                <rect x="174" y="0" width="2" height="40" />
                <rect x="180" y="0" width="4" height="40" />
                <rect x="190" y="0" width="8" height="40" />
                <rect x="202" y="0" width="2" height="40" />
                <rect x="208" y="0" width="4" height="40" />
                <rect x="218" y="0" width="6" height="40" />
                <rect x="229" y="0" width="2" height="40" />
                <rect x="235" y="0" width="4" height="40" />
                <rect x="245" y="0" width="7" height="40" />
                <rect x="257" y="0" width="2" height="40" />
                <rect x="263" y="0" width="4" height="40" />
                <rect x="273" y="0" width="6" height="40" />
                <rect x="284" y="0" width="2" height="40" />
                <rect x="290" y="0" width="4" height="40" />
                <rect x="300" y="0" width="7" height="40" />
                <rect x="312" y="0" width="2" height="40" />
              </g>
              <text x="160" y="48" text-anchor="middle" font-family="Space Mono, monospace" font-size="7" letter-spacing="2" fill="var(--ink)">SAMPLE · DEMO · 2026</text>
            </svg>
            <a class="login-button" :href="`${appUrl}/login`">Open demo login</a>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.demo-section {
  position: relative;
  padding: 100px 0 90px;
  background-color: #f1e4c9;
  background-image:
    linear-gradient(135deg, rgba(255, 255, 255, 0.36) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.36) 50%, rgba(255, 255, 255, 0.36) 75%, transparent 75%);
  background-size: 34px 34px;
  color: var(--ink);
  overflow: hidden;
}
.demo-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(36px, 7vw, 110px);
  align-items: start;
}
.demo-copy {
  padding-top: 28px;
}
.section-label {
  display: inline-block;
  margin-bottom: 18px;
  font-family: 'Space Mono', monospace;
  font-size: 0.63rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--deep-green);
}
.demo-copy h2 {
  font-size: clamp(3rem, 6vw, 5.5rem);
  line-height: 0.9;
  letter-spacing: -0.07em;
}
.demo-copy > p {
  max-width: 400px;
  margin-top: 22px;
  color: #3e4d42;
  font-size: 1.04rem;
}
.demo-note {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 430px;
  margin-top: 30px;
  padding: 14px 16px;
  border: 3px solid var(--outline);
  border-radius: 10px;
  background: var(--yellow);
  box-shadow: 4px 4px 0 var(--outline);
  font-size: 0.82rem;
  line-height: 1.35;
}
.demo-note strong {
  font-size: 0.55rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.badge-stage {
  display: flex;
  justify-content: center;
  padding-top: 4px;
}
.badge-rig {
  position: relative;
  width: min(100%, 400px);
  padding-top: 118px;
  transform-origin: 50% 0;
  animation: badge-swing 5.2s ease-in-out infinite;
}
.lanyard {
  position: absolute;
  top: 0;
  left: 50%;
  width: 220px;
  height: 180px;
  transform: translateX(-50%);
}
.badge-clip {
  position: absolute;
  top: 110px;
  left: 50%;
  z-index: 2;
  width: 38px;
  height: 34px;
  transform: translateX(-50%);
  border: 4px solid var(--outline);
  border-radius: 8px;
  background: #b7beba;
  box-shadow: 3px 3px 0 rgba(10, 26, 21, 0.3);
}
.badge {
  position: relative;
  overflow: hidden;
  padding: 18px 22px 20px;
  border: var(--border);
  border-radius: 18px;
  background: var(--paper);
  box-shadow: 8px 8px 0 var(--outline);
  text-align: center;
}
.badge-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 3px solid var(--ink);
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  text-align: left;
}
.badge-head span:last-child {
  color: var(--orange);
}
.badge-person {
  display: flex;
  justify-content: center;
  padding: 16px 0 8px;
}
.avatar {
  width: 124px;
  height: 124px;
}
.badge h3 {
  font-size: 1.85rem;
  line-height: 1;
  letter-spacing: -0.055em;
}
.credentials {
  display: grid;
  gap: 8px;
  margin: 16px 0 17px;
  text-align: left;
}
.credentials > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 11px;
  border: 2px solid var(--outline);
  border-radius: 8px;
  background: #e9e1d1;
}
.credentials dt {
  font-size: 0.5rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: #5a655b;
}
.credentials dd {
  margin: 0;
  font-family: 'Space Mono', monospace;
  font-size: 0.7rem;
  font-weight: 700;
  overflow-wrap: anywhere;
  text-align: right;
}
.barcode {
  width: 100%;
  height: auto;
  margin: 2px 0 16px;
}
.login-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 44px;
  border: 3px solid var(--outline);
  border-radius: 999px;
  background: var(--lime);
  color: var(--ink);
  font-family: 'Space Mono', monospace;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-decoration: none;
  text-transform: uppercase;
  box-shadow: 4px 4px 0 var(--outline);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.login-button:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 var(--outline);
}
@keyframes badge-swing {
  0%, 100% { transform: rotate(-1.6deg); }
  50% { transform: rotate(1.8deg); }
}
@media (max-width: 860px) {
  .demo-layout {
    grid-template-columns: 1fr;
  }
  .demo-copy {
    padding-top: 0;
  }
  .badge-stage {
    padding-top: 30px;
  }
}
@media (max-width: 560px) {
  .demo-section {
    padding: 76px 0 70px;
  }
  .badge-rig {
    padding-top: 98px;
  }
  .lanyard {
    width: 180px;
    height: 147px;
  }
  .badge-clip {
    top: 93px;
    width: 32px;
    height: 28px;
  }
  .badge {
    padding: 15px 14px 16px;
    box-shadow: 5px 5px 0 var(--outline);
  }
  .badge-head {
    font-size: 0.5rem;
  }
  .avatar {
    width: 104px;
    height: 104px;
  }
  .badge h3 {
    font-size: 1.55rem;
  }
  .credentials > div {
    flex-direction: column;
    align-items: flex-start;
    gap: 3px;
  }
  .credentials dd {
    text-align: left;
  }
  .login-button {
    min-height: 44px;
  }
}
</style>
