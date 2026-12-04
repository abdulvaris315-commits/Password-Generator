export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#edf2f9]"
    >
      {/* Subtle cool daylight base wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 12% 8%, rgba(186, 224, 255, 0.72) 0%, rgba(237, 242, 249, 0) 58%), radial-gradient(95% 85% at 88% 14%, rgba(203, 213, 255, 0.58) 0%, rgba(237, 242, 249, 0) 55%), radial-gradient(110% 80% at 52% 96%, rgba(190, 238, 236, 0.52) 0%, rgba(237, 242, 249, 0) 60%)',
        }}
      />

      {/* Soft ambient blurred gradient blobs */}
      <div
        className="ambient-blob-1 absolute -top-28 -left-24 h-[460px] w-[460px] rounded-full opacity-75 blur-[96px]"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, #7cc4ff 0%, #a5d8ff 45%, rgba(165, 216, 255, 0) 75%)',
        }}
      />

      <div
        className="ambient-blob-2 absolute top-[18%] -right-28 h-[500px] w-[500px] rounded-full opacity-70 blur-[108px]"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, #a7b8ff 0%, #c7d2fe 45%, rgba(199, 210, 254, 0) 75%)',
        }}
      />

      <div
        className="ambient-blob-3 absolute -bottom-36 left-[24%] h-[480px] w-[540px] rounded-full opacity-65 blur-[104px]"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, #8de4db 0%, #bae6fd 50%, rgba(186, 230, 253, 0) 78%)',
        }}
      />
    </div>
  );
}
