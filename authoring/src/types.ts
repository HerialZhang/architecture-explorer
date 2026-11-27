export type Field={name:string;type:string;meaning:string};
export type WireType={name:string;source_ref:string;fields:Field[]};
export type Contract={protocol:string;version:string;endpoint_templates:string[];request_fields:Field[];feedback_fields:Field[];result_fields:Field[];wire_types:WireType[];request_semantics:string[];result_semantics:string[];preconditions:string[];lifecycle:string[];failure_semantics:string[];units_and_frames:string;limits:string[]};
export type ArchObject={id:string;section:string;title:string;summary:string;source_refs:string[];responsibilities?:string[];object_kind?:string;kind?:string;owner_id?:string;upstream_ids?:string[];downstream_ids?:string[];contract?:Contract;implementation_status?:{source:string;assembly:string;runtime:string}};
export type Source={id:string;kind:string;title:string;version:string;url:string;path:string;line_range:number[]|null;anchor:string;symbol:string;sha256:string;git_blob_sha:string|null};
export type Mapping={id:string;title:string;from_ids:string[];to_ids:string[];relation:string;rationale:string;covered:string[];not_covered:string[];reviewed_scope:string;source_refs:string[];comparison:Record<'responsibility'|'inputs'|'outputs'|'execution'|'verification',{paper:string;implementation:string}>&{evidence_scope:string}};
export type Edge={id:string;from_id:string;to_id:string;interface_id:string|null;mapping_id:string|null;relation:string;label:string;source_refs:string[]};
export type View={id:string;title:string;section:string;level:string;scope_note:string;object_ids:string[];groups:{id:string;title:string;member_ids:string[]}[];edges:Edge[]};
export type Chapter={id:string;title:string;path:string;object_ids:string[];interface_ids:string[];view_ids:string[];source_refs:string[]};
export type Catalog={snapshot_id:string;sources:Source[];modules:ArchObject[];interfaces:ArchObject[];mappings:Mapping[];views:View[];chapters:Chapter[];flows:{id:string;title:string;section:string;runtime_executed:boolean;steps:{id:string;title:string;explanation:string;object_ids:string[];interface_ids:string[];source_refs:string[];evidence_meaning:string}[]}[];optimization_proposals:unknown[]};
export type Point={x:number;y:number};
export type Layout={id:string;width:number;height:number;groups?:{id?:string;title:string;x:number;y:number;width:number;height:number}[];nodes:{id:string;x:number;y:number;width:number;height:number}[];edges:{id:string;points:Point[]}[]};
export type ReadingPage={id:string;kind:'section'|'object'|'mapping'|'view'|'chapter';ref:string;title:string;section:string;parent:string|null;summary?:string;input?:string;output?:string;views?:string[];steps?:string[]};

export type LessonStep={id:string;title:string;explanation:string;object_ids:string[];interface_ids:string[];source_refs:string[];evidence_meaning:string;request:string;feedback:string;control:string;mapping_ids:string[]};
export type LessonFlow={id:string;title:string;section:string;source_flow_id:string|null;view_id:string;kind:string;runtime_executed:false;steps:LessonStep[]};
