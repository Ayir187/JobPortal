import { RefreshCw, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function DemoBanner({ compact = false }) {
  const { isLiveApi, apiChecking, checkBackendConnection } = useApp();

  if (isLiveApi) {
    return null;
  }

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4D5C7] bg-[#EDE2D6]/75 px-3.5 py-2 text-xs text-[#59483E] ${
        compact ? '' : 'w-full'
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#BE8352]/20 text-[#926142]">
          <Sparkles className="h-3 w-3" />
        </span>
        <span className="font-medium text-[#41261E]">
          Preview Mode — Showing sample workspace records
        </span>
      </div>
      <button
        type="button"
        onClick={checkBackendConnection}
        disabled={apiChecking}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4D5C7] bg-[#FFFDF9] px-2.5 py-1 text-[11px] font-semibold text-[#926142] transition hover:border-[#BE8352] hover:text-[#6B412C] disabled:opacity-60"
      >
        <RefreshCw className={`h-3 w-3 ${apiChecking ? 'animate-spin' : ''}`} />
        {apiChecking ? 'Reconnecting...' : 'Retry Connection'}
      </button>
    </div>
  );
}
