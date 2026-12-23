@@ avant à-retenir

### Exercice guidé : idempotent ou pas ?

Vous lancez deux fois de suite un playbook qui contient ces quatre tâches. Lesquelles abîment quelque chose, ou mentent, au second passage ?

```
A. shell: echo "10.20.N.81 app-01" >> /etc/hosts
B. lineinfile: path=/etc/hosts line="10.20.N.81 app-01"
C. command: /opt/appli/installer.sh
D. service: name=nginx state=restarted
```

Cherchez d'abord sur papier, cinq minutes. Ouvrez la correction ensuite.

:::exemple La démarche, étape par étape
| | Au second passage | Verdict |
|---|---|---|
| A | ajoute une **deuxième** ligne identique, puis une troisième… | abîme |
| B | la ligne existe : `ok`, rien n'est fait | idempotent |
| C | réinstalle tout, peut-être par-dessus une configuration modifiée | dangereux |
| D | **redémarre** nginx à chaque fois, même si rien n'a changé : une coupure par passage | trompeur |

**Les corriger :**

- A : utiliser B ;
- C : ajouter `creates: /opt/appli/version`. La tâche est sautée si ce fichier existe ;
- D : écrire `state: started`, et confier le redémarrage à un **gestionnaire**, prévenu seulement par la tâche qui modifie la configuration.

Le test est toujours le même : lancez **deux fois**. Au second passage, tout doit être vert, et `changed=0`.
:::
