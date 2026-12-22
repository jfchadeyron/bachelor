#!/usr/bin/env python3
"""Ajoute aux pages déjà générées les aides à l'apprentissage : corrections, captures,
sorties de terminal attendues, explications, indices, compétences, défis.

À lancer après build.py / render.py et AVANT preparer_depot.py (chiffrement des séances) :

    python3 enrichir.py <dossier du site>      (le dossier qui contient bloc1/, bloc2/, bloc3/)

Sans argument : le dépôt qui contient ce script. Le script peut être relancé autant de
fois que l'on veut : il retire ses ajouts précédents avant de les remettre.

Pour chaque bloc, dans ce dossier :
- blocN/<page>.md      : ajouts d'une page (nom sans l'extension : tp03-nagios.md) ;
- blocN/competences.yaml : compétences de chaque séance (encadré, bilan, page « Mes compétences ») ;
- blocN/corrections.yaml : remplacements de texte (erreurs trouvées en testant les TP).

Dans un fichier d'ajouts, chaque ligne « @@ » dit où insérer ce qui suit :
    @@ tete <id>     juste après le titre dont l'identifiant commence par <id>
    @@ fin <id>      à la fin de la partie qui commence par ce titre
    @@ avant <id>    juste avant ce titre
    @@ code <n>      après le n-ième bloc de commandes de la page (à partir de 0)
Le contenu est en Markdown (pandoc), plus les blocs « ::: » décrits dans rendre().

Outils nécessaires : pandoc et PyYAML.
"""
import html
import re
import subprocess
import sys
from pathlib import Path

import yaml

ICI = Path(__file__).resolve().parent
DEBUT, FIN = "<!--aide-->", "<!--/aide-->"
NIVEAUX = ["Pas encore", "Avec la fiche", "Seul", "Je sais l’expliquer"]


def pandoc(texte):
    r = subprocess.run(["pandoc", "-f", "markdown-implicit_figures+smart+lists_without_preceding_blankline-citations-tex_math_dollars-raw_tex",
                        "-t", "html5", "--no-highlight", "--wrap=none", "--variable", "lang=fr"],
                       input=texte, capture_output=True, text=True, check=True)
    h = re.sub(r"<table[^>]*>", '<div class="table-wrap"><table>', r.stdout).replace("</table>", "</table></div>")
    h = re.sub(r"<colgroup>.*?</colgroup>", "", h, flags=re.S)
    return h.strip()


def en_ligne(texte):
    return re.sub(r"^<p>|</p>$", "", pandoc(texte))


def rendre(corps, prefixe):
    """Markdown + blocs :
    :::ecran machine | titre      sortie de terminal ; « $ » en tête = commande ; « <<1>> » = repère ;
                                  après une ligne « --- » : la légende des repères
    :::capture fichier | texte alternatif | légende     capture, puis la liste numérotée des repères
    :::captures                   deux captures côte à côte : une ligne « fichier | alternatif | légende » chacune
    :::comprendre titre           volet « Comprendre »
    :::indices titre              volet « Indices »
    :::exemple titre              volet « Exemple corrigé »
    :::defi titre                 encadré défi
    :::info / :::astuce / :::attention / :::danger titre     encadrés du site
    """
    sortie, pos = [], 0
    for m in re.finditer(r"^:::(\w+)[ \t]*([^\n]*)\n(.*?)^:::[ \t]*$", corps, flags=re.M | re.S):
        if corps[pos:m.start()].strip():
            sortie.append(pandoc(corps[pos:m.start()]))
        pos = m.end()
        genre, titre, dedans = m.group(1), m.group(2).strip(), m.group(3)
        if genre == "ecran":
            texte, _, legende = dedans.partition("\n---\n")
            machine, _, note = [x.strip() for x in titre.partition("|")]
            lignes = []
            for l in texte.rstrip("\n").split("\n"):
                e = html.escape(l, quote=False)
                e = re.sub(r"[ \t]*&lt;&lt;(\d+)&gt;&gt;", r'<span class="rep">\1</span>', e)
                lignes.append(f'<span class="cmd">{e}</span>' if l.startswith(("$ ", "# ", "> ")) else e)
            sortie.append(f'<div class="terminal"><div class="barre"><b>Ce que vous devez voir</b><span>{html.escape(machine)}</span>'
                          + (f"<i>{en_ligne(note)}</i>" if note else "") + "</div><pre>" + "\n".join(lignes) + "</pre></div>")
            if legende.strip():
                sortie.append('<div class="legende">' + pandoc(legende) + "</div>")
        elif genre == "capture":
            sortie.append(figure(titre, dedans, prefixe))
        elif genre == "captures":
            sortie.append('<div class="captures-2">' + "".join(figure(l, "", prefixe) for l in dedans.strip().split("\n")) + "</div>")
        elif genre in ("comprendre", "indices", "exemple"):
            classe = {"comprendre": "comprendre", "indices": "indices", "exemple": "exemple-corrige"}[genre]
            nom = {"comprendre": "Comprendre", "indices": "Indices", "exemple": "Exemple corrigé"}[genre]
            sortie.append(f'<details class="volet {classe}"><summary><span class="genre">{nom}</span>{en_ligne(titre)}</summary><div class="corps">{pandoc(dedans)}</div></details>')
        elif genre == "defi":
            sortie.append(f'<div class="defi"><div class="titre">{en_ligne(titre)}</div><div class="corps">{pandoc(dedans)}</div></div>')
        elif genre in ("info", "astuce", "attention", "danger"):
            classe = {"info": "info", "astuce": "tip", "attention": "warn", "danger": "danger"}[genre]
            sortie.append(f'<div class="callout {classe}"><div class="callout-body"><p class="callout-titre"><strong>{en_ligne(titre)}</strong></p>\n{pandoc(dedans)}</div></div>')
        else:
            raise SystemExit(f"bloc inconnu : {genre}")
    if corps[pos:].strip():
        sortie.append(pandoc(corps[pos:]))
    return "\n".join(sortie)


