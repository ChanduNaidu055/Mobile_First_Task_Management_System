import React, { useEffect, useState } from 'react';
import { CloudSun, Loader2 } from 'lucide-react';
import api from '../services/api';

const WeatherBadge = ({ city }) => {
  const [weather, setWeather] = useState(null);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    if (!city) return;

    let cancelled = false;
    setStatus('loading');

    api
      .get(`/tasks/weather/${encodeURIComponent(city)}`)
      .then(({ data }) => {
        if (!cancelled) {
          setWeather(data.data);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, [city]);

  if (!city || status === 'idle' || status === 'error') return null;

  if (status === 'loading') {
    return (
      <span className="flex items-center gap-1 rounded bg-pine-50 px-2.5 py-1 text-xs font-medium text-pine-600">
        <Loader2 size={13} className="animate-spin" />
        Weather
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1 rounded bg-pine-50 px-2.5 py-1 text-xs font-medium text-pine-600">
      <CloudSun size={13} />
      {weather.temp}°C, {weather.description}
    </span>
  );
};

export default WeatherBadge;
