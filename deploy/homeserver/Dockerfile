# Statikus játék: nincs fordítási lépés, csak a kiszolgálandó mappák kerülnek a képbe.
FROM nginx:alpine
COPY site.conf /etc/nginx/conf.d/default.conf
COPY site/ /usr/share/nginx/html/
