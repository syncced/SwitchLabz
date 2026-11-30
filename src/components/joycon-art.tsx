export function JoyconArt() {
  return (
    <svg className="controller-art" viewBox="0 0 430 340" role="img" aria-label="Cyan and coral Nintendo Switch Joy-Con controllers slowly sliding in opposite directions">
      <g className="joycon-left">
        <path className="joycon-rail" d="M189 57h11v229h-11z" />
        <path className="joycon-shell-left" d="M155 51h35v240h-34c-32 0-51-20-51-52V105c0-34 18-54 50-54Z" />
        <path d="M154 55h31" className="joycon-highlight" />
        <rect x="170" y="72" width="13" height="4" rx="1" className="joycon-cut" />
        <circle className="joycon-control" cx="148" cy="114" r="24" />
        <circle className="joycon-stick" cx="148" cy="113" r="18" />
        <circle className="joycon-highlight" cx="148" cy="113" r="14" />
        <g className="joycon-control"><circle cx="148" cy="166" r="9"/><circle cx="129" cy="185" r="9"/><circle cx="167" cy="185" r="9"/><circle cx="148" cy="204" r="9"/></g>
        <g className="joycon-label"><path d="m145 168 3-5 3 5z"/><path d="m131 182-5 3 5 3z"/><path d="m165 182 5 3-5 3z"/><path d="m145 202 3 5 3-5z"/></g>
        <rect className="joycon-control" x="157" y="234" width="13" height="13" rx="2" />
        <circle className="joycon-highlight" cx="163.5" cy="240.5" r="4" />
        <path d="M111 105c0-28 15-46 37-48" fill="none" className="joycon-highlight" />
      </g>
      <g className="joycon-right">
        <path className="joycon-rail" d="M234 48h11v229h-11z" />
        <path className="joycon-shell-right" d="M244 43h34c33 0 51 20 51 54v134c0 32-19 52-51 52h-34Z" />
        <path d="M249 47h28" className="joycon-highlight" />
        <path d="M254 67h13m-6.5-6.5v13" fill="none" stroke="var(--controller-edge)" strokeWidth="4" />
        <g className="joycon-control"><circle cx="285" cy="85" r="9"/><circle cx="266" cy="104" r="9"/><circle cx="304" cy="104" r="9"/><circle cx="285" cy="123" r="9"/></g>
        <g className="joycon-label"><text x="285" y="89">X</text><text x="266" y="108">Y</text><text x="304" y="108">A</text><text x="285" y="127">B</text></g>
        <circle className="joycon-control" cx="285" cy="178" r="24" />
        <circle className="joycon-stick" cx="285" cy="177" r="18" />
        <circle className="joycon-highlight" cx="285" cy="177" r="14" />
        <circle className="joycon-control" cx="268" cy="234" r="10" />
        <path className="joycon-label" d="m262 233 6-5 6 5h-2v7h-8v-7z" />
        <path d="M323 96c0-28-15-46-37-48" fill="none" className="joycon-highlight" />
      </g>
    </svg>
  );
}