def figure(entete, reperes, prefixe):
    fichier, alt, legende = [x.strip() for x in (entete + "||").split("|")[:3]]
    chemin = f"{prefixe}fichiers/captures/{fichier}"
    from struct import unpack
    dim = ""
    src = SITE_BLOC / "fichiers" / "captures" / fichier
    if not src.exists():
        raise SystemExit(f"capture absente : {src}")
    if fichier.endswith(".png"):
        l, h = unpack(">II", src.read_bytes()[16:24])
        dim = f' width="{l}" height="{h}"'
    return (f'<figure class="capture"><div class="cadre"><img src="{chemin}" alt="{html.escape(alt)}"{dim} loading="lazy"></div>'
            f"<figcaption>{pandoc(legende) if legende else ''}{pandoc(reperes) if reperes.strip() else ''}</figcaption></figure>")


def titres(page):
    return [(m.start(), m.end(), int(m.group(1)), html.unescape(m.group(2)))
            for m in re.finditer(r'<h([234]) id="([^"]*)"[^>]*>.*?</h\1>', page, flags=re.S)]


def blocs_code(page):
    fins = []
    for m in re.finditer(r'<div class="code-block[^"]*">', page):
        prof, i = 0, m.start()
        for d in re.finditer(r"<div\b|</div>", page[m.start():]):
            prof += 1 if d.group(0) != "</div>" else -1
            if prof == 0:
                i = m.start() + d.end()
                break
        fins.append(i)
    return fins


def position(page, genre, cible, fichier):
    if genre == "code":
        fins = blocs_code(page)
        return fins[int(cible)]
    ts = titres(page)
    trouve = [k for k, t in enumerate(ts) if t[3].startswith(cible)]
    if not trouve:
        raise SystemExit(f"{fichier} : titre « {cible} » introuvable")
    k = trouve[0]
    d, f, niveau, _ = ts[k]
    if genre == "tete":
        return f
    if genre == "avant":
        return d
    if genre == "fin":
        for t in ts[k + 1:]:
            if t[2] <= niveau:
                return t[0]
        return page.index("</article>", f)
    raise SystemExit(f"{fichier} : « @@ {genre} » inconnu")


def ajouts(fichier):
    morceaux = re.split(r"^@@[ \t]*(\w+)[ \t]+(\S+)[ \t]*$", fichier.read_text(encoding="utf-8"), flags=re.M)
    return [(morceaux[i], morceaux[i + 1], morceaux[i + 2]) for i in range(1, len(morceaux), 3)]


def encadre_competences(liste):
    lis = "".join(f'<li>{en_ligne(c["texte"])} <span class="cp">{c["cp"]}</span></li>' for c in liste)
    return ('<div class="competences"><p>Ce que vous saurez faire à la fin de ce TP</p><ul>' + lis +
            '</ul><p class="note">CP : compétence du titre professionnel Administrateur d’infrastructures sécurisées. '
            "Vous ferez le bilan de ces compétences à la fin de la page.</p></div>")


