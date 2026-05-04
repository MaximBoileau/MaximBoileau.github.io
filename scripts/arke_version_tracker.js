/**
 * arke_version_tracker.js
 * Script de suivi de version — Crédit Mutuel Arkéa
 *
 * Interroge les APIs Jira (REST) et GitLab (GraphQL) pour générer
 * un fichier JSON consolidé de suivi des versions et composants.
 *
 * Auteur : Maxim Boileau — Stage technicien développeur (Nov. 2024 – Jan. 2025)
 */

const axios = require('axios');
const { HttpsProxyAgent } = require('https-proxy-agent');
const fs   = require('fs');
const path = require('path');

// ── Configuration proxy bancaire ──────────────────────────────────────────────
// En environnement Arkéa, toutes les connexions sortantes passent par un proxy
const proxyAgent = new HttpsProxyAgent(process.env.PROXY_URL);

// ── Variables d'environnement (jamais en dur pour raisons de sécurité) ────────
const JIRA_URL     = process.env.JIRA_URL;
const JIRA_TOKEN   = process.env.JIRA_TOKEN;
const GITLAB_URL   = process.env.GITLAB_URL;
const GITLAB_TOKEN = process.env.GITLAB_TOKEN;
const PROJECT_KEY  = process.env.JIRA_PROJECT;   // ex : "EFS", "ARKEA-SI"

// ── JIRA — API REST ───────────────────────────────────────────────────────────
// Récupère les FixVersions et les components du projet Jira
async function getJiraData() {
  const config = {
    httpsAgent: proxyAgent,
    headers: {
      'Authorization': `Bearer ${JIRA_TOKEN}`,
      'Content-Type':  'application/json'
    }
  };

  // Appels en parallèle pour gagner du temps
  const [versionsRes, componentsRes] = await Promise.all([
    axios.get(`${JIRA_URL}/rest/api/2/project/${PROJECT_KEY}/versions`,   config),
    axios.get(`${JIRA_URL}/rest/api/2/project/${PROJECT_KEY}/components`, config)
  ]);

  const fixVersions = versionsRes.data.map(v => ({
    name:        v.name,
    released:    v.released,
    releaseDate: v.releaseDate || null,
    description: v.description || ''
  }));

  const components = componentsRes.data.map(c => ({
    name:        c.name,
    description: c.description || ''
  }));

  return { fixVersions, components };
}

// ── GITLAB — API GraphQL ──────────────────────────────────────────────────────
// Récupère les projets membres et leurs releases (flavors de déploiement)
async function getGitLabData() {
  const query = `
    query {
      projects(membership: true, first: 50) {
        nodes {
          name
          description
          httpUrlToRepo
          releases(first: 10) {
            nodes {
              name
              tagName
              releasedAt
              description
            }
          }
        }
      }
    }
  `;

  const res = await axios.post(
    `${GITLAB_URL}/api/graphql`,
    { query },
    {
      httpsAgent: proxyAgent,
      headers: {
        'Authorization': `Bearer ${GITLAB_TOKEN}`,
        'Content-Type':  'application/json'
      }
    }
  );

  return res.data.data.projects.nodes.map(project => ({
    name:        project.name,
    description: project.description || '',
    url:         project.httpUrlToRepo,
    flavors:     project.releases.nodes.map(r => ({
      flavor:      r.name,
      tag:         r.tagName,
      releasedAt:  r.releasedAt,
      description: r.description || ''
    }))
  }));
}

// ── Génération du fichier JSON de suivi ───────────────────────────────────────
async function run() {
  console.log('[1/3] Connexion à Jira via proxy...');
  const jiraData = await getJiraData();
  console.log(`      → ${jiraData.fixVersions.length} FixVersions, ${jiraData.components.length} components`);

  console.log('[2/3] Connexion à GitLab via proxy...');
  const gitlabData = await getGitLabData();
  console.log(`      → ${gitlabData.length} projets récupérés`);

  const output = {
    generatedAt:    new Date().toISOString(),
    project:        PROJECT_KEY,
    fixVersions:    jiraData.fixVersions,
    components:     jiraData.components,
    gitlabProjects: gitlabData
  };

  console.log('[3/3] Génération du fichier JSON...');
  const filename = `suivi_version_${PROJECT_KEY}_${Date.now()}.json`;
  const filepath = path.join(__dirname, '..', 'output', filename);

  fs.mkdirSync(path.dirname(filepath), { recursive: true });
  fs.writeFileSync(filepath, JSON.stringify(output, null, 2), 'utf-8');
  console.log(`      → Fichier généré : ${filename}`);
}

run().catch(err => {
  console.error('[ERREUR]', err.message);
  process.exit(1);
});
