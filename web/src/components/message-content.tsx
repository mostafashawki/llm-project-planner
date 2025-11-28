import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ProjectPlanSchema } from "../schemas/projectPlan";
import { ProjectPlanPreview } from "./project-plan-preview";
import { extractJsonFromMarkdown } from "../lib/json-parser";

interface MessageContentProps {
    content: string;
}

export function MessageContent({ content }: MessageContentProps) {
    // Extract JSON blocks from the message
    const { text, jsonBlocks } = extractJsonFromMarkdown(content);

    // Split text by placeholders and reconstruct with components
    const parts: (string | JSX.Element)[] = [];
    let lastIndex = 0;

    jsonBlocks.forEach((block, idx) => {
        const placeholder = `__JSON_BLOCK_${block.index}__`;
        const placeholderIndex = text.indexOf(placeholder, lastIndex);

        if (placeholderIndex !== -1) {
            // Add text before placeholder
            if (placeholderIndex > lastIndex) {
                const textBefore = text.slice(lastIndex, placeholderIndex);
                if (textBefore.trim()) {
                    parts.push(textBefore);
                }
            }

            // Try to parse as project plan
            const parseResult = ProjectPlanSchema.safeParse(block.data);
            if (parseResult.success) {
                // Valid project plan - render the preview
                parts.push(
                    <div key={`plan-${idx}`} className="my-4">
                        <ProjectPlanPreview plan={parseResult.data} />
                    </div>
                );
            } else {
                // Not a valid project plan - render as code block
                parts.push(
                    <pre
                        key={`code-${idx}`}
                        className="my-4 p-4 bg-muted rounded-lg overflow-x-auto text-xs"
                    >
                        <code>{JSON.stringify(block.data, null, 2)}</code>
                    </pre>
                );
            }

            lastIndex = placeholderIndex + placeholder.length;
        }
    });

    // Add remaining text
    if (lastIndex < text.length) {
        const remainingText = text.slice(lastIndex);
        if (remainingText.trim()) {
            parts.push(remainingText);
        }
    }

    // If no JSON blocks found, just render the text as markdown
    if (parts.length === 0) {
        return (
            <div className="prose prose-sm max-w-none dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
        );
    }

    return (
        <div>
            {parts.map((part, index) =>
                typeof part === "string" ? (
                    <div key={`text-${index}`} className="prose prose-sm max-w-none dark:prose-invert">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{part}</ReactMarkdown>
                    </div>
                ) : (
                    part
                )
            )}
        </div>
    );
}