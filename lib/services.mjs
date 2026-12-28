// Pages de services. Règles : décrire ce que montrent les réalisations et l'atelier, expliquer le métier,
// ne promettre ni prix, ni délai, ni certification que l'atelier n'a pas confirmés.
// `photos` : « dossier/fichier » du portfolio (lib/portfolio.mjs).
/** @type {{ slug: string, name: string, seoTitle: string, seoDescription: string, title: string, short: string, answer: string, photos: string[], sections: { title: string, text?: string[], list?: string[], ordered?: boolean }[], projects: string[], related: string[], faq: [string, string][] }[]} */
export const services = [
  {
    slug: "menuiserie-sur-mesure",
    name: "Menuiserie sur mesure",
    seoTitle: "Menuiserie sur mesure à Paris et Île-de-France",
    seoDescription: "Portes, habillages muraux, placards et panneaux bois fabriqués dans notre atelier d’Aulnay-sous-Bois, puis posés à Paris et en Île-de-France.",
    title: "Menuiserie intérieure sur mesure",
    short: "Portes, habillages muraux, panneaux et ouvrages en bois, fabriqués à l’atelier et ajustés au lieu.",
    answer:
      "Atelier ZADAR fabrique des menuiseries intérieures sur mesure dans son propre atelier, à Aulnay-sous-Bois : portes, habillages muraux, panneaux, placards et éléments courbes. Les ouvrages sont dessinés aux dimensions du lieu, assemblés à l’atelier, puis posés et ajustés sur place, à Paris et en Île-de-France.",
    photos: ["salon-et-bar-bois-et-pierre/portes-coulissantes-bois", "atelier/porte-vitree-en-atelier"],
    sections: [
      {
        title: "Les ouvrages que nous fabriquons",
        list: [
          "Portes coulissantes et portes intégrées à un habillage",
          "Habillages muraux et panneaux de bois toute hauteur",
          "Placards et rangements encastrés",
          "Claustras, arches et panneaux ajourés",
          "Éléments courbes : colonnes, angles arrondis, cloisons cintrées",
        ],
      },
      {
        title: "Bois massif, placage ou panneau : comment choisir",
        text: [
          "Le bois massif se travaille, se ponce et se répare, mais il bouge avec l’humidité de l’air : il demande des assemblages qui le laissent respirer. Le placage est une fine feuille de bois véritable collée sur un panneau stable ; il convient aux grandes surfaces planes, comme un mur habillé ou une porte toute hauteur.",
          "Le MDF offre une surface lisse, adaptée à la peinture. Le contreplaqué, fait de plis croisés, résiste bien à la flexion. Un même ouvrage associe souvent plusieurs matériaux : le bon choix dépend de l’usage, de la portée, de l’humidité de la pièce et de la finition attendue.",
        ],
      },
      {
        title: "De la prise de cotes à la pose",
        text: [
          "Murs, sols et plafonds sont rarement droits, surtout dans l’ancien. Les dimensions doivent donc être relevées sur place avant la fabrication. À l’atelier, les pièces sont débitées, façonnées, assemblées puis finies. La pose sert ensuite à régler les jeux, les alignements et les raccords avec les murs.",
        ],
      },
    ],
    projects: ["salon-et-bar-bois-et-pierre", "entree-pierre-et-bois", "interieur-sous-les-toits"],
    related: ["bibliotheques-et-rangements", "mobilier-sur-mesure", "renovation-interieure"],
    faq: [
      ["Quelle différence entre un menuisier et un agenceur ?", "Le menuisier fabrique et pose des ouvrages en bois : portes, placards, habillages. L’agenceur organise un espace entier et coordonne ces ouvrages avec la lumière, les revêtements et le mobilier. Atelier ZADAR réunit les deux : les éléments sont conçus pour le lieu, puis fabriqués dans son atelier."],
      ["Peut-on fabriquer des menuiseries courbes ?", "Oui. Plusieurs réalisations de l’atelier en comportent : îlot de bar aux extrémités arrondies, bibliothèque d’angle galbée, meuble bas courbe ou cloisons cintrées à lames."],
      ["Une menuiserie sur mesure convient-elle à un logement mansardé ?", "Oui, c’est l’un des cas où elle est la plus utile. Dans notre réalisation « Un intérieur sous les toits », l’entrée, l’enfilade et la console suivent les pentes du toit."],
    ],
  },
  {
    slug: "mobilier-sur-mesure",
    name: "Mobilier sur mesure",
    seoTitle: "Mobilier sur mesure à Paris : fabrication en atelier",
    seoDescription: "Meubles TV, bars, bureaux, tables et têtes de lit sur mesure, dessinés pour votre lieu et fabriqués dans notre atelier en Île-de-France.",
    title: "Mobilier sur mesure, fabriqué en atelier",
    short: "Meubles TV, bars, bureaux, tables, consoles et têtes de lit, dessinés pour un lieu précis.",
    answer:
      "Atelier ZADAR dessine et fabrique du mobilier sur mesure en bois : meubles TV suspendus, bars, bureaux, tables, consoles et têtes de lit. Chaque meuble est pensé pour une pièce, un usage et des dimensions précises, puis fabriqué dans l’atelier d’Aulnay-sous-Bois et installé à Paris ou en Île-de-France.",
    photos: ["bureau-et-bibliotheque-lumineuse/bureau-vue-ensemble", "atelier/table-teintee"],
    sections: [
      {
        title: "Exemples de meubles réalisés",
        list: [
          "Bar avec îlot arrondi et vitrines éclairées",
          "Meuble multimédia suspendu, avec niches et banc bas",
          "Bureau à piètements cannelés",
          "Têtes de lit en bois et textile, avec chevets et prises intégrés",
          "Meuble bas d’angle galbé recevant une vasque",
          "Tables en bois teinté ou verni",
        ],
      },
      {
        title: "Ce que le sur-mesure change vraiment",
        text: [
          "Un meuble sur mesure exploite un angle, une niche ou une hauteur sous plafond qu’un meuble standard laisse perdus. Il permet aussi d’intégrer dès la fabrication ce qui s’ajoute mal ensuite : éclairage, passage des câbles, prises, ventilation des appareils.",
          "Il a une contrepartie : il est conçu pour un lieu donné. Avant de commencer, il est utile de décider si le meuble doit rester en place ou pouvoir être déplacé un jour, car cela change sa construction et ses fixations.",
        ],
      },
      {
        title: "Teintes et finitions",
        text: [
          "La même essence change beaucoup selon la teinte et le vernis. À l’atelier, des essais sont faits sur le bois avant d’appliquer la finition sur le meuble : nos photographies montrent ces essais de teinte, la comparaison avec un échantillon et le passage en cabine de finition.",
        ],
      },
    ],
    projects: ["bureau-et-bibliotheque-lumineuse", "arche-minerale-et-meuble-courbe", "chambres-et-tetes-de-lit-sur-mesure"],
    related: ["meuble-tv-et-bar-sur-mesure", "tete-de-lit-et-chambre-sur-mesure", "bibliotheques-et-rangements"],
    faq: [
      ["Comment préparer une demande de meuble sur mesure ?", "Indiquez l’usage du meuble, les dimensions approximatives de l’emplacement et la localisation du projet. Des photographies de la pièce et quelques images d’inspiration aident beaucoup. Un budget indicatif est utile, mais facultatif."],
      ["Un éclairage peut-il être intégré au meuble ?", "Oui. Niches, vitrines et étagères éclairées apparaissent dans plusieurs de nos réalisations. L’éclairage se prévoit dès le dessin, car il faut loger les profils, les câbles et l’alimentation."],
      ["Peut-on associer le bois à d’autres matières ?", "Oui. Nos réalisations associent le bois à des habillages effet pierre ou marbre, au textile et au verre."],
    ],
  },
  {
    slug: "meuble-tv-et-bar-sur-mesure",
    name: "Meuble TV et bar sur mesure",
    seoTitle: "Meuble TV et bar sur mesure à Paris et en IDF",
    seoDescription: "Mur TV suspendu, meuble multimédia, bar avec îlot et vitrines éclairées : un exemple réalisé, les points techniques à prévoir et la fabrication en atelier.",
    title: "Meuble TV, mur multimédia et bar sur mesure",
    short: "Murs multimédias suspendus, bars avec îlot, vitrines et niches éclairées pour le salon.",
    answer:
      "Atelier ZADAR fabrique des meubles TV, des murs multimédias et des bars sur mesure en bois, avec niches, vitrines et éclairage intégrés. Ils sont dessinés aux dimensions du salon, préparés dans l’atelier d’Aulnay-sous-Bois, puis installés à Paris et en Île-de-France.",
    photos: ["salon-et-bar-bois-et-pierre/salon-meuble-suspendu", "salon-et-bar-bois-et-pierre/bar-vue-ensemble"],
    sections: [
      {
        title: "Un exemple : un salon et son bar",
        text: [
          "Dans « Salon & bar, bois et pierre », le mur multimédia suspendu réunit rangements, niches éclairées et banc bas. De l’autre côté de grandes portes coulissantes, un îlot aux extrémités arrondies fait face à un meuble haut vitré, adossé à un habillage effet pierre.",
        ],
      },
      {
        title: "Meuble TV : ce qu’il faut prévoir",
        list: [
          "Les dimensions et le poids de l’écran, ainsi que son type de fixation",
          "La nature du mur : un meuble suspendu demande un support capable de le porter",
          "Le passage des câbles et l’accès aux prises une fois le meuble posé",
          "L’aération des appareils enfermés dans une niche ou derrière une façade",
          "La hauteur de l’écran par rapport aux assises",
        ],
      },
      {
        title: "Bar : les dimensions utiles",
        text: [
          "À titre de repère, un plan de bar se situe souvent autour de 110 cm de haut avec des tabourets hauts, et un plan de cuisine autour de 90 cm. Il faut aussi laisser un dégagement pour les genoux sous le plateau et un passage confortable derrière les assises.",
          "Si le bar comprend un point d’eau ou un réfrigérateur, les arrivées, l’évacuation et l’alimentation se décident avant la fabrication.",
        ],
      },
    ],
    projects: ["salon-et-bar-bois-et-pierre"],
    related: ["mobilier-sur-mesure", "agencement-interieur", "bibliotheques-et-rangements"],
    faq: [
      ["Un meuble TV peut-il être entièrement suspendu ?", "Oui, si le mur peut porter la charge. Sur une cloison légère, un renfort est généralement à prévoir. Dans notre réalisation « Salon & bar, bois et pierre », le meuble multimédia est suspendu."],
      ["Comment cacher les câbles d’un meuble TV ?", "En prévoyant leur passage dans le meuble ou derrière l’habillage dès le dessin, avec une trappe ou une façade qui permet d’y accéder plus tard."],
      ["Peut-on assortir le bar et le meuble TV ?", "Oui. Reprendre le même bois, les mêmes arrondis et les mêmes niches éclairées relie les deux espaces, comme dans la réalisation présentée sur cette page."],
    ],
  },
  {
    slug: "tete-de-lit-et-chambre-sur-mesure",
    name: "Tête de lit et chambre sur mesure",
    seoTitle: "Tête de lit et chambre sur mesure à Paris",
    seoDescription: "Têtes de lit en bois et textile, chevets intégrés, placards toute hauteur et niches éclairées : quatre chambres réalisées et conseils pour préparer la vôtre.",
    title: "Tête de lit et aménagement de chambre sur mesure",
    short: "Têtes de lit en bois et textile, chevets, placards toute hauteur, niches éclairées et coiffeuses.",
    answer:
      "Atelier ZADAR conçoit et fabrique des têtes de lit et des aménagements de chambre sur mesure : panneaux en bois et textile, chevets et prises intégrés, placards toute hauteur, niches éclairées et coiffeuses. Les éléments sont préparés à Aulnay-sous-Bois et installés à Paris et en Île-de-France.",
    photos: ["chambres-et-tetes-de-lit-sur-mesure/chambre-verte-tete-de-lit", "chambres-et-tetes-de-lit-sur-mesure/chambre-capitonnee-coiffeuse"],
    sections: [
      {
        title: "Quatre chambres, quatre têtes de lit",
        list: [
          "Grande tête de lit enveloppante en textile clair et montants en bois",
          "Panneaux terracotta cernés de bois, avec chevet suspendu",
          "Lignes arrondies vert profond et appliques en laiton",
          "Capitonnage vertical souligné d’une ligne lumineuse",
        ],
      },
      {
        title: "Dimensions et prises : les points à fixer tôt",
        text: [
          "La largeur de la tête de lit dépend du couchage et des chevets : elle peut s’arrêter au lit ou courir sur tout le mur. Sa hauteur se règle avec l’épaisseur du matelas et du sommier, pour que le dos trouve un appui en position assise.",
          "Interrupteurs, prises et liseuses se placent d’après la hauteur du matelas et la position des chevets. Les câbles doivent être tirés avant la pose des panneaux.",
        ],
      },
      {
        title: "Relier le lit et les rangements",
        text: [
          "Dans nos réalisations, les placards toute hauteur se fondent dans les murs et laissent place à une niche éclairée près du lit. Cette niche sert de chevet et évite l’effet de bloc d’un grand placard.",
        ],
      },
    ],
    projects: ["chambres-et-tetes-de-lit-sur-mesure"],
    related: ["bibliotheques-et-rangements", "mobilier-sur-mesure", "agencement-interieur"],
    faq: [
      ["Peut-on intégrer les chevets et les prises à la tête de lit ?", "Oui. Plusieurs chambres présentées sur ce site comportent des chevets et des prises intégrés. Leur position se décide avant la fabrication."],
      ["Bois ou textile pour une tête de lit ?", "Le bois se nettoie facilement et vieillit bien. Le textile est plus confortable pour s’adosser et absorbe une partie du bruit. Les deux se combinent : un panneau textile cerné d’un cadre en bois, par exemple."],
      ["Peut-on aménager toute la chambre en même temps ?", "Oui. Tête de lit, chevets, placards et coiffeuse peuvent être dessinés ensemble, ce qui permet d’aligner les hauteurs et d’accorder les matières."],
    ],
  },
  {
    slug: "bibliotheques-et-rangements",
    name: "Bibliothèques et rangements sur mesure",
    seoTitle: "Bibliothèques et placards sur mesure à Paris",
    seoDescription: "Bibliothèques, placards et rangements toute hauteur sur mesure : exemples réels, conseils de conception et fabrication en atelier, Paris et Île-de-France.",
    title: "Bibliothèques, placards et rangements sur mesure",
    short: "Bibliothèques, placards toute hauteur, niches éclairées et rangements d’entrée intégrés aux murs.",
    answer:
      "Atelier ZADAR conçoit et fabrique des bibliothèques, placards et rangements intégrés sur mesure : façades toute hauteur, niches éclairées, étagères courbes, bancs d’entrée. Ils sont réalisés à l’atelier d’Aulnay-sous-Bois, puis ajustés aux murs, aux angles ou aux pentes de toit, à Paris et en Île-de-France.",
    photos: ["bureau-et-bibliotheque-lumineuse/etageres-courbes-detail", "chambres-et-tetes-de-lit-sur-mesure/chambre-terracotta-rangements"],
    sections: [
      {
        title: "Des rangements qui se fondent dans l’architecture",
        list: [
          "Placards toute hauteur aux façades alignées sur les murs",
          "Bibliothèques d’angle ou aux étagères courbes",
          "Niches éclairées près du lit, du salon ou de l’entrée",
          "Blocs d’entrée avec banc et rangements dissimulés",
          "Enfilades basses sous rampant",
        ],
      },
      {
        title: "Les points à décider avant de dessiner",
        text: [
          "La profondeur dépend de ce que l’on range. À titre de repère, environ 30 cm suffisent pour la plupart des livres et environ 60 cm sont nécessaires pour des vêtements suspendus sur cintres. La largeur des tablettes compte autant : une étagère longue et chargée fléchit, sauf si elle est épaissie, renforcée ou divisée par un montant.",
          "Le sens d’ouverture se choisit selon le passage disponible. Une porte battante donne accès à tout le contenu ; une porte coulissante libère la circulation, mais n’ouvre qu’une partie à la fois. Plinthes, prises, radiateurs et corniches doivent être repérés avant la fabrication.",
        ],
      },
      {
        title: "Un exemple : la bibliothèque lumineuse",
        text: [
          "Dans la réalisation « Bureau & bibliothèque lumineuse », les étagères en bois suivent la courbe de deux parois galbées. Elles se détachent sur un fond effet pierre sombre, éclairé en périphérie, et des rangements galbés complètent l’ensemble.",
        ],
      },
    ],
    projects: ["bureau-et-bibliotheque-lumineuse", "chambres-et-tetes-de-lit-sur-mesure", "entree-pierre-et-bois"],
    related: ["mobilier-sur-mesure", "agencement-interieur", "menuiserie-sur-mesure"],
    faq: [
      ["Quelle profondeur prévoir pour un placard ou une bibliothèque ?", "Comptez environ 30 cm pour des livres courants et environ 60 cm pour des vêtements sur cintres. Ces repères se précisent selon les objets à ranger et le système d’ouverture."],
      ["Peut-on installer un rangement sous une pente de toit ?", "Oui. Le meuble est alors dessiné d’après la pente relevée sur place. Notre réalisation « Un intérieur sous les toits » montre une enfilade aux angles arrondis posée sous rampant."],
      ["Comment intégrer un rangement sans alourdir la pièce ?", "Des façades toute hauteur, alignées et de la même matière que le mur, se remarquent peu. Une niche ouverte et éclairée suffit souvent à rythmer l’ensemble."],
    ],
  },
  {
    slug: "agencement-interieur",
    name: "Agencement intérieur",
    seoTitle: "Agencement intérieur sur mesure à Paris et en IDF",
    seoDescription: "Salons, chambres, entrées et espaces de travail agencés sur mesure. Conception, fabrication en atelier et pose par Atelier ZADAR, Paris et Île-de-France.",
    title: "Agencement intérieur sur mesure",
    short: "Salons, chambres, entrées et bureaux pensés comme un ensemble : volumes, rangements, matières et lumière.",
    answer:
      "Atelier ZADAR agence des intérieurs sur mesure : salons, chambres, entrées et espaces de travail. L’atelier travaille l’ensemble de la pièce, rangements, mobilier, habillages et lumière intégrée, puis fabrique les éléments en bois à Aulnay-sous-Bois et les installe à Paris et en Île-de-France.",
    photos: ["salon-et-bar-bois-et-pierre/salon-mur-multimedia", "entree-pierre-et-bois/entree-banc-et-rangements"],
    sections: [
      {
        title: "Pièce par pièce",
        list: [
          "Salon : mur multimédia, bar, banc bas et niches éclairées",
          "Chambre : tête de lit, chevets intégrés, placards et coiffeuse",
          "Entrée : banc, rangements, console et miroir",
          "Bureau : plan de travail, bibliothèque et vitrine",
          "Salle d’eau : meuble de vasque et colonne de rangement",
        ],
      },
      {
        title: "Pourquoi raisonner sur l’ensemble",
        text: [
          "Un agencement réussi tient à des alignements : le haut d’une porte avec celui d’un placard, une ligne de lumière avec une corniche, un plateau avec un appui de fenêtre. Traiter chaque meuble séparément fait perdre ces repères.",
          "Dans « Salon & bar, bois et pierre », deux espaces de réception se répondent de part et d’autre de grandes portes coulissantes. Le même bois, les mêmes niches éclairées et les mêmes arrondis relient le bar au mur multimédia.",
        ],
      },
    ],
    projects: ["salon-et-bar-bois-et-pierre", "chambres-et-tetes-de-lit-sur-mesure", "entree-pierre-et-bois"],
    related: ["renovation-interieure", "meuble-tv-et-bar-sur-mesure", "tete-de-lit-et-chambre-sur-mesure", "agencement-professionnel"],
    faq: [
      ["Peut-on agencer une seule pièce ?", "Oui. Une entrée, une chambre ou un bureau peuvent faire l’objet d’un projet à part entière. Plusieurs de nos réalisations concernent une seule pièce."],
      ["Quand prévoir l’éclairage intégré ?", "Avant la fabrication, et avant la fermeture des cloisons si des câbles doivent y passer."],
    ],
  },
  {
    slug: "agencement-professionnel",
    name: "Agencement professionnel",
    seoTitle: "Agencement professionnel : comptoirs et bureaux, Paris",
    seoDescription: "Comptoirs, claustras, cloisons courbes et bureaux sur mesure pour espaces professionnels, fabriqués dans notre atelier d’Aulnay-sous-Bois, Paris et IDF.",
    title: "Agencement d’espaces professionnels",
    short: "Comptoirs, claustras, cloisons courbes et bureaux pour les espaces de travail et les aménagements professionnels.",
    answer:
      "Atelier ZADAR fabrique des agencements en bois pour les espaces professionnels : comptoirs, claustras, cloisons courbes, meubles modulaires et bureaux. Les éléments sont préparés et assemblés dans l’atelier d’Aulnay-sous-Bois, ce qui limite les opérations à mener sur place, puis installés à Paris et en Île-de-France.",
    photos: ["atelier/comptoirs-a-motifs", "atelier/cloisons-courbes"],
    sections: [
      {
        title: "Des ouvrages photographiés à l’atelier et en réalisation",
        list: [
          "Grands comptoirs, d’angle ou à lames disposées en motifs",
          "Claustras et cloisons courbes à lames",
          "Meubles et caissons modulaires",
          "Bureau, bibliothèque et vitrine d’un espace de travail",
          "Arches et structures décoratives en bois",
        ],
      },
      {
        title: "Restaurants et boutiques",
        text: [
          "L’atelier réalise aussi des aménagements de restaurants et des décors en bois pour des boutiques. Comptoir, habillages et cloisons se dessinent alors d’après le parcours des clients, le poste de travail et l’entretien quotidien des surfaces.",
        ],
      },
      {
        title: "Préparer un projet professionnel",
        text: [
          "Trois informations font gagner du temps : les plans cotés, les conditions d’accès au lieu et les dates pendant lesquelles les travaux sont possibles. Dans un local recevant du public, les exigences d’accessibilité et de sécurité incendie peuvent aussi orienter les dimensions et le choix des matériaux : elles sont à signaler dès la demande.",
        ],
      },
      {
        title: "Du collage au ponçage",
        text: [
          "Les photographies de fabrication publiées sur ce site montrent des comptoirs à lames disposées en motifs géométriques, des structures cintrées et des cloisons courbes, du collage au ponçage.",
        ],
      },
    ],
    projects: ["bureau-et-bibliotheque-lumineuse", "salon-et-bar-bois-et-pierre"],
    related: ["agencement-interieur", "menuiserie-sur-mesure", "renovation-interieure"],
    faq: [
      ["Quelles informations transmettre pour un projet professionnel ?", "La localisation, la nature des travaux, les dimensions disponibles et les contraintes du lieu. Si des plans existent déjà, signalez-le dans votre demande."],
      ["Quels ouvrages professionnels peut-on voir en images ?", "La page consacrée à l’atelier présente des comptoirs, des claustras, des cloisons courbes et des meubles modulaires photographiés pendant leur fabrication."],
    ],
  },
  {
    slug: "renovation-interieure",
    name: "Rénovation intérieure",
    seoTitle: "Rénovation intérieure à Paris et en Île-de-France",
    seoDescription: "Entreprise générale de rénovation intérieure avec atelier de menuiserie intégré : coordination des travaux, fabrication sur mesure et finitions, Paris et IDF.",
    title: "Rénovation intérieure, atelier bois intégré",
    short: "Coordination des travaux et fabrication des éléments sur mesure par une même entreprise.",
    answer:
      "Atelier ZADAR est une entreprise générale de rénovation intérieure qui possède son propre atelier de menuiserie. Elle étudie le lieu, coordonne les interventions et fabrique les rangements, le mobilier et les habillages du projet. Elle intervient pour des logements et des espaces professionnels à Paris et en Île-de-France.",
    photos: ["interieur-sous-les-toits/enfilade-achevee", "interieur-sous-les-toits/entree-banc-et-rangements"],
    sections: [
      {
        title: "Les étapes d’une rénovation",
        ordered: true,
        list: [
          "Étude des besoins : le lieu, les usages et les objectifs",
          "Préparation : choix, interventions et éléments à fabriquer",
          "Coordination des travaux dans un ordre cohérent",
          "Fabrication sur mesure à l’atelier",
          "Installation et ajustement des ouvrages",
          "Finitions : raccords, alignements et présentation finale",
        ],
      },
      {
        title: "Les métiers couverts par la société",
        text: [
          "L’activité déclarée par la société ZADAR au registre du commerce couvre la menuiserie, le revêtement, la rénovation, le bardage, la plomberie, l’électricité et la peinture. Les interventions nécessaires à votre projet se précisent lors de l’étude.",
        ],
      },
      {
        title: "L’intérêt d’un atelier intégré",
        text: [
          "Dans une rénovation, les menuiseries arrivent souvent en dernier, alors qu’elles dépendent de tout le reste : épaisseur des revêtements, position des prises, niveau des sols. Quand la même entreprise coordonne le chantier et fabrique les ouvrages, ces informations circulent directement entre le chantier et l’atelier.",
          "Notre réalisation « Un intérieur sous les toits » montre ce passage : la même enfilade y est photographiée pendant la pose, puis achevée, et une vidéo présente la visite du chantier.",
        ],
      },
      {
        title: "Avant de demander un devis",
        text: [
          "Précisez la localisation, la surface approximative, l’état du lieu et les pièces concernées. Dites aussi si le logement sera occupé pendant les travaux. En copropriété, certains travaux demandent un accord préalable : consultez votre règlement et votre syndic avant de fixer un calendrier.",
        ],
      },
    ],
    projects: ["interieur-sous-les-toits", "entree-pierre-et-bois", "salon-et-bar-bois-et-pierre"],
    related: ["agencement-interieur", "menuiserie-sur-mesure", "agencement-professionnel"],
    faq: [
      ["Que veut dire « entreprise générale » ?", "L’entreprise générale est l’interlocuteur principal du projet : elle organise et coordonne les différentes interventions, au lieu de laisser le client gérer chaque métier séparément."],
      ["Peut-on rénover un appartement par étapes ?", "C’est possible, à condition de définir l’ensemble dès le départ. On évite ainsi de rouvrir un mur ou de refaire un sol lors de l’étape suivante."],
      ["Intervenez-vous dans les logements anciens ?", "Décrivez-nous le lieu et son état : chaque demande est étudiée. Les murs irréguliers, les pentes et les angles sont justement des situations où une fabrication sur mesure est utile."],
    ],
  },
];

