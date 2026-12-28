# só roda (sem reconstruir): go7.sh WxH script prefixo segundos
rm -f $3*.jpg; timeout ${4:-280} python3 -u testes/t.py $1 $2 2>&1 | cut -c1-900 | grep -v -e proxy -e deprecated -e "accounts.google" -e FILE_NOT_FOUND
