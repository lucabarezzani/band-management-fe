import { useEffect, useState } from 'react';
import { Alert, Spinner } from 'react-bootstrap';
import { getWeather } from '../../api/events';

function WeatherInfo({ eventId }) {
  const [weather, setWeather] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    getWeather(eventId, controller.signal)
      .then(setWeather)
      .catch((err) => { if (err.name !== 'AbortError') setFailed(true); });
    return () => controller.abort();
  }, [eventId]);

  if (failed) return null;                       // il meteo è un extra: se fallisce non disturba
  if (!weather) return <Spinner animation="border" size="sm" />;
  if (!weather.available) return <p className="text-muted small mb-0">Meteo non disponibile: {weather.reason}</p>;

  return (
    <Alert variant={weather.rainWarning ? 'warning' : 'info'} className="mb-0">
      <strong>{weather.description}</strong>, {weather.temperature}°C,
      pioggia {weather.precipitationProbability}%, vento {weather.windSpeed} km/h
      {weather.rainWarning && <div className="mt-1">Possibile pioggia: porta la protezione per lo strumento.</div>}
    </Alert>
  );
}

export default WeatherInfo;