def bilan(liste, cle, prefixe):
    lignes = "".join(f'<tr><td>{en_ligne(c["texte"])} <span class="cp"></span></td><td class="niveaux" data-comp="{cle}-{i}" data-cp="{c["cp"]}">' +
                     " / ".join(NIVEAUX) + "</td></tr>" for i, c in enumerate(liste, 1))
    return ('<h2 id="bilan">Mon bilan de compétences</h2>\n<p>Soyez honnête : ce bilan est pour vous, il reste dans votre navigateur. '
            "« Seul » veut dire : je pourrais le refaire demain, sur une autre machine, sans relire la fiche. "
            f'Tout est regroupé dans la page <a href="{prefixe}competences.html">Mes compétences</a>.</p>\n'
            '<div class="table-wrap"><table class="bilan"><thead><tr><th>Je suis capable de…</th><th class="niveaux">Aujourd’hui</th></tr></thead><tbody>'
            + lignes + "</tbody></table></div>")


def nettoyer(page):
    return re.sub(re.escape(DEBUT) + ".*?" + re.escape(FIN), "", page, flags=re.S)


def corriger(texte, regles, nom):
    for r in regles:
        if not re.search(r.get("pages", "."), nom):
            continue
        if "motif" in r:
            texte = re.sub(r["motif"], r["par"], texte)
        elif r["par"] not in texte or r.get("partout"):
            texte = texte.replace(r["cherche"], r["par"])
    return texte


def page_competences(bloc, donnees, modele):
    """Page « Mes compétences » : même habillage que le glossaire du bloc."""
    m = nettoyer(modele)
    lignes = []
    for cle, s in donnees.items():
        lignes.append(f'<h3 id="{cle}">{html.escape(s["titre"])}</h3>')
        lignes.append('<div class="table-wrap"><table class="bilan"><thead><tr><th>Je suis capable de…</th><th>CP</th><th class="niveaux">Mon niveau</th></tr></thead><tbody>'
                      + "".join(f'<tr><td>{en_ligne(c["texte"])}</td><td><span class="cp">{c["cp"]}</span></td><td class="niveaux" data-comp="{cle}-{i}" data-cp="{c["cp"]}">'
                                + " / ".join(NIVEAUX) + "</td></tr>" for i, c in enumerate(s["competences"], 1)) + "</tbody></table></div>")
    corps = ('<h2 id="synthese">Où j’en suis</h2><div id="synthese-competences"><p>Activez JavaScript pour voir votre bilan.</p></div><p id="outils-competences"></p>'
             '<div class="callout info"><div class="callout-body"><p class="callout-titre"><strong>Comment s’en servir</strong></p>'
             "<p>À la fin de chaque TP, notez votre niveau. Avant l’évaluation, revenez ici : tout ce qui est « Pas encore » ou « Avec la fiche » est votre programme de révision. "
             "Votre bilan est enregistré dans ce navigateur, sur ce poste, et n’est envoyé à personne : pour le retrouver sur un autre ordinateur, enregistrez-le dans un fichier.</p>"
             "<table><thead><tr><th>Niveau</th><th>Ce que cela veut dire</th></tr></thead><tbody>"
             "<tr><td>Pas encore</td><td>je n’ai pas fait cette partie, ou je n’y suis pas arrivé</td></tr>"
             "<tr><td>Avec la fiche</td><td>j’y arrive en suivant le TP pas à pas</td></tr>"
             "<tr><td>Seul</td><td>je peux le refaire sur une autre machine, avec l’aide-mémoire seulement</td></tr>"
             "<tr><td>Je sais l’expliquer</td><td>je peux aider un camarade, dire pourquoi on fait ainsi et dépanner</td></tr></tbody></table></div></div>"
             '<h2 id="par-seance">Séance par séance</h2>' + "\n".join(lignes))
    m = re.sub(r"<title>.*?\|", "<title>Mes compétences |", m, count=1)
    m = re.sub(r'(<meta name="description" content=")[^"]*', r"\1Bilan personnel de compétences, séance par séance.", m, count=1)
    m = re.sub(r"<h1>.*?</h1>", "<h1>Mes compétences</h1>", m, count=1, flags=re.S)
    m = re.sub(r'<p class="lead">.*?</p>', '<p class="lead">Ce que vous devez savoir faire, séance par séance, et où vous en êtes. À remplir au fil du bloc.</p>', m, count=1, flags=re.S)
    m = re.sub(r'<nav class="page-toc">.*?</nav>', "", m, count=1, flags=re.S)
    m = re.sub(r'(<div class="fil">.*<span>)[^<]*(</span></div>)', r"\1Mes compétences\2", m, count=1)
    m = re.sub(r'<nav class="prevnext">.*?</nav>', "", m, count=1, flags=re.S)
    m = m.replace("nav-item active", "nav-item")
    d, f = m.index('<article class="content">') + len('<article class="content">'), m.index("</article>")
    return m[:d] + "\n" + corps + "\n" + m[f:]


