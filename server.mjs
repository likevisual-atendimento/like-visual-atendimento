import http from 'node:http';
import { URL } from 'node:url';

const port = Number(process.env.PORT || 3000);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (url.pathname === '/health') {
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, service: 'ml-oauth-callback' }));
    return;
  }

  if (url.pathname === '/oauth/callback') {
    const error = url.searchParams.get('error');
    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');

    res.writeHead(error || !code ? 400 : 200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><meta charset="utf-8"><title>Mercado Livre OAuth</title>
      <h1>${error || !code ? 'Autorização não concluída' : 'Autorização recebida'}</h1>
      <p>${error ? `Erro: ${escapeHtml(error)}` : !code ? 'O Mercado Livre não enviou um código.' : 'O código foi recebido pelo sistema.'}</p>
      <p>Você pode fechar esta janela.</p>`);

    console.log(JSON.stringify({ event: 'oauth_callback', receivedAt: new Date().toISOString(), hasCode: Boolean(code), state: state || null, error: error || null }));
    return;
  }

  res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(port, '127.0.0.1', () => {
  console.log(`OAuth callback listening on http://127.0.0.1:${port}/oauth/callback`);
});

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}
