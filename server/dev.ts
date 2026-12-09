import { createApp } from './app';
import { getServerConfig } from './config';

const config = getServerConfig();
const app = createApp();

app.listen(config.port, () => {
  console.log(`MandiSetu API server listening on http://localhost:${config.port}`);
});
