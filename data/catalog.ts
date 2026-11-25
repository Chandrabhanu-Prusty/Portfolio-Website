import snapshot from "./github-metadata.json";
import { projects } from "./projects";
import { characters } from "./characters";
import { skills } from "./skills";
export const catalog = projects.flatMap(project => {
 const repo = snapshot.repositories.find(item => item.html_url === project.repositoryUrl);
 const character = characters.find(item => item.id === project.characterId);
 if (!repo || !character) return [];
 return [{id:project.id,title:project.title,url:repo.html_url,description:repo.description,language:repo.language,character:character.name,environment:character.environment}];
});
export const archive = snapshot.repositories.filter(repo => !repo.fork && repo.description && !catalog.some(project => project.url===repo.html_url));
const examples:Record<string,[string,string]> = {
 "Frontend Development":["jarvis","TypeScript"],"Backend Development":["electrolyte","Node.js"],"Artificial Intelligence and Machine Learning":["trustdocs","RAG"],"Databases":["seva-sahyog","Supabase"],"Cloud and Developer Tools":["devops-python-ci-pipeline","GitHub Actions"],"Mobile Development":["bachat-karo","Dart"],"Data Engineering":["sportspulse","PostgreSQL"]
};
export const arsenal = skills.map(skill=>{
 const [id,technology]=examples[skill.title] ?? ["",""];
 const project=catalog.find(p=>p.id===id), repo=archive.find(p=>p.name===id);
 return {title:skill.title,technology,url:project?.url ?? repo?.html_url,evidence:project?.title ?? repo?.name};
});
