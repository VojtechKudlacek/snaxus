import type { VoteDirection } from "@/components/SwipeCard";

interface ActionButtonsProps {
  onSwipe: (direction: VoteDirection) => void;
  disabled?: boolean;
}

export function ActionButtons({
  onSwipe,
  disabled = false,
}: ActionButtonsProps) {
  return (
    <div
      className="flex items-center justify-center gap-8 py-6 pb-10"
      data-testid="action-buttons"
    >
      <button
        type="button"
        aria-label="Dislike"
        disabled={disabled}
        onClick={() => onSwipe("dislike")}
        className="w-18 h-18 rounded-full bg-transparent border-2 border-red-400 text-red-400 text-3xl flex items-center justify-center shadow-md hover:bg-red-400/20 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
        data-testid="btn-dislike"
      >
        ✕
      </button>

      <button
        type="button"
        aria-label="Meh"
        disabled={disabled}
        onClick={() => onSwipe("neutral")}
        className="w-14 h-14 rounded-full bg-transparent border-2 border-gray-400 text-gray-300 text-2xl flex items-center justify-center shadow-md hover:bg-gray-400/20 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
        data-testid="btn-neutral"
      >
        —
      </button>

      <button
        type="button"
        aria-label="Like"
        disabled={disabled}
        onClick={() => onSwipe("like")}
        className="w-18 h-18 rounded-full bg-transparent border-2 border-green-400 text-green-400 text-3xl flex items-center justify-center shadow-md hover:bg-green-400/20 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
        data-testid="btn-like"
      >
        ♥
      </button>
    </div>
  );
}