def completer_sommaire(page):
    """Ajoute au sommaire de la page les titres de niveau 2 apportés par les aides."""
    m = re.search(r'<nav class="page-toc">.*?</nav>', page, flags=re.S)
    if not m:
        return page
    toc = m.group(0)
    dernier = None
    for t in re.finditer(r'<h2 id="([^"]*)"[^>]*>(.*?)</h2>', page, flags=re.S):
        ancre, titre = t.group(1), re.sub(r"<[^>]+>", "", t.group(2)).strip()
        if f'href="#{ancre}"' in toc:
            dernier = ancre
            continue
        ligne = f'{DEBUT}<li><a href="#{ancre}">{titre}</a></li>{FIN}'
        if dernier:
            i = toc.index("</li>", toc.index(f'href="#{dernier}"')) + 5
            if toc[i:i + len(FIN)] == FIN:
                i += len(FIN)
        else:
            i = toc.index("<ul>") + 4
        toc = toc[:i] + ligne + toc[i:]
        dernier = ancre
    return page[:m.start()] + toc + page[m.end():]


def habiller(page, racine, prefixe, actif):
    """Feuille de style, script et entrée « Mes compétences » du menu."""
    if f"{racine}apprendre.css" not in page:
        page = page.replace("</head>", f'{DEBUT}<link rel="stylesheet" href="{racine}apprendre.css">{FIN}</head>', 1)
    i = page.rindex("</body>")
    page = page[:i] + f'{DEBUT}<script src="{racine}apprendre.js"></script>{FIN}' + page[i:]
    m = re.search(r'<div class="nav-item[^"]*"><a class="nav-link" href="[^"]*glossaire\.html"', page)
    if m:
        page = (page[:m.start()] + f'{DEBUT}<div class="nav-item{" active" if actif else ""}"><a class="nav-link" href="{prefixe}competences.html">Mes compétences</a></div>{FIN}' + page[m.start():])
    return page


def main():
    global SITE_BLOC
    site = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ICI.parents[1]
    for bloc in ("bloc1", "bloc2", "bloc3"):
        base, src = site / bloc, ICI / bloc
        SITE_BLOC = base
        if not (base / "index.html").exists():
            continue
        comp = yaml.safe_load((src / "competences.yaml").read_text(encoding="utf-8")) if (src / "competences.yaml").exists() else {}
        regles = yaml.safe_load((src / "corrections.yaml").read_text(encoding="utf-8")) if (src / "corrections.yaml").exists() else []
        faites = 0
        for p in sorted(base.rglob("*.html")):
            if p.parent.name == "evaluation" or p.name == "competences.html":
                continue
            avant = p.read_text(encoding="utf-8")
            page = corriger(nettoyer(avant), regles or [], p.stem)
            sous = p.parent != base
            prefixe, racine = ("../", "../../") if sous else ("", "../")
            inserts = []
            md = src / f"{p.stem}.md"
            if md.exists():
                inserts += [(position(page, g, c, md.name), rendre(t, prefixe)) for g, c, t in ajouts(md)]
            cle = p.stem.split("-")[0] + ("bis" if "-bis-" in p.stem else "")
            if cle in comp and p.parent.name == "tp":
                liste = comp[cle]["competences"]
                ts = titres(page)
                d = next((t[0] for t in ts if t[3].startswith(("ce-que-vous-cons", "le-déroulé", "partie-a", "étape-1"))), ts[1][0] if len(ts) > 1 else ts[0][0])
                inserts.append((d, encadre_competences(liste)))
                fin = next((t[0] for t in ts if t[3].startswith("dépannage")), None)
                aller = next((t[0] for t in ts if t[3].startswith("pour-aller-plus-loin")), None)
                inserts.append((aller or page.index("</article>"), bilan(liste, cle, prefixe)))
            for pos, h in sorted(enumerate(inserts), key=lambda x: (x[1][0], x[0]), reverse=True):
                pos, h = h
                page = page[:pos] + DEBUT + h + "\n" + FIN + page[pos:]
            page = habiller(completer_sommaire(page), racine, prefixe, False)
            if page != avant:
                p.write_text(page, encoding="utf-8")
                faites += 1
        if comp:
            modele = nettoyer((base / "glossaire.html").read_text(encoding="utf-8"))
            (base / "competences.html").write_text(habiller(page_competences(bloc, comp, modele), "../", "", True), encoding="utf-8")
        print(f"{bloc} : {faites} page(s) mise(s) à jour")


if __name__ == "__main__":
    main()
