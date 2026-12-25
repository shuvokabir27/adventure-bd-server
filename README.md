# Adventure BD server

The rooms for playing with friends: one room is one Cloudflare Durable Object.

Deploy: `npx wrangler deploy`. The game connects to `/ws`.

The game itself lies in `public/` and opens at the address of the Worker.
