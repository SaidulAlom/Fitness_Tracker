export default function Marquee() {
  const items = ['Train Hard', 'Track Smart', 'Stay Consistent', 'Break Records', 'Build Discipline', 'Forge Your Best Self'];
  
  // We duplicate it 4 times to ensure a smooth infinite scroll effect
  const renderItems = () => {
    let result = [];
    for (let i = 0; i < 4; i++) {
        result.push(
            ...items.map((it, idx) => (
                <span key={`${i}-${idx}`} className="marquee-item">
                    {it}<span className="marquee-dot"></span>
                </span>
            ))
        );
    }
    return result;
  };

  return (
    <div className="marquee-wrap">
      <div className="marquee-track">
        {renderItems()}
      </div>
    </div>
  );
}
