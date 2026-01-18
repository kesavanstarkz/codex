import requests
import base64
import json
from typing import Optional
import io
import os
from dotenv import load_dotenv
from openai import AzureOpenAI

load_dotenv()

class OCRService:
    @staticmethod
    def _call_azure_gpt4o(image_bytes: bytes) -> Optional[dict]:
        """Use Azure OpenAI GPT-5.2-Chat to extract prescription data in JSON format"""
        azure_endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
        azure_key = os.getenv("AZURE_OPENAI_KEY")
        deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT", "gpt-5.2-chat")
        api_version = os.getenv("AZURE_OPENAI_API_VERSION", "2024-12-01-preview")
        
        if not azure_endpoint or not azure_key:
            print("Azure OpenAI not configured (AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_KEY)")
            return None
        
        try:
            # Encode image to base64
            image_b64 = base64.b64encode(image_bytes).decode('utf-8')
            
            # Initialize Azure OpenAI client
            client = AzureOpenAI(
                api_version=api_version,
                azure_endpoint=azure_endpoint,
                api_key=azure_key
            )
            
            print(f"Calling Azure OpenAI GPT-5.2-Chat for prescription extraction")
            
            # Call GPT-5.2-Chat with vision to extract prescription data
            response = client.chat.completions.create(
                model=deployment,
                messages=[
                    {
                        "role": "system",
                        "content": "You are a helpful medical assistant that extracts information from prescription images. Your task is to identify and extract patient details, doctor information, and medicine information from prescription images."
                    },
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": """Please analyze this prescription image and extract the following information:

1. Patient name (if visible)
2. Doctor name (if visible, otherwise use null)
3. Prescription date (if visible, format: YYYY-MM-DD, otherwise null)
4. List of medicines with:
   - Medicine name
   - Dosage (if mentioned)
   - Frequency (e.g., "1-0-1", "after meals", etc.)
   - Duration in days (calculate total days from the prescription, e.g., if "1-0-1 x 5days" then duration_days is 5)

Please return your response as a JSON object with this structure:
{
  "patient_name": "extracted patient name or empty string",
  "doctor_name": "extracted doctor name or null",
  "date": "YYYY-MM-DD or null",
  "medicines": [
    {
      "name": "medicine name",
      "dosage": "dosage if mentioned",
      "frequency": "frequency like 1-0-1",
      "duration_days": 5
    }
  ]
}

If any information is not visible in the image, use empty string for patient_name, null for doctor_name and date, and an empty array for medicines."""
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/jpeg;base64,{image_b64}"
                                }
                            }
                        ]
                    }
                ],
                max_completion_tokens=2000,
                temperature=0.3
            )
            
            response_text = response.choices[0].message.content
            if response_text and response_text.strip():
                # Try to parse JSON from response
                try:
                    # Handle case where JSON might be wrapped in markdown code blocks
                    json_str = response_text.strip()
                    if json_str.startswith("```"):
                        json_str = json_str.split("```")[1]
                        if json_str.startswith("json"):
                            json_str = json_str[4:]
                    json_data = json.loads(json_str)
                    print("Successfully extracted prescription data as JSON using Azure GPT-5.2-Chat")
                    return json_data
                except json.JSONDecodeError as je:
                    print(f"Failed to parse JSON from response: {str(je)}")
                    print(f"Response was: {response_text}")
                    return None
            
            print("Azure GPT-5.2-Chat returned empty response")
            return None
            
        except Exception as e:
            error_str = str(e)
            # Check if it's a content filter error
            if "content_filter" in error_str or "content management policy" in error_str:
                print(f"Azure GPT-5.2-Chat call failed due to content filter: {error_str}")
            else:
                print(f"Azure GPT-5.2-Chat call failed: Error code: {getattr(e, 'status_code', 'Unknown')} - {error_str}")
            return None
    
    @staticmethod
    def _call_azure_ocr(image_bytes: bytes) -> Optional[dict]:
        """Fallback: Call Azure Foundry OCR endpoint if available"""
        azure_endpoint = os.getenv("AZURE_FOUNDRY_ENDPOINT")
        azure_key = os.getenv("AZURE_FOUNDRY_KEY")
        
        if not azure_endpoint or not azure_key:
            print("Azure OCR not configured")
            return None
        
        try:
            files = {"file": ("prescription.jpg", image_bytes, "image/jpeg")}
            headers = {"Ocp-Apim-Subscription-Key": azure_key}
            
            print(f"Calling Azure OCR Foundry endpoint (fallback)")
            resp = requests.post(
                f"{azure_endpoint}/ocr",
                files=files,
                headers=headers,
                timeout=30
            )
            
            if resp.status_code == 200:
                data = resp.json()
                if isinstance(data, dict):
                    # Try common response keys
                    for key in ("text", "extractedText", "ocrText", "result"):
                        if key in data and isinstance(data[key], str) and data[key].strip():
                            print(f"Extracted text from Azure OCR (key: {key})")
                            return {"text": data[key].strip()}
                
                return data if isinstance(data, dict) else None
            else:
                print(f"Azure OCR failed: {resp.status_code}")
                return None
        except Exception as e:
            print(f"Azure OCR call failed: {str(e)}")
            return None
    
    @staticmethod
    def extract_text(image_bytes: bytes) -> dict:
        """Extract prescription data from image using Azure GPT-5.2-Chat vision.
        Returns JSON with patient_name, doctor_name, and medicines list."""
        
        # Primary: Use Azure OpenAI GPT-5.2-Chat for vision-based extraction
        prescription_data = OCRService._call_azure_gpt4o(image_bytes)
        if prescription_data:
            return prescription_data
        
        # If Azure fails, raise exception
        raise Exception("Failed to extract prescription data from image")
