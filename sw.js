// Guarda o livro no aparelho para abrir sem internet.
// Ao mudar qualquer arquivo do livro, suba o número da VERSAO para os leitores receberem a nova.
const VERSAO = 'uv-6';
const ARQUIVOS = ['./', 'index.html', 'capitulos.json', 'capa.jpg', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png',
  'arte/prologo-o-rasgo.jpg', 'arte/cap01-a-kestrel.jpg', 'arte/autor.png','arte/cap02-elena.jpg','arte/cap02-o-rov.jpg', 'arte/cap03-a-pedra.jpg', 'arte/cap04-a-visao.jpg', 'arte/cap05-o-caderno.jpg', 'arte/cap07-o-hangar.jpg', 'arte/cap08-a-mao.jpg', 'arte/cap09-a-rua.jpg', 'arte/cap10-o-foguete.jpg', 'arte/cap10-a-fonte.jpg', 'arte/cap11-a-lua.jpg', 'arte/cap12-o-obelisco.jpg', 'arte/cap13-a-sincronizacao.jpg', 'arte/epilogo-a-janela.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// rede primeiro (pega correções), e o guardado quando não há internet
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => {
        if (r.ok || r.type === 'opaque') { // inclui as fontes do Google
          const copia = r.clone();
          caches.open(VERSAO).then(c => c.put(e.request, copia));
        }
        return r;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
