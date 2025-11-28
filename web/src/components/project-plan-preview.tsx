import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "./ui/collapsible";
import { ProjectPlan, Workstream } from "../schemas/projectPlan";

interface ProjectPlanPreviewProps {
    plan: ProjectPlan;
}

export function ProjectPlanPreview({ plan }: ProjectPlanPreviewProps) {
    return (
        <div className="border border-accent rounded-lg overflow-hidden bg-card">
            <div className="bg-accent px-4 py-3 border-b border-accent">
                <h3 className="font-semibold text-sm">Project Workstreams</h3>
            </div>
            <div className="divide-y divide-accent">
                {plan.workstreams.map((workstream, index) => (
                    <WorkstreamItem
                        key={index}
                        workstream={workstream}
                        label={workstream.id || String.fromCharCode(65 + index)}
                    />
                ))}
            </div>
        </div>
    );
}

interface WorkstreamItemProps {
    workstream: Workstream;
    label: string;
}

function WorkstreamItem({ workstream, label }: WorkstreamItemProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
            <CollapsibleTrigger className="w-full">
                <div className="flex items-start gap-3 px-4 py-3 hover:bg-accent/50 transition-colors">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-accent shrink-0 mt-0.5">
                        <span className="text-sm font-semibold">{label}</span>
                    </div>
                    <div className="flex-1 text-left">
                        <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm">{workstream.title}</h4>
                            {isOpen ? (
                                <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            ) : (
                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            )}
                        </div>
                        {workstream.description && (
                            <p className="text-xs text-muted-foreground mt-1">
                                {workstream.description}
                            </p>
                        )}
                    </div>
                </div>
            </CollapsibleTrigger>
            <CollapsibleContent>
                <div className="px-4 pb-3">
                    <div className="ml-11 space-y-3">
                        <h5 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                            Deliverables
                        </h5>
                        {workstream.deliverables.map((deliverable, index) => (
                            <div
                                key={index}
                                className="border-l-2 border-accent pl-4 py-2 space-y-1"
                            >
                                <div className="flex items-start gap-2">
                                    <div className="flex items-center justify-center w-5 h-5 rounded bg-accent shrink-0 mt-0.5">
                                        <span className="text-xs font-medium">
                                            {index + 1}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <h6 className="font-medium text-sm">
                                            {deliverable.title}
                                        </h6>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {deliverable.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </CollapsibleContent>
        </Collapsible>
    );
}
