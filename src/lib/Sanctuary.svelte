<script>
  const guardOutline =
    "M20.7 30.1 24.2 25h15.6l3.5 5.1h-2.6L38.5 28h-13l-2.2 2.1Z";
</script>

<canvas class="ash-trail" aria-hidden="true" width="1" height="1"></canvas>
<svg class="die" aria-hidden="true">
  <defs>
    <linearGradient id="pillar">
      <stop stop-color="#87929a" stop-opacity=".38" />
      <stop offset=".045" stop-color="#384046" stop-opacity=".54" />
      <stop offset=".34" stop-color="#14181c" stop-opacity=".76" />
      <stop offset="1" stop-color="#030506" stop-opacity=".94" />
    </linearGradient>
    <radialGradient id="nave-haze">
      <stop stop-color="#9da7ad" stop-opacity=".22" />
      <stop offset="1" stop-color="#97a6b0" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="blade-trace" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#be0024" stop-opacity="0" />
      <stop offset=".52" stop-color="#ec1033" stop-opacity=".72" />
      <stop offset=".93" stop-color="#ff372c" />
      <stop offset="1" stop-color="#ffad70" />
    </linearGradient>
    <radialGradient id="ember-halo">
      <stop stop-color="#ff7134" />
      <stop offset=".28" stop-color="#fb2132" stop-opacity=".81" />
      <stop offset="1" stop-color="#ed002c" stop-opacity="0" />
    </radialGradient>
    <clipPath id="stone-line">
      <rect x="10" y="-40" width="44" height="132" />
    </clipPath>
    <clipPath id="guard-heat">
      <rect
        x="-11.3"
        y="23"
        width="22.6"
        height="10"
        transform="translate(32 0)"
      />
    </clipPath>
    <linearGradient id="silver-guard" x1="0" y1="0" x2=".15" y2="1">
      <stop stop-color="#eff7fd" /><stop offset=".3" stop-color="#b3c1ca" />
      <stop offset=".76" stop-color="#6d7f89" /><stop
        offset="1"
        stop-color="#34424d"
      />
    </linearGradient>
    <!-- At phone size the blade is only 6–7 CSS pixels across. -->
    <linearGradient id="mobile-steel">
      <stop stop-color="#9caeb8" />
      <stop offset=".14" stop-color="#5c6e77" />
      <stop offset=".48" stop-color="#384954" />
      <stop offset=".51" stop-color="#9eafb6" />
      <stop offset="1" stop-color="#f3faff" />
    </linearGradient>
    <linearGradient id="mobile-copper" x1="0" y1="1" x2="1" y2="0">
      <stop stop-color="#62141c" />
      <stop offset=".36" stop-color="#b73638" />
      <stop offset=".79" stop-color="#ed6454" />
      <stop offset="1" stop-color="#96252e" />
    </linearGradient>
    <linearGradient id="leather">
      <stop stop-color="#272a2f" />
      <stop offset=".22" stop-color="#484c51" />
      <stop offset=".64" stop-color="#898e92" />
      <stop offset=".91" stop-color="#484c51" />
      <stop offset="1" stop-color="#272a2f" />
    </linearGradient>
    <linearGradient id="hilt-steel">
      <stop stop-color="#9eaaad" />
      <stop offset=".22" stop-color="#252d31" />
      <stop offset=".54" stop-color="#a4b0b6" />
      <stop offset=".65" stop-color="#f0f5f4" />
      <stop offset="1" stop-color="#34424a" />
    </linearGradient>
    <linearGradient id="steel">
      <stop stop-color="#e5ecea" />
      <stop offset=".1" stop-color="#515d62" />
      <stop offset=".43" stop-color="#748086" />
      <stop offset=".5" stop-color="#e3e5df" />
      <stop offset=".54" stop-color="#b5c0c3" />
      <stop offset=".86" stop-color="#839196" />
      <stop offset=".92" stop-color="#47565b" />
      <stop offset="1" stop-color="#e4eae6" />
    </linearGradient>
    <linearGradient id="copper" x1="0" y1="1" x2="1" y2="0">
      <stop stop-color="#55131e" />
      <stop offset=".36" stop-color="#a52734" />
      <stop offset=".79" stop-color="#dc5356" />
      <stop offset="1" stop-color="#741b29" />
    </linearGradient>
    <linearGradient id="shaft" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#cfdee3" stop-opacity="0" />
      <stop offset=".36" stop-color="#d7e8ee" />
      <stop offset=".92" stop-color="#d2e4ed" />
      <stop offset="1" stop-color="#a0c3df" stop-opacity="0" />
    </linearGradient>
    <radialGradient id="ash-light">
      <stop stop-color="#dce6ee" stop-opacity=".57" />
      <stop offset=".46" stop-color="#90a4ad" stop-opacity=".24" />
      <stop offset="1" stop-color="#90a4ad" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="contact">
      <stop stop-color="#020303" /><stop
        offset="1"
        stop-color="#020303"
        stop-opacity="0"
      />
    </radialGradient>
  </defs>
  <g class="world">
    <g class="sword-depth">
      <g class="mark">
        <g class="sanctuary">
          <g transform="translate(32 92) scale(.6383)">
            <g class="nave">
              <ellipse
                cy="-110"
                rx="590"
                ry="360"
                fill="url(#nave-haze)"
                opacity=".66"
              />
              {#each [-1, 1] as side}
                <g transform={`scale(${side} 1)`}>
                  {#each [132, 159, 198, 257, 354, 530] as x, i}
                    {@const base = -112 + i * 14}
                    <g opacity={0.14 + i * 0.069}>
                      <path d={`M${x} ${base}v-780h920v780Z`} fill="#030506" />
                      <rect
                        {x}
                        y={base - 780}
                        width={x * 0.21}
                        height="780"
                        fill="url(#pillar)"
                      />
                    </g>
                  {/each}
                </g>
              {/each}
              <ellipse
                cy="-64"
                rx="700"
                ry="83"
                fill="url(#nave-haze)"
                opacity=".74"
              />
            </g>
            <ellipse
              cy="-15"
              rx="75"
              ry="166"
              fill="url(#ash-light)"
              opacity=".24"
            />
            <g class="spotlight" fill="url(#shaft)">
              {#each Array(25) as _, i}
                {@const offset = (i - 12) * 0.88}
                <path
                  opacity={0.008 + 0.014 * Math.cos((i - 12) * 1.3) ** 2}
                  d={`M${155 + offset} -500h8L${21 + offset * 3} 0h-58Z`}
                />
              {/each}
            </g>
            <image
              href="/nave-slate.webp"
              x="-480"
              y="-100"
              width="960"
              height="200"
            />
            <g class="stone-light">
              <ellipse rx="178" ry="28" fill="url(#ash-light)" opacity=".24" />
            </g>
            <image
              class="mist-back"
              href="/nave-mist.webp"
              x="-670"
              y="-160"
              width="1340"
              height="196"
              preserveAspectRatio="none"
              opacity=".38"
            />
            <g class="grit" opacity=".46"></g>
            <g class="fracture">
              <ellipse cx="-11" cy="1" rx="40" ry="3" fill="url(#contact)" />
              <defs><path id="fissures" class="cracks" /></defs>
              <use href="#fissures" y="1.2" fill="#b2bbc0" opacity=".32" />
              <use href="#fissures" fill="#070809" />
              <g
                class="lit-cracks"
                opacity="0"
                fill="none"
                stroke="#ff6037"
                stroke-width=".8"
                stroke-dasharray="1 1"
              ></g>
              <ellipse rx="22" ry="4" fill="url(#contact)" />
            </g>
          </g>
        </g>
        <g clip-path="url(#stone-line)">
          <g class="steel" fill="url(#steel)">
            <path
              class="pommel"
              fill="url(#hilt-steel)"
              d="M30 0h4l.6 2-1.3 2h-2.6l-1.3-2Z"
            />
            <path class="grip" fill="url(#leather)" d="M30.6 4h2.8v22h-2.8Z" />
            <!-- Wider spacing keeps the wrap readable on a three-pixel grip. -->
            <g class="mobile-wrap" fill="url(#mobile-steel)">
              <rect x="30.47" y="4" width="3.06" height="1" />
              {#each Array(6) as _, i}
                <g transform={`translate(30.6 ${7.5 + i * 3.1})`}>
                  <path d="M0 0 2.8-1" stroke="#22252a" stroke-width=".62" />
                  <path
                    d="M0 .52 2.8-.48"
                    stroke="#c5c9ca"
                    stroke-width=".35"
                    opacity=".8"
                  />
                </g>
              {/each}
              <rect x="30.47" y="24" width="3.06" height="1" />
            </g>
            <g class="hilt-detail" fill="none">
              <path
                fill="#e6eaed"
                opacity=".55"
                d="M29.4 2 30 0h4l.6 2-.95-1.36h-3.28Z"
              />
              <path
                fill="#121820"
                opacity=".5"
                d="M29.4 2 30.8 3.3h2.4L34.6 2l-1.3 2h-2.6Z"
              />
              {#each Array(11) as _, i}
                <g transform={`translate(30.6 ${6.14 + i * 1.82})`}>
                  <path d="M0 0 2.8-.96" stroke="#17191e" stroke-width=".32" />
                  <path
                    d="M0 .23 2.8-.73"
                    stroke="#c5c9ca"
                    stroke-width=".14"
                    opacity=".68"
                  />
                </g>
              {/each}
              <path
                d="M31 7.4l.84-.28m.36 4.58.92-.31m-2.2 3.55.61-.21m.34 6.67 1.2-.41"
                stroke="#dbdee0"
                stroke-width=".12"
                opacity=".45"
              />
              {#each [4, 24.24] as y}
                <rect
                  x="30.47"
                  {y}
                  width="3.06"
                  height=".76"
                  fill="url(#hilt-steel)"
                  stroke="#202328"
                  stroke-width=".1"
                />
              {/each}
            </g>
            <path d="M28.8 27.5h6.4l-.65 59.4L32 101l-2.55-14.1Z" />
            <path fill="#26343d" d="M31.36 30h1.28L32 82Z" />
            <ellipse
              class="blade-reflection"
              cx="34"
              cy="38"
              rx="2.55"
              ry="39"
              fill="url(#ash-light)"
              opacity=".32"
            />
            <g
              class="blade-wear"
              fill="none"
              stroke="#edf2f3"
              stroke-width=".09"
              opacity=".24"
            >
              <path
                d="M29.2 34.8l.84-.4m3.01 7.8 1.5-.59M29.5 56l.75-.38m3.34 13.6.91-.56M30 79l.43-.26"
              />
            </g>
            <path fill="url(#silver-guard)" d={guardOutline} />
            <g class="crossguard" clip-path="url(#guard-heat)">
              <path class="guard-face" fill="url(#copper)" d={guardOutline} />
              <path
                class="guard-rim"
                stroke="#ffd8be"
                stroke-width=".22"
                opacity=".65"
                d="M24.2 25h15.6"
              />
              <path
                class="guard-detail"
                fill="#390812"
                opacity=".4"
                d="M20.7 30.1 25.25 27.5h13.5l4.55 2.6h-2.6L38.5 28h-13l-2.2 2.1Z"
              />
              <path
                class="guard-detail"
                fill="#e6dfd8"
                opacity=".48"
                d="M25 25h.8l-.6.29Zm3.6 2.9.7-.24.35.24Zm7.1-2.9h1.15l-.52.23Zm4.4.5.68.98-.54-.42Z"
              />
            </g>
          </g>
        </g>
        <g class="chips" transform="translate(32 92) scale(.6383)"></g>
        <image
          class="mist-front"
          href="/nave-mist.webp"
          x="-300"
          y="35"
          width="650"
          height="76"
          preserveAspectRatio="none"
          opacity=".26"
        />
      </g>
      <g class="energy">
        <g class="blade-trace" fill="url(#blade-trace)" opacity="0">
          <rect x="-1.8" y="-1" width="3.6" height="1" opacity=".2" />
          <rect x="-.96" y="-1" width="1.92" height="1" opacity=".45" />
          <rect x="-.46" y="-1" width=".92" height="1" />
        </g>
        <circle class="ember-halo" fill="url(#ember-halo)" r="1" opacity="0" />
      </g>
    </g>
  </g>
  <circle class="glint" r="4.5" />
</svg>

<style>
  .mobile-wrap {
    display: none;
  }
  @media (max-width: 760px) {
    .steel,
    .pommel {
      fill: url(#mobile-steel);
    }
    .mobile-wrap {
      display: inline;
    }
    .hilt-detail,
    .blade-wear,
    .guard-detail {
      display: none;
    }
    .blade-reflection {
      opacity: 0.55;
    }
    .guard-face {
      fill: url(#mobile-copper);
    }
    .guard-rim {
      stroke-width: 0.4;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .mist-back {
      animation: drift 28s ease-in-out -9s infinite alternate;
    }
    .mist-front {
      animation: drift 19s ease-in-out -5s infinite alternate-reverse;
    }
    @keyframes drift {
      from {
        transform: translateX(-145px);
      }
      to {
        transform: translateX(145px);
      }
    }
  }
</style>
