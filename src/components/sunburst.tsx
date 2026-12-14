export function Sunburst() {
  return (
    <svg className="sunburst" viewBox="-12 -12 24 24" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <path key={index} d="M-12 0H12" stroke="currentColor" strokeWidth="2.2" transform={`rotate(${index * 30})`} />
      ))}
    </svg>
  );
}
