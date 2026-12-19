<template>
  <section class="hazard-section" aria-labelledby="hazard-heading">
    <div class="wrap">
      <div class="hazard-frame reveal">
        <div class="hazard-card" role="note">
          <svg class="warning-triangle" viewBox="0 0 76 70" role="img" aria-label="Warning triangle">
            <path d="M38 5L72 64H4z" fill="var(--ink)" stroke="var(--outline)" stroke-width="4" stroke-linejoin="round" />
            <path d="M38 24v20" stroke="var(--yellow)" stroke-width="7" stroke-linecap="round" />
            <circle cx="38" cy="54" r="4" fill="var(--yellow)" />
          </svg>
          <div class="hazard-copy">
            <h2 id="hazard-heading" class="mono">Unofficial educational project</h2>
            <p>
              CMUL Life is not endorsed by CMUL or LUTH. Map routes, fees, timetables, cases and procedures are editable
              sample data. Verify everything with official sources. No real patient data. In an emergency, go to the
              nearest emergency unit.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hazard-section {
  padding: 86px 0 96px;
  background: var(--ink);
}
.hazard-frame {
  padding: 12px;
  background: repeating-linear-gradient(-45deg, var(--yellow) 0 13px, var(--outline) 13px 26px);
  border-radius: 18px;
  transform: rotate(-0.35deg);
}
.hazard-card {
  display: flex;
  align-items: center;
  gap: clamp(18px, 3vw, 34px);
  padding: clamp(24px, 4vw, 40px);
  background: var(--yellow);
  border: 4px solid var(--outline);
  border-radius: 8px;
  color: var(--ink);
}
.warning-triangle {
  flex: 0 0 auto;
  width: clamp(58px, 7vw, 82px);
  height: auto;
}
.hazard-copy h2 {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
}
.hazard-copy p {
  max-width: 900px;
  margin-top: 10px;
  font-size: clamp(0.92rem, 1.5vw, 1.12rem);
  font-weight: 500;
  line-height: 1.48;
}
@media (max-width: 560px) {
  .hazard-section {
    padding: 68px 0 74px;
  }
  .hazard-frame {
    padding: 8px;
    border-radius: 12px;
    transform: rotate(0);
  }
  .hazard-card {
    align-items: flex-start;
    gap: 14px;
    padding: 18px 14px;
  }
  .warning-triangle {
    width: 46px;
  }
  .hazard-copy p {
    font-size: 0.86rem;
  }
}
</style>
