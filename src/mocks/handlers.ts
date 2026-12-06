import { type HttpHandler, HttpResponse, http } from 'msw';

export const handlers: HttpHandler[] = [
  http.get('https://api.backend.dev/user', () => {
    return HttpResponse.json(
      {
        name: 'John Doe',
        age: 23,
      },
      { status: 200 },
    );
  }),
];
