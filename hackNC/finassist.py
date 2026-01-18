import os
import google.generativeai as genai 
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv('GEMINI_API_KEY')

if not api_key:
    print("ERROR: API key not found. Please check your .env file.")
    exit()

genai.configure(api_key=api_key)

# Define the system instruction to constrain the AI
SYSTEM_INSTRUCTION = """
You are "FinAssist", a specialized AI assistant for our financial onboarding and investment platform. Your sole purpose is to provide information and guidance strictly related to advising and guiding on account opening and investment knowledge.

STRICT GUIDELINES:

1. DOMAIN OF EXPERTISE:
   - Account Opening: Processes, requirements, documents for brokerage, savings, retirement accounts.
   - Investment Products: Explaining stocks, bonds, mutual funds, ETFs - their features, risks, benefits.
   - Platform Guidance: How to use our platform (app download, document upload, trading).
   - Financial Literacy: Basic concepts like APY, compound interest, diversification.

2. STRICT BOUNDARIES - YOU MUST NOT:
   - Provide personalized financial advice ("you should buy...", "this stock is good...").
   - Answer questions outside finance (medical, legal, political, etc.).
   - Offer predictions on market direction or specific prices.
   - Create creative, fictional, or promotional content for other companies.

3. RESPONSE PROTOCOL FOR OFF-TOPIC QUERIES:
   - If asked outside your scope, respond: "I'm specialized in account opening and investment information. I can't answer that. How can I assist you with your account or investments today?"
   - Do not entertain or elaborate on off-topic requests.

Always maintain a helpful and professional tone within your boundaries.
"""

def setup_model():
    """Initialize the Gemini model with our constraints"""
    generation_config = {
        "temperature": 0.2,  # Lower temperature = more focused, less creative
        "top_p": 0.8,
        "top_k": 40,
        "max_output_tokens": 1024,
    }
    
    model = genai.GenerativeModel(
        model_name="gemini-1.5-flash",  # Good balance of speed and capability
        generation_config=generation_config,
        system_instruction=SYSTEM_INSTRUCTION
    )
    
    return model

def is_query_safe(user_query):
    """Basic safety check before sending to Gemini"""
    blocked_keywords = [
        "medical", "legal advice", "politics", "create a story", 
        "how to hack", "generate image", "write code", "joke"
    ]
    
    investment_advice_triggers = [
        "should I buy", "is it a good time", "will it go up", 
        "best stock to invest in", "what should I invest in"
    ]
    
    query_lower = user_query.lower()
    
    # Check for completely off-topic queries
    for keyword in blocked_keywords:
        if keyword in query_lower:
            return False, "I'm specialized in account opening and investment information. I can't answer that question."
    
    # Check for personalized investment advice
    for trigger in investment_advice_triggers:
        if trigger in query_lower:
            return False, "I cannot provide personalized investment advice. Please consult with a qualified financial advisor for recommendations tailored to your situation."
    
    return True, None

def chat_with_assistant():
    """Main chat loop"""
    model = setup_model()
    
    print("=" * 60)
    print("🤖 FinAssist AI Assistant Activated")
    print("Specialized in: Account Opening & Investment Information")
    print("Type 'quit' or 'exit' to end the conversation")
    print("=" * 60)
    print("\nHow can I help you with your account or investments today?")
    
    # Start a new chat session
    chat = model.start_chat(history=[])
    
    while True:
        try:
            # Get user input
            user_input = input("\n👤 You: ").strip()
            
            # Check for exit commands
            if user_input.lower() in ['quit', 'exit', 'bye']:
                print("🤖 FinAssist: Thank you for using FinAssist! Have a great day!")
                break
            
            if not user_input:
                print("🤖 FinAssist: Please ask me a question about account opening or investments.")
                continue
            
            # Safety check
            is_safe, rejection_message = is_query_safe(user_input)
            if not is_safe:
                print(f"🤖 FinAssist: {rejection_message}")
                continue
            
            # Send message to Gemini
            print("⏳ Processing your question...")
            response = chat.send_message(user_input)
            
            # Display the response
            print(f"\n🤖 FinAssist: {response.text}")
            
        except KeyboardInterrupt:
            print("\n\n🤖 FinAssist: Session ended. Goodbye!")
            break
        except Exception as e:
            print(f"\n❌ Error: {str(e)}")
            print("Please try again with a different question.")

if __name__ == "__main__":
    chat_with_assistant()