#!/bin/bash
# Один раз готовит сервер под aodev.ru. Другие сайты не меняет. Повторный запуск безопасен.
# Рядом должен лежать nginx-aodev.conf. Запуск: sudo bash setup-server.sh
set -euo pipefail

# Открытая часть ключа выкладки, закрытая хранится в секретах репозитория (SSH_KEY)
KEY='ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIAwWXEVooORbgzUjhudj6TVnXQyfkDbyotizulPzrBXy github-actions aodev'
USER_NAME=aodev
SITE=/var/www/aodev
CONF=/etc/nginx/sites-available/aodev
HERE="$(cd "$(dirname "$0")" && pwd)"

[ "$(id -u)" = 0 ] || { echo "Нужны права root: sudo bash $0" >&2; exit 1; }
[ -f "$HERE/nginx-aodev.conf" ] || { echo "Рядом нет файла nginx-aodev.conf" >&2; exit 1; }
nginx -t -q || { echo "nginx сломан ещё до изменений, ничего не делаю" >&2; exit 1; }

# Пользователь только для выкладки: без пароля, sudo и docker
id "$USER_NAME" >/dev/null 2>&1 || useradd --create-home --shell /bin/bash "$USER_NAME"
install -d -m 700 -o "$USER_NAME" -g "$USER_NAME" "/home/$USER_NAME/.ssh"
printf 'restrict %s\n' "$KEY" > "/home/$USER_NAME/.ssh/authorized_keys"
chown "$USER_NAME:$USER_NAME" "/home/$USER_NAME/.ssh/authorized_keys"
chmod 600 "/home/$USER_NAME/.ssh/authorized_keys"
install -d -m 755 -o "$USER_NAME" -g "$USER_NAME" "$SITE" "$SITE/releases"

# Готовый конфиг не перезаписываем: certbot дописывает в него HTTPS
if [ ! -e "$CONF" ]; then
  install -m 644 "$HERE/nginx-aodev.conf" "$CONF"
  ln -s "$CONF" /etc/nginx/sites-enabled/aodev
  if ! nginx -t; then
    rm -f /etc/nginx/sites-enabled/aodev "$CONF"
    echo "Конфиг не подошёл, убрал его. Остальные сайты не затронуты" >&2
    exit 1
  fi
  systemctl reload nginx
fi

echo "Готово. Когда домен начнёт открывать этот сервер:"
echo "  sudo certbot --nginx -d aodev.ru -d www.aodev.ru"
