import { createApp } from './app.js';
import { readEnvironment } from './security/env.js';

const DEFAULT_PORT = 8080;
const resolvedPort = Number.parseInt(process.env.PORT ?? `${DEFAULT_PORT}`, 10);
const port = Number.isFinite(resolvedPort) ? resolvedPort : DEFAULT_PORT;

readEnvironment();

const app = createApp();

app.listen(port, () => {
  process.stdout.write(`Backend listening on port ${port}\n`);
});
