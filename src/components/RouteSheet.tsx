interface Props {
  address: string;
  onClose: () => void;
}

export default function RouteSheet({ address, onClose }: Props) {
  const options = [
    {
      icon: '🗺️',
      title: 'Яндекс Карты',
      sub: 'Открыть маршрут',
      color: 'rgba(255, 204, 0, 0.15)',
      action: () => {
        window.open(
          `https://yandex.ru/maps/?text=${encodeURIComponent(address + ', Казань')}`,
          '_blank'
        );
      },
    },
    {
      icon: '📍',
      title: 'Google Maps',
      sub: 'Построить путь',
      color: 'rgba(66, 133, 244, 0.15)',
      action: () => {
        window.open(
          `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address + ', Казань')}`,
          '_blank'
        );
      },
    },
    {
      icon: '🚕',
      title: 'Вызвать такси',
      sub: 'Яндекс Go / Uber',
      color: 'rgba(252, 213, 49, 0.15)',
      action: () => {
        window.open(
          `https://3.redirect.appmetrica.yandex.com/route?end-lat=55.79&end-lon=49.12&text=${encodeURIComponent(address)}`,
          '_blank'
        );
      },
    },
    {
      icon: '📋',
      title: 'Скопировать адрес',
      sub: address,
      color: 'rgba(168, 85, 247, 0.15)',
      action: () => {
        navigator.clipboard?.writeText(address + ', Казань').catch(() => {});
        onClose();
      },
    },
  ];

  return (
    <div className="route-overlay" onClick={onClose}>
      <div className="route-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-5" />
        <h3 className="text-lg font-extrabold text-center mb-1">Построить маршрут</h3>
        <p className="text-white/40 text-sm text-center mb-5">{address}</p>

        {options.map((opt) => (
          <div
            key={opt.title}
            className="route-option"
            onClick={() => {
              opt.action();
              if (opt.title !== 'Скопировать адрес') onClose();
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0"
              style={{ background: opt.color }}
            >
              {opt.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm">{opt.title}</div>
              <div className="text-white/40 text-xs truncate">{opt.sub}</div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        ))}

        <button className="secondary-btn w-full mt-2" onClick={onClose}>
          Закрыть
        </button>
      </div>
    </div>
  );
}
