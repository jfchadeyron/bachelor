@@ avant à-retenir

### Exercice guidé : deux Dockerfile, une même application

Ces deux fichiers donnent la même application. L'équipe la reconstruit vingt fois par jour, en ne changeant que le code PHP. Lequel choisir ?

```
# A                                        # B
FROM php:8.4-apache                        FROM php:8.4-apache
COPY app/ /var/www/html/                   RUN docker-php-ext-install mysqli
RUN docker-php-ext-install mysqli          COPY app/ /var/www/html/
```

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **La règle du cache** : dès qu'une instruction change, elle est refaite, **et toutes celles d'en dessous aussi**.
2. **Fichier A** : le code change, donc `COPY` est refait, donc l'extension `mysqli` est recompilée. Jusqu'à une minute selon la machine, à chaque fois.
3. **Fichier B** : `mysqli` est au-dessus de ce qui change. Docker affiche `CACHED` et ne refait que la copie. Moins de deux secondes.
4. **Sur une journée** : jusqu'à 20 minutes d'attente, contre 40 secondes.
5. **Et à l'envoi** : le registre possède déjà les couches du haut. Avec B, `docker push` n'envoie que le code, quelques kilo-octets.

La règle à retenir : **du plus stable, en haut, au plus changeant, en bas**.
:::
