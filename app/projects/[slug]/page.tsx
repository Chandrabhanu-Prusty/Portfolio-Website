import Link from "next/link";
import {notFound} from "next/navigation";
import {catalog} from "@/data/catalog";
export function generateStaticParams(){return catalog.map(p=>({slug:p.id}))}
export default async function Notes({params}:PageProps<"/projects/[slug]">){
 const {slug}=await params; const p=catalog.find(item=>item.id===slug);
 if(!p)notFound();
 return <main className="reading wrap"><Link href="/#projects">Back to projects</Link><h1>{p.title}</h1><h2>Repository notes</h2><p>{p.description}</p><p>Primary language · {p.language}</p><a href={p.url}>View repository</a><div className="proof">Project screenshot forthcoming</div><Link href="/recruiter">Recruiter Mode</Link></main>;
}
