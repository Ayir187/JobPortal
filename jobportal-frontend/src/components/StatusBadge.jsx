const STYLE_MAP = {
  // Application & Offer statuses
  Applied: 'border-[#C0A592] bg-[#EDE2D6]/70 text-[#59483E]',
  'Under Review': 'border-[#BE8352]/45 bg-[#BE8352]/12 text-[#926142]',
  Shortlisted: 'border-[#BE8352] bg-[#BE8352]/20 text-[#6B412C]',
  Selected: 'border-[#879078] bg-[#879078]/18 text-[#41261E]',
  Accepted: 'border-[#879078] bg-[#879078]/20 text-[#41261E]',
  Rejected: 'border-[#926142]/45 bg-[#926142]/12 text-[#6B412C]',
  Declined: 'border-[#926142]/45 bg-[#926142]/12 text-[#6B412C]',

  // Job & Interview & Assessment statuses
  Open: 'border-[#879078]/60 bg-[#879078]/15 text-[#41261E]',
  Closed: 'border-[#C0A592] bg-[#EDE2D6] text-[#88766A]',
  Scheduled: 'border-[#BE8352]/55 bg-[#BE8352]/15 text-[#6B412C]',
  Completed: 'border-[#879078]/60 bg-[#879078]/15 text-[#41261E]',
  Cancelled: 'border-[#926142]/45 bg-[#926142]/12 text-[#6B412C]',
  Pending: 'border-[#BE8352]/50 bg-[#EDE2D6]/80 text-[#926142]',
};

export default function StatusBadge({ status, className = '' }) {
  const style =
    STYLE_MAP[status] || 'border-[#E4D5C7] bg-[#EDE2D6]/60 text-[#59483E]';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${style} ${className}`}
    >
      {status}
    </span>
  );
}
