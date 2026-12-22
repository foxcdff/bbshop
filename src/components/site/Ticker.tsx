const ITEMS = [
  'Мужские стрижки',
  'Моделирование бороды',
  'Королевское бритьё',
  'Камуфляж седины',
  'Премиальная косметика',
  'Опытные мастера',
  'Онлайн-запись 24/7',
];

export function Ticker() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="ticker" aria-label="Наши направления: мужские стрижки, моделирование бороды, королевское бритьё, камуфляж седины">
      <div className="ticker-track" aria-hidden="true">
        {row.map((item, index) => (
          <span className="ticker-item" key={`${item}-${index}`}>
            {item}
            <span className="ticker-star">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
