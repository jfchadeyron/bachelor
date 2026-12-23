@@ avant à-retenir

### Exercice guidé : un simple changement de nom

Pour plus de clarté, un collègue renomme la ressource `"vm" "app"` en `"vm" "serveur"` dans le code, sans rien changer d'autre. Il s'attend à un plan vide. Le plan annonce : `Plan: 2 to add, 0 to change, 2 to destroy`. Pourquoi ? Que faire ?

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
1. **Ce qu'OpenTofu voit** : l'état contient `vm.app["app-01"]` et `vm.app["app-02"]`. Le code contient `vm.serveur[…]`. Pour lui, deux ressources ont disparu, et deux nouvelles sont apparues. Il ne devine pas que ce sont les mêmes.
2. **Ce qui arriverait** : les deux VM seraient **détruites**, avec leurs données, puis recréées vides.
3. **Ce qui a sauvé la situation** : il a lu la dernière ligne du plan avant de taper `yes`.
4. **La solution** : le dire à OpenTofu, dans le code.

```
moved {
  from = proxmox_virtual_environment_vm.app
  to   = proxmox_virtual_environment_vm.serveur
}
```

5. **La preuve** : le plan suivant annonce `0 to add, 0 to change, 0 to destroy`, et deux lignes `has moved to`.

Le nom d'une ressource n'est pas une étiquette pour les humains : c'est son **identité** dans l'état.
:::
