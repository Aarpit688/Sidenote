// A static illustration. It never reads an audio device.
export function Waveform() {
  return (
    <svg className="wave" viewBox="0 0 600 240" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="ink">
          <stop stopColor="#e36426" stopOpacity="0" />
          <stop offset=".35" stopColor="#fc7529" />
          <stop offset=".72" stopColor="#ffcd87" />
          <stop offset="1" stopColor="#fb6427" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#ink)" strokeWidth="1.1">
        {Array.from({ length: 48 }, (_, i) => {
          const t = i / 47
          const y = 150 - 65 * t
          return <path key={i} opacity={0.4 + t * 0.48}
            d={`M0 ${y} C125 ${y - 95*t} 155 ${230-180*t} 258 ${125+60*t}
              S375 ${-100+255*t} 470 ${110-70*t} S560 ${255-110*t} 640 ${100-65*t}`} />
        })}
      </g>
    </svg>
  )
}
