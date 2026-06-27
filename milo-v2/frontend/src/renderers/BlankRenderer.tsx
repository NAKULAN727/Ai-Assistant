/**
 * BlankRenderer
 * Used for intro/outro steps that have no math visual.
 * Displays an animated gradient card so the visual area never looks empty.
 */

export function BlankRenderer() {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-[180px]">
      <div
        className="w-48 h-48 rounded-3xl opacity-60"
        style={{
          background:
            'linear-gradient(135deg, #c7d9ff 0%, #e2ccff 50%, #c7f0da 100%)',
          backgroundSize: '400% 400%',
          animation: 'shimmer 2.4s ease-in-out infinite alternate',
        }}
        aria-hidden="true"
      />
    </div>
  );
}
