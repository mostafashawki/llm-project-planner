import { ChatSidebar } from "../components/chat-sidebar";
import { useEffect, useState } from "react";
import { ChatInputBox } from "../components/chat-input-box";
import { MessageComponent } from "../components/message";
import { AssistantLoadingIndicator } from "../components/message";
import {
    useChats,
    useChat,
    useCreateChat,
    useSendMessage,
    type Message,
} from "../data/queries/chat";
import { ModelSelector, type ModelConfig } from "../components/model-selector";
import { DEFAULT_PROVIDER, getDefaultModel } from "../config/llm-models";
import { useToast } from "../components/ui/toast";
import { isApiError, getErrorMessage, type ApiErrorCode } from "../lib/api-error";

const STORAGE_KEY = "selected-chat-id";

/**
 * Map error codes to user-friendly titles
 */
function getErrorTitle(code: ApiErrorCode): string {
    const titles: Record<ApiErrorCode, string> = {
        RATE_LIMIT_EXCEEDED: "Rate Limit Exceeded",
        QUOTA_EXCEEDED: "API Quota Exceeded",
        AUTHENTICATION_ERROR: "Authentication Error",
        INVALID_API_KEY: "Invalid API Key",
        MODEL_NOT_FOUND: "Model Not Found",
        CONTENT_FILTERED: "Content Blocked",
        CONTEXT_LENGTH_EXCEEDED: "Message Too Long",
        SERVICE_UNAVAILABLE: "Service Unavailable",
        NETWORK_ERROR: "Connection Error",
        NOT_FOUND: "Not Found",
        BAD_REQUEST: "Invalid Request",
        INTERNAL_ERROR: "Server Error",
        UNKNOWN_ERROR: "Error",
    };
    return titles[code] || "Error";
}

export function HomePage() {
    const [chatId, setChatId] = useState<string | null>(() => {
        // Restore last selected chat from localStorage
        return localStorage.getItem(STORAGE_KEY);
    });
    const [modelConfig, setModelConfig] = useState<ModelConfig>({
        provider: DEFAULT_PROVIDER,
        model: getDefaultModel(DEFAULT_PROVIDER),
    });

    const { addToast } = useToast();
    const { data: chats, isLoading: isLoadingChats } = useChats();
    const { data: currentChat } = useChat(chatId);
    const createChat = useCreateChat();
    const sendMessage = useSendMessage();

    // Persist selected chat to localStorage
    useEffect(() => {
        if (chatId) {
            localStorage.setItem(STORAGE_KEY, chatId);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [chatId]);

    // If no chat is selected and chats are loaded, select the most recent one
    useEffect(() => {
        if (!chatId && chats && chats.length > 0) {
            setChatId(chats[0].id);
        }
    }, [chatId, chats]);

    const handleCreateChat = async () => {
        try {
            const result = await createChat.mutateAsync({
                provider: modelConfig.provider,
                model: modelConfig.model,
            });
            setChatId(result.id);
        } catch (error) {
            addToast({
                type: "error",
                title: "Failed to Create Chat",
                message: getErrorMessage(error),
            });
        }
    };

    const handleSendMessage = async (message: string) => {
        if (!chatId) return;

        try {
            await sendMessage.mutateAsync({
                chatId,
                message,
                provider: modelConfig.provider,
                model: modelConfig.model,
            });
        } catch (error) {
            // Show user-friendly error toast
            if (isApiError(error)) {
                const errorTitle = getErrorTitle(error.code);
                addToast({
                    type: error.isRetryable() ? "warning" : "error",
                    title: errorTitle,
                    message: error.userMessage,
                    retryAction: error.isRetryable() ? () => handleSendMessage(message) : undefined,
                });
            } else {
                addToast({
                    type: "error",
                    title: "Error",
                    message: getErrorMessage(error),
                });
            }
        }
    };

    const handleSelectChat = (id: string) => {
        setChatId(id);
        // Update model config from selected chat
        const selectedChat = chats?.find((c) => c.id === id);
        if (selectedChat?.provider && selectedChat?.model) {
            setModelConfig({
                provider: selectedChat.provider as any,
                model: selectedChat.model,
            });
        }
    };

    return (
        <div className={"flex flex-col items-center"}>
            <ChatSidebar
                chats={
                    chats?.map((c) => ({ id: c.id, name: c.name })) || []
                }
                selectedChatId={chatId}
                onSelectChat={handleSelectChat}
                onCreateChat={handleCreateChat}
            />
            <div className={"flex flex-col pt-8 max-w-4xl ms-64 w-full"}>
                {chatId && currentChat ? (
                    <ChatWindow
                        chat={currentChat}
                        messages={currentChat.messages}
                        onSend={handleSendMessage}
                        isLoading={sendMessage.isPending}
                        modelConfig={modelConfig}
                        onModelConfigChange={setModelConfig}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                        <p className="text-muted-foreground">
                            {isLoadingChats
                                ? "Loading chats..."
                                : "Select a chat or create a new one to get started"}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

function ChatWindow({
    chat,
    messages,
    onSend,
    isLoading,
    modelConfig,
    onModelConfigChange,
}: {
    chat: { id: string; name: string };
    messages: Message[];
    onSend: (message: string) => void;
    isLoading: boolean;
    modelConfig: ModelConfig;
    onModelConfigChange: (config: ModelConfig) => void;
}) {
    return (
        <div className={"flex flex-col gap-4"}>
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{chat.name}</h2>
                <ModelSelector
                    value={modelConfig}
                    onChange={onModelConfigChange}
                    disabled={isLoading}
                />
            </div>
            {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-muted-foreground">
                        Start a conversation by typing a message below
                    </p>
                </div>
            )}
            {messages.map((message) => (
                <MessageComponent key={message.id} message={message} />
            ))}
            {isLoading && <AssistantLoadingIndicator />}
            <ChatInputBox onSend={onSend} disabled={isLoading} />
        </div>
    );
}