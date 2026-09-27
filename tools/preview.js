// Live preview: proxies a Jellyfin server and injects the local AspenFin build, so theme changes can be
// checked against a real server without touching its Custom CSS.
//
//   bun run preview                                   -> https://demo.jellyfin.org/stable (public demo)
//   bun run preview https://jellyfin.example.com      -> your own server
//   PORT=9000 ADDONS=media-bar,covers bun run preview
//
// Rebuild with `bun run build` and refresh the browser to see changes.
// The theme is appended to <body>, the same cascade position as Jellyfin's Custom CSS.

const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');

const upstream = new URL(process.argv[2] || 'https://demo.jellyfin.org/stable');
const port = Number(process.env.PORT) || 8097;
const themeDir = path.join(__dirname, '..', 'Theme');
const basePath = upstream.pathname.replace(/\/$/, '');
const client = upstream.protocol === 'https:' ? https : http;

const ADDONS = {
    'media-bar': 'assets/add-ons/media-bar-plugin-support-nightly.css',
    covers: 'assets/add-ons/custom-media-covers-nightly.css'
};
const stylesheets = [
    'AspenFin-theme-nightly.css',
    ...(process.env.ADDONS || '').split(',').map(name => ADDONS[name.trim()]).filter(Boolean)
];
const injection = stylesheets
    .map(file => `<link rel="stylesheet" href="/__aspenfin/${file}">`)
    .join('');

const MIME = { '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg' };

function serveTheme(req, res) {
    const file = path.normalize(path.join(themeDir, decodeURIComponent(req.url.slice('/__aspenfin/'.length).split('?')[0])));
    if (!file.startsWith(themeDir)) {
        res.writeHead(403).end();
        return;
    }
    fs.readFile(file, (err, data) => {
        if (err) {
            res.writeHead(404).end();
            return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        res.end(data);
    });
}

function upstreamHeaders(headers) {
    const out = { ...headers, host: upstream.host };
    delete out.origin;
    delete out.referer;
    return out;
}

const server = http.createServer((req, res) => {
    if (req.url.startsWith('/__aspenfin/')) {
        serveTheme(req, res);
        return;
    }

    const isIndex = /\/web\/(index\.html)?(\?.*)?$/.test(req.url);
    const headers = upstreamHeaders(req.headers);
    if (isIndex) headers['accept-encoding'] = 'identity';

    const proxyReq = client.request({ host: upstream.hostname, port: upstream.port || undefined, path: req.url, method: req.method, headers }, proxyRes => {
        const resHeaders = { ...proxyRes.headers };
        delete resHeaders['content-security-policy'];
        delete resHeaders['strict-transport-security'];
        if (resHeaders.location) resHeaders.location = resHeaders.location.replace(upstream.origin, '');

        if (!isIndex || proxyRes.statusCode !== 200) {
            res.writeHead(proxyRes.statusCode, resHeaders);
            proxyRes.pipe(res);
            return;
        }

        let body = '';
        proxyRes.setEncoding('utf8');
        proxyRes.on('data', chunk => { body += chunk; });
        proxyRes.on('end', () => {
            delete resHeaders['content-length'];
            res.writeHead(200, resHeaders);
            res.end(body.replace('</body>', `${injection}</body>`));
        });
    });

    proxyReq.on('error', err => {
        res.writeHead(502, { 'Content-Type': 'text/plain' }).end(`Upstream error: ${err.message}`);
    });
    req.pipe(proxyReq);
});

// pass WebSocket upgrades (live updates, SyncPlay) straight through
server.on('upgrade', (req, socket, head) => {
    const proxyReq = client.request({ host: upstream.hostname, port: upstream.port || undefined, path: req.url, method: req.method, headers: upstreamHeaders(req.headers) });
    proxyReq.on('upgrade', (proxyRes, proxySocket, proxyHead) => {
        const lines = [`HTTP/1.1 ${proxyRes.statusCode} ${proxyRes.statusMessage}`];
        for (let i = 0; i < proxyRes.rawHeaders.length; i += 2) lines.push(`${proxyRes.rawHeaders[i]}: ${proxyRes.rawHeaders[i + 1]}`);
        socket.write(lines.join('\r\n') + '\r\n\r\n');
        if (proxyHead && proxyHead.length) socket.write(proxyHead);
        if (head && head.length) proxySocket.write(head);
        proxySocket.pipe(socket).pipe(proxySocket);
        proxySocket.on('error', () => socket.destroy());
        socket.on('error', () => proxySocket.destroy());
    });
    proxyReq.on('response', proxyRes => {
        socket.end(`HTTP/1.1 ${proxyRes.statusCode} ${proxyRes.statusMessage}\r\n\r\n`);
    });
    proxyReq.on('error', () => socket.destroy());
    proxyReq.end();
});

server.listen(port, '127.0.0.1', () => {
    console.log(`AspenFin preview of ${upstream.href}`);
    console.log(`Open http://localhost:${port}${basePath}/web/`);
});
