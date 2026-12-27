# Statikus játék: nincs fordítási lépés, csak a kiszolgálandó mappák kerülnek a képbe.
FROM nginx:alpine AS files
COPY site/ /site/
# A fájl dátuma a tartalmából jön: így az ETag csak akkor változik, ha a fájl is, és kitelepítés után a böngésző
# csak a megváltozott fájlokat tölti le újra.
RUN find /site -type f -exec sh -c 'for f; do h=$(sha1sum "$f" | cut -c1-7); touch -d "@$((0x$h))" "$f"; done' _ {} +

FROM nginx:alpine
COPY site.conf /etc/nginx/conf.d/default.conf
COPY --from=files /site/ /usr/share/nginx/html/
