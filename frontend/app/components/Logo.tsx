"use client";

export function Logo() {
  return (
    <div className="relative w-16 h-16">
      {/* Black circle */}
      <div className="absolute inset-0 rounded-full bg-black border-2 border-white flex items-center justify-center overflow-hidden">
        {/* White H letter */}
        <span className="relative z-10 text-3xl font-bold text-white">H</span>
        
        {/* Pixel noise overlay - animated on hover */}
        <div className="absolute inset-0 opacity-0 hover:opacity-20 transition-opacity duration-300">
          <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
            {Array.from({ length: 64 }).map((_, i) => {
              const delay = Math.random() * 2;
              const duration = 1 + Math.random() * 2;
              return (
                <div
                  key={i}
                  className={`${
                    Math.random() > 0.5 ? "bg-white" : "bg-transparent"
                  }`}
                  style={{
                    animation: `flicker ${duration}s infinite ${delay}s`,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes flicker {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.3;
          }
        }
      `}</style>
    </div>
  );
}
