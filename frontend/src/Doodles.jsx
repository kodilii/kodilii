// Traços decorativos próprios: não recebem foco nem entram na leitura assistiva.
export default function Doodles({ className = '' }) {
  return <svg className={`kodi-doodles ${className}`} viewBox="0 0 240 220" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="m30 22 5 14 15 2-12 9 3 15-12-9-13 6 5-14-9-11 15 1Z" />
      <path d="M183 34q25-19 29 0t-27 34q-26-25-24-34t22 0Z" />
      <path d="m20 145 14-7m-8 22 14-4m-20 18 16 2M181 157q30-13 37 14t-31 27m-1-12-1 13 15 2" />
      <path d="m89 15 2 9m-8-4 15-2m46 177 3 12m-10-5 17-1" />
    </g>
  </svg>;
}
