"use client";

import { useEffect, useRef } from "react";

export function SignaturePad({
  onChange,
  disabled,
  radius,
}: {
  onChange: (blob: Blob | null) => void;
  disabled?: boolean;
  radius: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const context = canvas.getContext("2d");
      const snapshot = context?.getImageData(0, 0, canvas.width, canvas.height);
      canvas.width = Math.max(1, Math.floor(rect.width * 2));
      canvas.height = Math.max(1, Math.floor(rect.height * 2));
      if (context && snapshot) context.putImageData(snapshot, 0, 0);
      context?.scale(1, 1);
    };
    resize();
  }, []);

  function point(event: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * canvas.width, y: ((event.clientY - rect.top) / rect.height) * canvas.height };
  }

  function emit() {
    canvasRef.current?.toBlob((blob) => onChange(blob), "image/png");
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        className="h-36 w-full touch-none bg-white"
        style={{ borderRadius: radius }}
        onPointerDown={(event) => {
          if (disabled) return;
          drawing.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          const context = canvasRef.current?.getContext("2d");
          if (!context) return;
          const cursor = point(event);
          context.strokeStyle = "#111827";
          context.lineWidth = 3;
          context.lineCap = "round";
          context.beginPath();
          context.moveTo(cursor.x, cursor.y);
        }}
        onPointerMove={(event) => {
          if (!drawing.current) return;
          const context = canvasRef.current?.getContext("2d");
          const cursor = point(event);
          context?.lineTo(cursor.x, cursor.y);
          context?.stroke();
        }}
        onPointerUp={() => {
          if (!drawing.current) return;
          drawing.current = false;
          emit();
        }}
      />
      <button
        type="button"
        className="mt-2 text-sm underline"
        onClick={() => {
          const canvas = canvasRef.current;
          const context = canvas?.getContext("2d");
          if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
          onChange(null);
        }}
        disabled={disabled}
      >
        Clear signature
      </button>
    </div>
  );
}
