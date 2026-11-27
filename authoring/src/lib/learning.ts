type MappingGroup={from_ids:string[];to_ids:string[];relation:string};
export function selectMapping(mapping:MappingGroup,member?:string){
 const highlightedIds=[...new Set([...mapping.from_ids,...mapping.to_ids])];
 if(member&&!highlightedIds.includes(member))throw new Error('MEMBER_NOT_IN_MAPPING');
 return {paperIds:[...mapping.from_ids],implementationIds:[...mapping.to_ids],highlightedIds,member:member??null,relation:mapping.relation};
}
export function selectStep<T extends {id:string;steps:{id:string}[]}>(flows:T[],flowId:string,stepId?:string){
 const flow=flows.find(f=>f.id===flowId);if(!flow)throw new Error('FLOW_NOT_FOUND');
 const id=stepId??flow.steps[0].id,index=flow.steps.findIndex(s=>s.id===id);
 if(index<0)throw new Error('STEP_NOT_IN_FLOW');
 return {flow,step:flow.steps[index] as T['steps'][number],index,previous:index?flow.steps[index-1].id:null,next:index+1<flow.steps.length?flow.steps[index+1].id:null};
}
