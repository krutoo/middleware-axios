import { type FC, useCallback, useState } from 'react';
import { create } from 'middleware-axios';

export const App: FC = () => {
  const [events, setEvents] = useState<Array<string>>(() => []);

  const captureEvent = useCallback((event: string) => {
    setEvents(list => [...list, event]);
  }, []);

  const onClick = useCallback(() => {
    setEvents([]);

    const client = create({
      timeout: 5000,
    });

    client.use(async (config, next) => {
      captureEvent('[Middleware #1] started');

      const startTime = Date.now();
      const response = await next(config);

      captureEvent(`Request duration: ${Date.now() - startTime}ms`);
      captureEvent('[Middleware #1] finished');

      return response;
    });

    client.use(async (config, next) => {
      captureEvent('[Middleware #2] started');

      const response = await next(config);

      captureEvent('[Middleware #2] finished');

      return response;
    });

    client.use(async (config, next) => {
      captureEvent('[Middleware #3] started');

      const response = await next(config);

      captureEvent('[Middleware #3] finished');

      return response;
    });

    async function run() {
      captureEvent('Before calling request');

      await client.get('/api/posts', {
        params: {
          delay: 320,
          userId: 2,
        },
      });

      captureEvent('After calling request');
    }

    run();
  }, [captureEvent]);

  return (
    <div>
      <h1>middleware-axios example</h1>

      <button onClick={onClick}>Fetch data</button>

      <div className='console'>
        {events.map((event, index) => (
          <div key={index} className='item'>
            {event}
          </div>
        ))}
      </div>
    </div>
  );
};