export const servicePath = (slug) => `/services/${slug}`;
/** @param {string} slug */
export const getService = (slug) => services.find((service) => service.slug === slug);

/** Questions générales, différentes de celles des pages de services. */
/** @type {[string, string][]} */
export const generalFaq = [
  ["Où se trouve Atelier ZADAR ?", "L’atelier est situé 24 rue Germain Planque, 93600 Aulnay-sous-Bois, en Seine-Saint-Denis (Île-de-France)."],
  ["Quelle société exploite Atelier ZADAR ?", "Atelier ZADAR est exploité par ZADAR, société par actions simplifiée immatriculée au RCS de Bobigny sous le numéro 824 462 782. Son siège est à Bagnolet et son atelier à Aulnay-sous-Bois."],
  ["Dans quelle zone intervenez-vous ?", "À Paris et en Île-de-France. Indiquez la localisation du projet dans votre demande : elle fait partie des éléments étudiés."],
  ["Fabriquez-vous vous-mêmes les meubles et les menuiseries ?", "Oui. Atelier ZADAR possède son propre atelier de menuiserie. Les photographies du site y montrent la découpe, l’assemblage, le ponçage, les essais de teinte et la finition."],
  ["Travaillez-vous pour les particuliers et pour les professionnels ?", "Oui. L’atelier étudie des projets résidentiels et professionnels."],
  ["Combien coûte un meuble ou un agencement sur mesure ?", "Il n’existe pas de tarif unique. Le prix dépend surtout des dimensions, des matériaux, des formes courbes, de l’éclairage, de la finition et des conditions de pose. C’est pourquoi chaque projet fait l’objet d’une étude. Un budget indicatif, facultatif dans le formulaire, aide à orienter les choix."],
  ["Combien de temps faut-il prévoir ?", "Le délai dépend du projet : conception, choix des matières, fabrication, finition puis pose se suivent. Donnez votre date souhaitée dès la première demande afin que sa faisabilité soit étudiée."],
  ["Comment demander un devis ?", "Par le formulaire de la page Contact, par téléphone au +33 6 11 89 67 62 ou par e-mail à contact@atelierzadar.fr. Précisez la localisation, la nature des travaux et une courte description. Le formulaire vous donne une référence de demande."],
  ["Peut-on voir des réalisations ?", "Oui. La page Réalisations présente six projets en photographies. La galerie y ajoute les images de fabrication et quatre films courts."],
  ["Les images du site montrent-elles de vrais projets ?", "Oui. Les photographies et la vidéo de chantier proviennent de l’atelier et de ses réalisations. Les quatre films sont montés à partir de ces images, avec une voix off de synthèse, de la musique et des sons ajoutés."],
];
