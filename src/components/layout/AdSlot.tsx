interface AdSlotProps {
  slotId: string;
  width: number;
  height: number;
  className?: string;
}

export default function AdSlot({ slotId, width, height, className = '' }: AdSlotProps) {
  return (
    <div
      data-ad-slot={slotId}
      className={`hidden border-2 border-dashed border-earth-200 rounded-lg items-center justify-center text-earth-300 text-xs ${className}`}
      style={{ width, height }}
    >
      {/* Replace with ad provider script */}
    </div>
  );
}
