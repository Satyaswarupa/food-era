const { createServer } = require('http');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.argv.includes('--dev');
const hostname = '0.0.0.0';
const port = Number(process.env.PORT || 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  const io = new Server(httpServer, {
    path: '/socket.io',
    cors: {
      origin: '*'
    }
  });

  globalThis.io = io;

  io.on('connection', (socket) => {
    socket.on('order:new', (payload) => {
      io.emit('order:new', payload || {});
    });

    socket.on('order:status', (payload) => {
      io.emit('order:status', payload || {});
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
