import snapshot from "./github-metadata.json";
import { projects } from "./projects";
import { characters } from "./characters";
import { skillEvidence } from "./skills";
export const catalog = projects.flatMap(project => {
 const repo = snapshot.repositories.find(item => item.html_url === project.repositoryUrl);
 const character = characters.find(item => item.id === project.characterId);
 if (!repo || !character) return [];
 return [{id:project.id,title:project.title,url:repo.html_url,description:repo.description,language:repo.language,character:character.name,environment:character.environment}];
});
export const archive = snapshot.repositories.filter(repo => !repo.fork && repo.description && !catalog.some(project => project.url===repo.html_url));
export const arsenal = skillEvidence.map(skill => ({title:skill.title,technology:skill.technologies.join(" · "),url:skill.repositoryUrl,evidence:skill.projectTitle}));
