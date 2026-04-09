import anthropic
from dotenv import load_dotenv

load_dotenv()

client = anthropic.Anthropic()


def main():
    response = client.messages.create(
        model="claude-opus-4-6",
        max_tokens=16000,
        thinking={"type": "adaptive"},
        messages=[
            {"role": "user", "content": "Hello! What can you help me with today?"}
        ],
    )

    for block in response.content:
        if block.type == "text":
            print(block.text)


if __name__ == "__main__":
    main()
