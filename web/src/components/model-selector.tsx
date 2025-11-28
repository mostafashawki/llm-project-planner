import { useState } from "react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "./ui/select";
import { BrainCircuitIcon } from "lucide-react";
import {
    LLM_PROVIDERS,
    DEFAULT_PROVIDER,
    getDefaultModel,
    type LLMProvider
} from "../config/llm-models";

// Re-export for external use
export type { LLMProvider } from "../config/llm-models";

export interface ModelConfig {
    provider: LLMProvider;
    model: string;
}

interface ModelSelectorProps {
    value?: ModelConfig;
    onChange?: (config: ModelConfig) => void;
    disabled?: boolean;
}

export function ModelSelector({ value, onChange, disabled }: ModelSelectorProps) {
    const [selectedProvider, setSelectedProvider] = useState<LLMProvider>(
        value?.provider || DEFAULT_PROVIDER
    );
    const [selectedModel, setSelectedModel] = useState<string>(
        value?.model || getDefaultModel(DEFAULT_PROVIDER)
    );

    const handleProviderChange = (provider: LLMProvider) => {
        setSelectedProvider(provider);
        const defaultModel = getDefaultModel(provider);
        setSelectedModel(defaultModel);
        onChange?.({ provider, model: defaultModel });
    };

    const handleModelChange = (model: string) => {
        setSelectedModel(model);
        onChange?.({ provider: selectedProvider, model });
    };

    const currentProvider = LLM_PROVIDERS[selectedProvider];

    return (
        <div className="flex items-center gap-2">
            <BrainCircuitIcon className="w-4 h-4 text-muted-foreground" />
            <Select
                value={selectedProvider}
                onValueChange={handleProviderChange}
                disabled={disabled}
            >
                <SelectTrigger className="w-[140px] h-8 text-xs">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {Object.entries(LLM_PROVIDERS).map(([key, { label }]) => (
                        <SelectItem key={key} value={key} className="text-xs">
                            {label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                value={selectedModel}
                onValueChange={handleModelChange}
                disabled={disabled}
            >
                <SelectTrigger className="w-[180px] h-8 text-xs">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {currentProvider.models.map((model) => (
                        <SelectItem key={model.id} value={model.id} className="text-xs">
                            {model.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
