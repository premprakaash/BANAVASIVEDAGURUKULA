# gurukula-web on the VPS (with a server .env)

The website container runs from `/opt/gurukula/` on the server, with Docker Compose and a `.env`. This works the same way as CodeInspector.

```
/opt/gurukula/
├── docker-compose.yml       ← from this folder
├── default.conf.template    ← from this folder
├── upload-media.sh          ← uploads the gallery to R2 (uses .env)
└── .env                     ← your settings (edit this)
```

## One-time setup (replaces the old `docker run` container)

```bash
cd /opt/gurukula
curl -fsSLO https://raw.githubusercontent.com/premprakaash/BANAVASIVEDAGURUKULA/main/deploy/gurukula/docker-compose.yml
curl -fsSLO https://raw.githubusercontent.com/premprakaash/BANAVASIVEDAGURUKULA/main/deploy/gurukula/default.conf.template
curl -fsSLO https://raw.githubusercontent.com/premprakaash/BANAVASIVEDAGURUKULA/main/deploy/gurukula/upload-media.sh && chmod +x upload-media.sh
curl -fsSL  https://raw.githubusercontent.com/premprakaash/BANAVASIVEDAGURUKULA/main/deploy/gurukula/.env.example -o .env
chmod 600 .env
nano .env                                  # set MEDIA_BASE_URL and the R2_* values

docker stop gurukula-web && docker rm gurukula-web   # remove the old container
docker compose up -d                                 # start the new one
docker exec gurukula-web wget -qO- http://127.0.0.1/config.js   # shows your MEDIA_BASE_URL
```

`nginx-proxy` needs no change: the new container has the same name (`gurukula-web`) and is on `proxy-net`.

## Changing a setting later

```bash
cd /opt/gurukula
nano .env
docker compose up -d      # recreates the container with the new values (a few seconds)
```

Check it: `https://banavasivedagurukula.org/config.js` should show the new value.

## Upload the gallery to R2

```bash
cd /opt/gurukula
./upload-media.sh
```

This downloads `media/` from the repo's `main` branch and syncs it to the bucket, using the `R2_*` values in `.env`. Only new or changed files are uploaded. Run it again whenever new photos or videos are merged.
