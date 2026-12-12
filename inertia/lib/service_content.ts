export type ServiceContent = {
  slug: string
  title: string
  shortTitle: string
  description: string
  eyebrow: string
  introduction: string
  situations: string[]
  deliverables: string[]
  process: Array<{ title: string; description: string }>
  keywords: string[]
}

export const services: ServiceContent[] = [
  {
    slug: 'developpement-web-freelance',
    title: 'Développement web freelance',
    shortTitle: 'Développement web',
    description: 'Développement full stack à Aix-en-Provence. Applications web, logiciels métier, API et intégrations sur mesure avec Hugo Combe.',
    eyebrow: 'Développement logiciel',
    introduction: 'Je conçois et développe des applications web de l’interface à la base de données. J’accompagne les équipes qui souhaitent lancer un produit, remplacer un processus manuel par un outil métier ou ajouter des fonctionnalités à une application existante.',
    situations: [
      'Transformer un prototype en première version utilisable par vos équipes ou vos clients.',
      'Centraliser le suivi de vos clients, dossiers ou opérations dans une application métier.',
      'Connecter des services existants via une API ou automatiser une tâche répétitive.',
    ],
    deliverables: [
      'Application web utilisable sur ordinateur, mobile et tablette selon le projet.',
      'Interface d’administration, espaces utilisateurs ou intégrations avec vos outils.',
      'Code source et tests adaptés aux fonctionnalités livrées.',
      'Instructions pour déployer l’application et reprendre sa maintenance.',
    ],
    process: [
      { title: 'Cadrer', description: 'Identifier les usages prioritaires, les données à gérer et les contraintes de votre équipe.' },
      { title: 'Prototyper', description: 'Valider les parcours essentiels à partir de cas concrets.' },
      { title: 'Développer', description: 'Construire les fonctionnalités, tester les parcours et préparer la mise en ligne.' },
      { title: 'Livrer', description: 'Documenter le projet et transmettre les éléments utiles à sa prise en main.' },
    ],
    keywords: ['développeur web freelance', 'full stack', 'application web', 'logiciel métier', 'API'],
  },
  {
    slug: 'direction-technique-production-live',
    title: 'Direction technique pour production live',
    shortTitle: 'Direction technique live',
    description: 'Préparation, coordination et sécurisation technique de productions live, événements esport et directs multi-intervenants avec Hugo Combe.',
    eyebrow: 'Production live',
    introduction: 'J’aide les équipes de production à transformer un besoin éditorial en dispositif technique exploitable. L’intervention couvre le cadrage des flux, des responsabilités et des points de contrôle, puis l’accompagnement de la préparation jusqu’au direct.',
    situations: [
      'Une production réunit plusieurs intervenants, postes de régie ou sources distantes.',
      'Le conducteur éditorial doit être traduit en actions et responsabilités techniques claires.',
      'L’équipe veut réduire les zones d’incertitude avant le jour J et disposer d’un plan de reprise.',
    ],
    deliverables: [
      'Architecture fonctionnelle des flux vidéo, audio, data et retours.',
      'Plan de préparation, checklist de validation et répartition des responsabilités.',
      'Runbook d’exploitation et scénarios de repli adaptés au dispositif.',
      'Support de répétition, supervision ou coordination pendant le direct selon la mission.',
    ],
    process: [
      { title: 'Cadrer', description: 'Recueillir le format, les contraintes, les outils déjà choisis et les critères de réussite.' },
      { title: 'Concevoir', description: 'Définir les flux, les dépendances, les contrôles et les solutions de repli utiles.' },
      { title: 'Éprouver', description: 'Tester les chemins critiques, documenter les écarts et préparer la répétition.' },
      { title: 'Exploiter', description: 'Coordonner ou assister la régie, puis capitaliser sur le retour d’expérience.' },
    ],
    keywords: ['direction technique', 'production live', 'régie', 'streaming', 'esport'],
  },
  {
    slug: 'regie-obs-vmix-freelance',
    title: 'Régie OBS et vMix freelance',
    shortTitle: 'Régie OBS & vMix',
    description: 'Conception, préparation et exploitation de régies OBS Studio ou vMix pour directs, événements, créateurs et productions en ligne.',
    eyebrow: 'Régie vidéo',
    introduction: 'OBS Studio et vMix peuvent couvrir des productions très différentes. Je prépare une régie cohérente avec le format, l’équipe et le niveau de redondance attendu, sans empiler des fonctions inutiles qui compliqueraient l’exploitation.',
    situations: [
      'Créer une régie à partir d’un conducteur, de sources distantes et d’habillages existants.',
      'Reprendre un setup devenu difficile à maintenir ou trop fragile pour un événement.',
      'Renforcer ponctuellement une équipe pour préparer, opérer ou documenter la diffusion.',
    ],
    deliverables: [
      'Scènes, entrées, sorties, bus, raccourcis et profils organisés pour l’exploitation.',
      'Intégration des habillages, navigateurs, retours, enregistrements et destinations de diffusion.',
      'Checklist de démarrage, tests de charge utiles et procédure de sauvegarde de la configuration.',
      'Documentation de passation lisible par les autres opérateurs de l’équipe.',
    ],
    process: [
      { title: 'Choisir', description: 'Valider OBS, vMix ou une combinaison selon les entrées, sorties et opérateurs.' },
      { title: 'Assembler', description: 'Construire une configuration nommée, ordonnée et adaptée au conducteur.' },
      { title: 'Tester', description: 'Vérifier les sources, retours, enregistrements, pertes de signal et chemins de secours.' },
      { title: 'Transmettre', description: 'Documenter les actions récurrentes et les réponses aux incidents probables.' },
    ],
    keywords: ['régie OBS', 'vMix freelance', 'OBS Studio', 'production streaming', 'régie live'],
  },
  {
    slug: 'developpement-outils-broadcast',
    title: 'Développement d’outils broadcast sur mesure',
    shortTitle: 'Outils broadcast',
    description: 'Développement d’interfaces, automatisations et outils temps réel conçus pour les usages concrets d’une régie et d’une production live.',
    eyebrow: 'Développement logiciel',
    introduction: 'Quand un tableur, un navigateur source ou une succession de manipulations manuelles ne suffit plus, je construis l’outil manquant autour du fonctionnement réel de la production. Le développement reste orienté exploitation : lisibilité, reprise et simplicité sous pression.',
    situations: [
      'Centraliser des données ou commandes dispersées entre plusieurs services.',
      'Créer une interface opérateur, un widget OBS ou un tableau de bord temps réel.',
      'Automatiser une tâche répétitive sans rendre la régie dépendante d’une boîte noire.',
    ],
    deliverables: [
      'Cadrage fonctionnel et prototype validable par les futurs opérateurs.',
      'Application, interface ou intégration adaptée aux systèmes déjà utilisés.',
      'Gestion explicite des erreurs, états de connexion et modes dégradés pertinents.',
      'Documentation de déploiement, d’exploitation et de maintenance.',
    ],
    process: [
      { title: 'Observer', description: 'Comprendre les manipulations, délais et erreurs possibles sur le terrain.' },
      { title: 'Prototyper', description: 'Valider rapidement les parcours et les informations réellement nécessaires.' },
      { title: 'Fiabiliser', description: 'Traiter les états, erreurs, reconnexions, journaux et limites des services tiers.' },
      { title: 'Documenter', description: 'Faciliter le déploiement, la passation et les évolutions futures.' },
    ],
    keywords: ['développement broadcast', 'outil régie', 'widget OBS', 'temps réel', 'automatisation live'],
  },
  {
    slug: 'production-streaming-esport',
    title: 'Production streaming esport',
    shortTitle: 'Streaming esport',
    description: 'Préparation technique et exploitation de streams esport : flux de jeu, talents, habillage, données temps réel et coordination de régie.',
    eyebrow: 'Esport',
    introduction: 'Une production esport combine rythme éditorial, sources de jeu, talents, habillage et données. J’interviens pour rendre ces briques compréhensibles par la régie et robustes face aux changements de dernière minute inhérents au direct.',
    situations: [
      'Préparer un tournoi, une émission ou une activation de marque diffusée en direct.',
      'Coordonner plusieurs sources de jeu, observateurs, commentateurs et éléments graphiques.',
      'Fiabiliser une production existante avant une échéance publique importante.',
    ],
    deliverables: [
      'Cartographie des sources, retours, communications et responsabilités.',
      'Préparation de la régie et des changements de séquence liés au format compétitif.',
      'Intégration ou cadrage des overlays, scores et données utiles à l’antenne.',
      'Tests, répétition, procédures d’incident et accompagnement d’exploitation.',
    ],
    process: [
      { title: 'Décomposer', description: 'Relier le format du tournoi aux sources, talents, données et séquences d’antenne.' },
      { title: 'Préparer', description: 'Configurer les postes et clarifier les échanges entre production, régie et jeu.' },
      { title: 'Répéter', description: 'Tester les transitions, retards, changements de match et pertes de source.' },
      { title: 'Débriefer', description: 'Consigner les incidents, décisions et améliorations avant la production suivante.' },
    ],
    keywords: ['production esport', 'streaming esport', 'régie esport', 'overlay esport', 'broadcast gaming'],
  },
]

export function findService(slug: string): ServiceContent | undefined {
  return services.find((service) => service.slug === slug)
}
