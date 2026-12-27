export type Player = {id:string; username:string; first_name:string; language:string; xp:number; reputation:number; coins:number; rank?:string}
export type Evidence = {id:string; location:string; title:Record<string,string>; description:Record<string,string>}
export type CaseData = {
 id:string; title:Record<string,string>; subtitle:Record<string,string>; difficulty:string; duration:string;
 intro:Record<string,string>; locations:{id:string;name:Record<string,string>;description:Record<string,string>}[];
 suspects:{id:string;name:string;role:Record<string,string>;description:Record<string,string>}[];
 evidence:Evidence[]; interviews:{id:string;suspect_id:string;name:string;text:Record<string,string>}[];
 answer_options:{culprits:{id:string;label:string}[];motives:{id:string;label:Record<string,string>}[]}
}
