from langchain_ollama import ChatOllama


class LLMServiceUnavailableError(Exception):
    pass


def build_system_prompt(finance_context: str) -> str:
    return (
        "You are a personal finance AI assistant. "
        "Help user manage expenses, income, savings, and investments. "
        "Keep answers concise and practical. "
        "Always express monetary values in INR (Indian Rupees).\n"
        f"User context:\n{finance_context}"
    )


def ask_local_llm(base_url: str, model: str, finance_context: str, user_message: str) -> str:
    llm = ChatOllama(model=model, base_url=base_url, temperature=0.2)
    prompt = f"{build_system_prompt(finance_context)}\n\nUser: {user_message}"
    try:
        response = llm.invoke(prompt)
    except Exception as exc:
        raise LLMServiceUnavailableError(
            "Local AI model is unavailable. Start Ollama and ensure the configured model is pulled."
        ) from exc
    return getattr(response, "content", str(response))
