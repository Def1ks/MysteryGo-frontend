export default function BokehBackground() {
const dots = [
  { size: 120, top: '5%', left: '70%', color: 'rgba(59, 130, 246, 0.2)', delay: '0s' },
  { size: 80, top: '15%', left: '10%', color: 'rgba(168, 85, 247, 0.15)', delay: '1s' },
  { size: 100, top: '75%', left: '60%', color: 'rgba(139, 92, 246, 0.12)', delay: '1.5s' },
  { size: 70, top: '85%', left: '20%', color: 'rgba(59, 130, 246, 0.15)', delay: '2.5s' },
];

  return (
    <div className="bokeh-bg">
      {/* Base gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(30, 20, 80, 0.6) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(20, 40, 100, 0.4) 0%, transparent 50%), radial-gradient(ellipse at 10% 80%, rgba(80, 20, 100, 0.3) 0%, transparent 50%)',
        }}
      />
      {dots.map((d, i) => (
        <div
          key={i}
          className="bokeh-dot"
          style={{
            width: d.size,
            height: d.size,
            top: d.top,
            left: d.left,
            background: d.color,
            animationDelay: d.delay,
            animationDuration: `${7 + (i % 4)}s`,
          }}
        />
      ))}
    </div>
  );
}
