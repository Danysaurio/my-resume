export const serviceIds = ["web", "3d", "apps", "ia", "videos"] as const;
export type Service = (typeof serviceIds)[number];

export const projectServices: Record<string, Service> = {
  catedral: "3d",
  menudigitales: "apps",
  denticita: "apps",
  merkurio: "apps",
  vicoria: "web",
  ingen: "web",
  "mari-menu": "videos",
  "victoria-recepcion": "videos",
  "lupita-catalogo": "videos",
};

export const quoteTopics = [...serviceIds, ...Object.keys(projectServices)];
