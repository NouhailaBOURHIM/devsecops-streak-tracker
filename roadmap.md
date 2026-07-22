# Roadmap DevSecOps — Mini-projet n°1 + Plan de 6 mois

> Hypothèse de travail : 10 à 15 h par semaine. Si tu as plus de temps, compresse les mois 1-2 ; si tu en as moins, étale sur 8-9 mois plutôt que de sauter des étapes.

---

# PARTIE 1 — Mini-projet n°1 : Pipeline DevSecOps complet

## Objectif final

Une application volontairement vulnérable (OWASP Juice Shop) déployée automatiquement via GitHub Actions, avec un pipeline qui :

1. Scanne les secrets (Gitleaks)
2. Analyse le code statiquement — SAST (Semgrep)
3. Scanne les dépendances — SCA (Trivy)
4. Construit l'image Docker et la scanne (Trivy)
5. Déploie l'app dans un conteneur
6. Lance un scan dynamique — DAST (OWASP ZAP)
7. **Bloque le pipeline** si une vulnérabilité critique est détectée
8. Remonte tous les résultats dans l'onglet "Security" de GitHub (format SARIF)

## Prérequis (à installer avant de commencer)

- Un compte GitHub (gratuit — GitHub Actions offre 2000 min/mois)
- Git installé et configuré en local
- Docker Desktop (ou Docker Engine sur Linux)
- Un éditeur : VS Code recommandé

## Étape 1 — Mise en place du dépôt (Jour 1-2)

1. Crée un dépôt GitHub : `devsecops-pipeline-lab`
2. Fork ou clone OWASP Juice Shop : `https://github.com/juice-shop/juice-shop` — ou plus simple : crée ton propre repo et référence l'image officielle `bkimminich/juice-shop`
3. Alternative plus légère si Juice Shop est trop lourd : crée une petite app Node.js ou Python (Flask) avec quelques vulnérabilités volontaires (injection SQL, secret codé en dur, dépendance obsolète). C'est même MIEUX pour le portfolio car tu comprendras chaque vulnérabilité.
4. Ajoute un `Dockerfile` pour ton app
5. Vérifie que `docker build` et `docker run` fonctionnent en local

**Livrable :** l'app tourne en local dans un conteneur.

## Étape 2 — Pipeline CI de base (Jour 3-4)

1. Crée `.github/workflows/devsecops.yml`
2. Déclencheurs : `push` et `pull_request` sur `main`
3. Premier job simple : checkout du code + build + tests unitaires (même un seul test suffit)
4. Vérifie que le pipeline passe au vert sur GitHub

**Notion clé à comprendre :** structure d'un workflow (jobs, steps, runners), comment les jobs se déclenchent et se chaînent (`needs:`).

## Étape 3 — Scan de secrets avec Gitleaks (Jour 5-6)

1. Ajoute un job `secrets-scan` avec l'action `gitleaks/gitleaks-action@v2`
2. Teste-le : commite volontairement une fausse clé AWS (`AKIA...`) dans un fichier → le pipeline doit devenir rouge
3. Retire le faux secret, apprends à utiliser `.gitleaksignore` pour les faux positifs

**Livrable :** capture d'écran du pipeline qui bloque un secret — garde-la pour ton article de blog.

## Étape 4 — SAST avec Semgrep (Semaine 2, jour 1-2)

1. Ajoute un job `sast` utilisant `semgrep/semgrep-action` ou simplement `semgrep ci` dans un conteneur
2. Utilise les règles par défaut : `p/default` + `p/owasp-top-ten`
3. Configure la sortie au format SARIF et uploade-la avec `github/codeql-action/upload-sarif`
4. Va dans l'onglet **Security → Code scanning** de ton repo : tes findings y apparaissent

