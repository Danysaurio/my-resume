export default function RobotDial() {
  return (
    <svg className="dial" viewBox="0 0 400 400" aria-hidden="true">
      <circle id="ticks" cx="200" cy="200" r="172" />
      <circle id="arc" cx="200" cy="200" r="180" pathLength="100" />
      <path id="arcade-base" d="M110 361H290L305 372L291 383H109L95 372Z" />
      <path
        fill="#2a5f89"
        d="M110 376H290L300 370L305 372L291 383H109L95 372L100 370Z"
      />
      <path id="reactor" d="M169 377H231L227 381H173Z" />
      <path
        id="arcade-lights"
        d="M128 377h8v4h-8zm12 0h8v4h-8zm112 0h8v4h-8zm12 0h8v4h-8z"
      />
    </svg>
  );
}