**Notion clé :** différence SAST (analyse le code source) vs DAST (attaque l'app qui tourne).

## Étape 5 — SCA : scan des dépendances (Semaine 2, jour 3)

1. Ajoute un job avec `aquasecurity/trivy-action` en mode `fs` (filesystem) pour scanner `package.json` / `requirements.txt`
2. Configure `exit-code: 1` et `severity: CRITICAL,HIGH` → le pipeline échoue si dépendance critique
3. Teste avec une vieille dépendance connue vulnérable (ex : `lodash@4.17.15`)

## Étape 6 — Build + scan de l'image Docker (Semaine 2, jour 4-5)

1. Job `build-image` : build de l'image avec un tag basé sur le SHA du commit
2. Scan de l'image avec Trivy en mode `image`
3. Bloque sur CRITICAL uniquement (les images de base ont souvent des HIGH difficiles à corriger — c'est une vraie décision d'ingénieur à documenter)
4. Bonus : pousse l'image vers GitHub Container Registry (ghcr.io)

**Notion clé :** vulnérabilités de l'image de base vs de ton code. Essaie de passer de `node:18` à `node:18-alpine` ou une image distroless et observe la différence dans le rapport Trivy — excellent contenu de blog.

## Étape 7 — DAST avec OWASP ZAP (Semaine 3, jour 1-3)

1. Job `dast` : lance ton conteneur dans le runner (`docker run -d -p 3000:3000 ...`)
2. Attends que l'app réponde (boucle `curl` avec retry)
3. Lance `zaproxy/action-baseline` contre `http://localhost:3000`
4. Le rapport ZAP est publié en artefact du pipeline

## Étape 8 — Quality gates et finitions (Semaine 3, jour 4-5)

1. Chaîne les jobs logiquement : secrets → SAST/SCA en parallèle → build+scan image → deploy éphémère → DAST
2. Ajoute une protection de branche : merge sur `main` impossible si le pipeline est rouge
3. Ajoute des badges de statut dans le README
4. Rédige un **README exemplaire** : schéma du pipeline (fais-le avec draw.io ou Mermaid), justification de chaque outil, comment reproduire

## Étape 9 — L'article de blog (Semaine 3-4)

Titre suggéré : *« J'ai construit un pipeline DevSecOps complet avec GitHub Actions : Gitleaks, Semgrep, Trivy et ZAP »*

Structure : le problème → l'architecture (schéma) → chaque étape avec un extrait de config → ce qui a cassé et pourquoi → les leçons. Publie sur Dev.to + LinkedIn.

---

# PARTIE 2 — Plan de 6 mois

## Mois 1 — Fondations + Mini-projet n°1

- **Semaines 1-3 :** le mini-projet n°1 ci-dessus (c'est ta priorité absolue)
- **En parallèle (30 min-1h/jour) :** Coursera — *Google Cybersecurity Professional Certificate* (si bases sécurité fragiles) OU *IBM DevOps and Software Engineering* (si bases dev fragiles). Vise 2-3 modules ce mois-ci, pas la totalité.
- **Semaine 4 :** rédaction et publication de l'article de blog n°1
- **Compétences consolidées :** Git, Docker, GitHub Actions, SAST/DAST/SCA, lecture de rapports de vulnérabilités

## Mois 2 — Linux, scripting et durcissement

- **Scripting :** Bash avancé (boucles, `awk`/`sed`, gestion d'erreurs) + Python pour l'automatisation (écrire un script qui parse un rapport JSON de Trivy et génère un résumé — réutilisable plus tard pour ton projet IA)
- **Linux security :** permissions, utilisateurs, SSH durci, `systemd`, pare-feu (ufw/iptables). Pratique sur une VM locale ou une instance cloud gratuite (Oracle Cloud Free Tier, ou AWS Free Tier)
- **Mini-livrable :** un script Python `trivy-report-summarizer` publié sur GitHub
- **Coursera :** continuer le certificat entamé (encore 2-3 modules)
- **Blog n°2 :** « Durcir un serveur Linux : ma checklist en 15 points » ou ton retour sur le script Trivy

## Mois 3 — Kubernetes (préparation CKA)

- **Formation :** cours CKA de Mumshad Mannambeth (Udemy, ~15-20 €) ou KodeKloud — inclut les labs indispensables. **Ce n'est PAS sur Coursera et c'est normal.**
- **Rythme :** 1-2 sections par semaine + labs. Sujets : pods, deployments, services, ingress, volumes, RBAC, networking, troubleshooting
- **Pratique locale :** installe `kind` ou `minikube`, redéploie ton app Juice Shop dessus avec des manifests YAML écrits à la main
- **Fin de mois :** termine le certificat Coursera (mois 1-3 = 3 mois, c'est le rythme réaliste)
- **Blog n°3 :** « De Docker à Kubernetes : j'ai migré mon app vulnérable » 

## Mois 4 — Certification CKA + Terraform

- **Semaines 1-2 :** révisions intensives CKA — fais les simulateurs **killer.sh** (2 sessions incluses avec l'examen). Si tu scores 70 %+ sur killer.sh, tu es prêt.
- **PASSE LA CKA** (achat pendant une promo si possible : ~200 $ au lieu de 395 $)
- **Semaines 3-4 :** Terraform — cours HashiCorp Learn (gratuit et officiel). Déploie une petite infra (VPC + instance + groupe de sécurité) sur AWS Free Tier
- **Ajoute la sécurité :** intègre **Checkov** dans un pipeline GitHub Actions qui valide ton Terraform → c'est ton mini-projet IaC
- **Blog n°4 :** ton retour d'expérience CKA (ces articles sont très lus et très partagés)

## Mois 5 — Sécurité Kubernetes (Mini-projet n°2 + début CKS)

- **Mini-projet n°2 : cluster Kubernetes durci**
  - Policies avec **Kyverno** (bloquer les images non signées, interdire `privileged: true`, forcer les limits)
  - Détection runtime avec **Falco** (déclenche une alerte quand quelqu'un ouvre un shell dans un pod)
  - Scan de conformité **CIS Benchmark** avec kube-bench
  - Network Policies : isole tes namespaces
- **Formation CKS :** commence le cours CKS (KodeKloud ou Killer Shell). Prérequis : ta CKA du mois 4 ✅
- **Blog n°5 :** « J'ai attaqué mon propre cluster Kubernetes, voici ce que Falco a vu »

## Mois 6 — Supply chain + CKS + projet IA

- **Mini-projet n°3 : supply chain sécurisée**
  - Génère un SBOM avec **Syft** dans ton pipeline du mois 1
  - Signe tes images avec **Cosign** (Sigstore, mode keyless avec GitHub OIDC)
  - Dans ton cluster : policy Kyverno `verifyImages` qui refuse toute image non signée
- **Touche IA (différenciant) :** reprends ton script Python du mois 2 et branche-le sur l'API Claude ou un LLM local — il résume les rapports Trivy/ZAP et propose des correctifs priorisés. Petit effort, gros effet portfolio.
- **CKS :** révisions + simulateur killer.sh → **passe la CKS** fin du mois 6 ou début du mois 7
- **Blog n°6 :** « SBOM + Cosign : personne ne déploie d'image non signée sur mon cluster » ou « J'ai branché un LLM sur mes rapports de vulnérabilités »

---

## Bilan à 6 mois — ce que tu auras

| Catégorie | Acquis |
|---|---|
| Certifications | 1 certificat Coursera + **CKA** + CKS (passée ou imminente) |
| Portfolio GitHub | 3 projets solides + 1 outil Python/IA |
| Blog | 6 articles publiés (Dev.to + LinkedIn) |
| Compétences | CI/CD sécurisé, Docker, Kubernetes, Terraform, policies, supply chain, bases IA/sécurité |

## Les 3 règles pour tenir la distance

1. **Le projet avant le cours.** Si tu dois choisir entre finir un module Coursera et faire avancer ton pipeline, choisis le pipeline. Les recruteurs cliquent sur GitHub avant de lire les certifs.
2. **Publie imparfait.** Un article de blog moyen publié vaut mieux qu'un article parfait en brouillon. Un article par mois, non négociable.
3. **Documente tes échecs.** Chaque fois qu'un truc casse (et ça cassera), note-le. C'est la matière première de tes meilleurs articles et de tes futures réponses en entretien.

## Après le mois 6 (aperçu)

Mois 7-12 : AWS Security Specialty, Vault, un projet SIEM (Wazuh), approfondissement MLSecOps, et candidatures ciblées — avec ce portfolio, tu seras déjà largement au-dessus de la moyenne des candidats.
